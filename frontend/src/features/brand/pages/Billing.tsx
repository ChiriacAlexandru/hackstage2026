import { useState, type FormEvent } from 'react';
import { API_BASE_URL, fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Button, Card, CardHeader, PageHeader, ResourceView, TextArea, TextField } from '@/shared/components';

type Profile = {company:string; taxId:string; address:string; email:string};
type Document = {id:string; date:string; description:string; credits:number; recipient:Partial<Profile>; referencePrice:number};
type Billing = {profile:Profile; documents:Document[]};
async function billing<T>(profile?:Profile):Promise<T> {
  const response = await fetch(API_BASE_URL+'/brand/billing'+(profile?'/profile':''), {
    credentials:'include', method:profile?'PUT':'GET',
    headers:profile?{'Content-Type':'application/json'}:undefined, body:JSON.stringify(profile),
  });
  const result = await response.json();
  if (!response.ok) throw new Error([result.message ?? 'Cererea a eșuat.'].flat().join(' '));
  return result;
}
const loadBilling = () => billing<Billing>();

function printDocument(document:Document) {
  const preview = window.open('', '_blank', 'popup');
  if (!preview) return false;
  preview.opener = null;
  preview.document.title = 'Document de test · TEST-' + document.id;
  const heading = preview.document.createElement('h1');
  heading.textContent = 'Confirmare de test TEST-' + document.id;
  const body = preview.document.createElement('div');
  body.style.whiteSpace = 'pre-wrap';
  body.textContent = [
    'Document de test fără valoare fiscală', '',
    fmtDate(document.date), document.description, 'Credite adăugate: '+document.credits,
    'Preț orientativ: '+fmtMoney(document.referencePrice), 'Sumă încasată: 0 RON', '',
    'Destinatar', ...[document.recipient.company, document.recipient.taxId, document.recipient.address, document.recipient.email].filter(Boolean),
  ].join('\n');
  preview.document.body.style.cssText = 'font: 16px/1.6 system-ui; margin: 3rem';
  preview.document.body.append(heading,body);
  preview.print();
  return true;
}

export default function BillingPage() {
  const resource = useResource(loadBilling,null,{liveOnly:true});
  const [notice,setNotice] = useState('');
  const [busy,setBusy] = useState(false);
  async function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const profile = Object.fromEntries(new FormData(event.currentTarget)) as Profile;
    setBusy(true);
    setNotice('');
    try {
      const updated = await billing<Profile>(profile);
      resource.setData(data => data && {...data,profile:updated});
      setNotice('Datele de facturare au fost salvate.');
    } catch (error) {setNotice((error as Error).message);}
    finally {setBusy(false);}
  }
  return <>
    <PageHeader demo={false} title="Facturi și tranzacții"
      description="Datele de facturare și confirmările încărcărilor de test." />
    {notice && <p className="mb-4" role="status">{notice}</p>}
    <ResourceView {...resource}>
      {resource.data && <div className="space-y-5">
        <Card>
          <CardHeader title="Date de facturare" description="Modificările se aplică documentelor viitoare." />
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <TextField name="company" label="Denumire companie" defaultValue={resource.data.profile.company} required minLength={2} maxLength={160} />
            <TextField name="taxId" label="Cod fiscal" defaultValue={resource.data.profile.taxId} required minLength={2} maxLength={40} />
            <TextField name="email" label="Email de facturare" defaultValue={resource.data.profile.email} type="email" required maxLength={254} />
            <TextArea name="address" label="Adresă de facturare" defaultValue={resource.data.profile.address} required minLength={5} maxLength={500} />
            <div><Button type="submit" loading={busy}>Salvează datele</Button></div>
          </form>
        </Card>
        <Card>
          <CardHeader title="Registru tranzacții de test" description="Confirmările sunt fără valoare fiscală. Suma încasată este 0 RON." />
          {resource.data.documents.length === 0 ? <p>Nu există tranzacții înregistrate.</p> :
          <ul className="divide-y divide-border-light">
            {resource.data.documents.map(doc=><li key={doc.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div><strong>TEST-{doc.id} · {doc.description}</strong>
                <p>{fmtDate(doc.date)} · +{doc.credits} credite · {doc.recipient.company}</p></div>
              <Button variant="secondary" onClick={()=>{if (!printDocument(doc)) setNotice('Permite deschiderea ferestrei de imprimare.');}}>Imprimă / salvează PDF</Button>
            </li>)}
          </ul>}
        </Card>
      </div>}
    </ResourceView>
  </>;
}
