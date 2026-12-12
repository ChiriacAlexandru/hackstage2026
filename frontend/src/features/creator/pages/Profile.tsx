import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Save } from 'lucide-react';
import { ProfilePicture, useProfileEditor } from '@/shared/components/ProfilePicture';
import { Badge, Button, Card, CardHeader, Checkbox, ChipGroup, PageHeader, SelectField, TextArea, TextField } from '@/shared/components';
import { CATEGORY_LABELS, PLATFORM_LABELS } from '@/features/public/shared/lib/labels';

const labels: Record<string,string> = CATEGORY_LABELS;
const categories = Object.entries(labels);

export default function Profile() {
  const {session, saving, save, src, setAvatar} = useProfileEditor();
  const {profile, details} = session;
  const [form, setForm] = useState(() => ({
    displayName: session.displayName || '',
    username: profile?.role==='creator' ? profile.username : '',
    mainPlatform: profile?.role==='creator' ? profile.mainPlatform : '',
    location: details?.location || '', bio:details?.bio || '', languages:details?.languages || '',
    categories: details?.categories || (profile?.role==='creator' ? [profile.category] : []),
    messagePriceCredits: details?.messagePriceCredits ?? 15, published: details?.published ?? false,
  }));
  function set<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm(prev => ({...prev,[key]:value}));
  }

  return <>
    <PageHeader demo={false} title="Profil de creator" description="Alege ce vrei să vadă vizitatorii paginii tale." />
    <div className="grid gap-6 xl:grid-cols-3">
      <form className="min-w-0 xl:col-span-2" onSubmit={event => {
        event.preventDefault();
        if (form.categories.length) void save(form);
      }}>
        <fieldset disabled={saving} className="min-w-0 space-y-6">
          <Card>
            <CardHeader title="Identitate" />
            <ProfilePicture name={form.displayName} src={src} onChange={setAvatar} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Nume afișat" required minLength={2} maxLength={160} value={form.displayName} onChange={e=>set('displayName',e.target.value)} />
              <TextField label="Nume de utilizator" required pattern="[a-z0-9._]{3,24}" hint="3–24 caractere, litere mici, cifre, punct sau _" value={form.username} onChange={e=>set('username',e.target.value.toLowerCase().replace(/^@/,''))} />
              <TextField label="Localitate" maxLength={120} value={form.location} onChange={e=>set('location',e.target.value)} />
              <TextField label="Limbi" hint="Separate prin virgulă" maxLength={200} value={form.languages} onChange={e=>set('languages',e.target.value)} />
              <TextArea className="sm:col-span-2" label="Bio" maxLength={280} hint={form.bio.length+'/280 caractere'} value={form.bio} onChange={e=>set('bio',e.target.value)} />
            </div>
          </Card>
          <Card>
            <CardHeader title="Conținut și mesaje" />
            <SelectField className="mb-5" label="Platformă principală" required value={form.mainPlatform} onChange={e=>set('mainPlatform', e.target.value)} options={Object.entries(PLATFORM_LABELS).map(([value,label])=>({value,label}))} />
            <ChipGroup legend="Categorii de conținut" options={Object.values(labels)} value={form.categories.map(c=>labels[c])}
              onChange={values=>set('categories',values.map(v=>categories.find(([,label])=>label===v)![0]))} />
            {form.categories.length ? <p className="mt-2 text-caption">Categorie principală: {labels[form.categories[0]]}</p> : <p role="alert">Alege cel puțin o categorie.</p>}
            <TextField className="mt-5 max-w-xs" type="number" required min={5} max={200} label="Cost mesaj inițial (credite)" value={form.messagePriceCredits} onChange={e=>set('messagePriceCredits',Number(e.target.value))} />
          </Card>
          <Card>
            <Checkbox label="Publică profilul meu" checked={form.published} onChange={e=>set('published',e.target.checked)} />
            <p className="mt-2 text-caption text-muted-light">Oricine are linkul poate vedea informațiile din previzualizare. Adresa de email rămâne privată. Debifează și salvează pentru a retrage pagina.</p>
          </Card>
          <Button type="submit" disabled={!form.categories.length} tone="dark" loading={saving} icon={<Save size={18} aria-hidden />}>Salvează modificările</Button>
        </fieldset>
      </form>
      <aside className="min-w-0">
        <Card className="sticky top-24 space-y-3 break-words">
          <CardHeader title="Previzualizare" />
          {src && <img className="aspect-square w-full rounded-card object-cover" alt="" src={src} />}
          <h2 className="text-h3 font-semibold">{form.displayName}</h2>
          <p>@{form.username} · {PLATFORM_LABELS[form.mainPlatform as keyof typeof PLATFORM_LABELS]}</p>
          <p>{[form.location,form.languages].filter(Boolean).join(' · ')}</p>
          <p className="whitespace-pre-line">{form.bio}</p>
          <div className="flex flex-wrap gap-2">{form.categories.map(c=><Badge key={c} icon={false}>{labels[c]}</Badge>)}</div>
          {details?.published && profile?.role==='creator' && <Link className="block font-semibold underline" to={'/creators/'+profile.username}>Deschide pagina publicată</Link>}
        </Card>
      </aside>
    </div>
  </>;
}
