import { useState } from 'react';
import { Save } from 'lucide-react';
import { ProfilePicture, useProfileEditor } from '@/shared/components/ProfilePicture';
import { Button, Card, CardHeader, Checkbox, PageHeader, TextArea, TextField } from '@/shared/components';
import type { BrandCompany } from '../api/types';

export default function Settings() {
  const {session, saving, save, src, setAvatar} = useProfileEditor();
  const profile = session.profile;
  const [form, setForm] = useState<BrandCompany>(() => ({
    cui:'', regCom:'', address:'', description:'', tone:'', targetAudience:'',
    contactEmail:session.email || '', notifyApprovals:false, notifyMessages:false, notifyBudget:false,
    ...session.details,
    name:profile?.role==='brand' ? profile.companyName : '',
    website:profile?.role==='brand' ? profile.website || '' : '',
    industry:profile?.role==='brand' ? profile.industry : '',
    contactName:profile?.role==='brand' ? profile.contactName : '',
  }));
  const set = <K extends keyof BrandCompany>(k: K, v: BrandCompany[K]) => setForm(f => ({...f, [k]:v}));

  return (
    <>
      <PageHeader demo={false} title="Setări companie" description="Date fiscale, identitate de brand și preferințe de notificare." />
      <form className="max-w-3xl space-y-6" onSubmit={(e) => { e.preventDefault(); void save(form); }}>
        <fieldset disabled={saving} className="min-w-0 space-y-6">
          <Card>
            <CardHeader title="Date firmă și facturare" />
            <ProfilePicture name={form.name} src={src} onChange={setAvatar} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Denumire companie" required value={form.name} onChange={(e) => set('name', e.target.value)} />
                <TextField required label="Industrie" value={form.industry} onChange={(e) => set('industry', e.target.value)} />
                <TextField label="CUI" value={form.cui} onChange={(e) => set('cui', e.target.value)} />
                <TextField label="Nr. Reg. Comerțului" value={form.regCom} onChange={(e) => set('regCom', e.target.value)} />
                <TextField className="sm:col-span-2" label="Adresă sediu social" value={form.address} onChange={(e) => set('address', e.target.value)} />
                <TextField required label="Persoană de contact" value={form.contactName} onChange={(e) => set('contactName', e.target.value)} />
                <TextField required label="Email de contact" hint="Nu modifică adresa de autentificare." type="email" value={form.contactEmail} onChange={(e) => set('contactEmail', e.target.value)} />
              </div>
            </Card>

            <Card>
              <CardHeader title="Identitate brand" />
              <div className="space-y-4">
                <TextField label="Website" type="url" value={form.website} onChange={(e) => set('website', e.target.value)} />
                <TextArea label="Descriere brand" value={form.description} onChange={(e) => set('description', e.target.value)} />
                <TextField label="Ton de comunicare" value={form.tone} onChange={(e) => set('tone', e.target.value)} />
                <TextField label="Public țintă implicit" value={form.targetAudience} onChange={(e) => set('targetAudience', e.target.value)} />
              </div>
            </Card>

            <Card>
              <CardHeader title="Notificări" description="Preferințele se salvează. Trimiterea notificărilor nu este încă activă." />
              <div className="space-y-3">
                <Checkbox label="Notifică-mă când un creator aprobă sau respinge o reclamă AI" checked={form.notifyApprovals} onChange={(e) => set('notifyApprovals', e.target.checked)} />
                <Checkbox label="Notifică-mă la mesaje noi din partea creatorilor" checked={form.notifyMessages} onChange={(e) => set('notifyMessages', e.target.checked)} />
                <Checkbox label="Alerte când soldul de credite scade sub 25 sau o licență expiră" checked={form.notifyBudget} onChange={(e) => set('notifyBudget', e.target.checked)} />
              </div>
            </Card>

            <Button type="submit" tone="dark" loading={saving} icon={<Save size={18} aria-hidden />}>
              Salvează setările companiei
            </Button>
        </fieldset>
      </form>
    </>
  );
}
