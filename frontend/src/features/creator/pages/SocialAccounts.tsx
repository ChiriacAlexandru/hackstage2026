import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { authHttp } from '@/features/public/api/auth';
import { useAsync } from '@/features/public/shared/hooks/useAsync';
import { Button, Card, PageHeader, TextField } from '@/shared/components';
import { PlatformIcon, platformLabel } from './_shared';
import type { Platform } from '../api/types';

const path = '/creator/social-accounts';
const platforms: Platform[] = ['instagram','tiktok','youtube','facebook'];
type Snapshot = {title:string; subscribers:string|null; views:string|null; videos:string|null; syncedAt:string};
type OtherPlatform = Exclude<Platform,'youtube'>;
type VerifiedProfile = {title:string;followers?:number;posts?:number;likes?:number;syncedAt:string};
type Account = {platform: Platform; url: string; youtubeChannel?: Snapshot | null; verifiedProfile?: VerifiedProfile | null};
const otherPlatforms: OtherPlatform[] = ['instagram','tiktok','facebook'];

function AccountForm({platform, saved, reload}: {platform: Platform; saved?: string; reload: () => void}) {
  const [url,setUrl] = useState(saved ?? '');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  async function update(remove = false) {
    setBusy(true);
    setError('');
    try {
      await authHttp(path+'/'+platform, remove ? {method:'DELETE',body:'{}'} : {
        method:'PUT',body:JSON.stringify({url:url.trim()}),
      });
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Modificarea nu a putut fi salvată.');
    } finally {setBusy(false);}
  }
  return <Card>
    <form onSubmit={event => {event.preventDefault(); void update();}}>
      <fieldset disabled={busy} className="min-w-0 space-y-3">
        <h2 className="flex items-center gap-2 font-semibold"><PlatformIcon platform={platform}/>{platformLabel[platform]}</h2>
        <TextField label="Link către profil" type="url" required maxLength={500} value={url} onChange={event=>setUrl(event.target.value)} />
        {saved && <p className="text-caption">Link salvat</p>}
        {error && <p role="alert">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={!url.trim() || url.trim()===saved}>Salvează linkul</Button>
          {saved && <Button type="button" variant="secondary" onClick={()=>void update(true)}>Elimină linkul</Button>}
        </div>
      </fieldset>
    </form>
  </Card>;
}

export default function SocialAccounts() {
  const [params]=useSearchParams();
  const [starting,setStarting]=useState<Platform>();
  const [oauthError,setOauthError]=useState('');
  const oauth=useAsync(()=>authHttp<{configured:boolean}>('/creator/youtube/status'),[]);
  const socialOAuth=useAsync(()=>authHttp<Record<OtherPlatform,boolean>>('/creator/social-oauth/status'),[]);
  async function connect(platform: Platform) {
    setStarting(platform);
    setOauthError('');
    try {
      const endpoint=platform==='youtube'?'/creator/youtube/authorize':'/creator/social-oauth/'+platform+'/authorize';
      const {url}=await authHttp<{url:string}>(endpoint,{method:'POST',body:'{}'});
      window.location.assign(url);
    } catch (e) {
      setOauthError(e instanceof Error ? e.message : 'Conectarea nu a putut fi inițiată.');
      setStarting(undefined);
    }
  }
  const result = useAsync(()=>authHttp<Account[]>(path),[]);
  const channel=result.data?.find(a=>a.platform==='youtube')?.youtubeChannel;
  return <>
    <PageHeader demo={false} title="Conturi social media" description="Asociază linkurile profilurilor cu contul tău de creator. Autorizează platformele configurate pentru a importa datele contului." />
    <Card className="mb-5 space-y-3">
      <h2 className="font-semibold">Conectare YouTube</h2>
      {params.get('youtube')==='error' && <p role="alert">Conectarea YouTube a eșuat sau a fost anulată.</p>}
      {params.get('youtube')==='connected' && <p role="status">Canalul și statisticile au fost salvate.</p>}
      {oauthError && <p role="alert">{oauthError}</p>}
      {channel && <div><p>{channel.title}</p><p>Abonați {channel.subscribers ?? 'ascunși'} · Vizualizări {channel.views ?? '—'} · Videoclipuri {channel.videos ?? '—'}</p>
          <p>Ultimul import {new Date(channel.syncedAt).toLocaleString('ro-RO')}</p></div>}
      {oauth.data?.configured ? <Button loading={starting==='youtube'} disabled={!!starting} onClick={()=>void connect('youtube')}>Autorizează YouTube și importă statistici</Button>
        : oauth.status==='success' && <p>Integrarea YouTube așteaptă configurarea aplicației Google.</p>}
    </Card>
    <div className="mb-5 grid gap-4 md:grid-cols-3">
      {otherPlatforms.map(platform=>{
        const profile=result.data?.find(a=>a.platform===platform)?.verifiedProfile;
        const status=params.get(platform);
        return <Card key={platform} className="space-y-3">
          <h2 className="font-semibold">Conectare {platformLabel[platform]}</h2>
          {platform==='instagram' && <p className="text-caption">Disponibil pentru conturi profesionale.</p>}
          {platform==='facebook' && <p className="text-caption">Selectează o singură Pagină Facebook la autorizare.</p>}
          {status==='select-page' && <p role="alert">Reia autorizarea și acordă acces la o singură Pagină.</p>}
          {status==='error' && <p role="alert">Autorizarea a eșuat sau a fost anulată.</p>}
          {status==='connected' && profile && <p role="status">Contul și datele disponibile au fost salvate.</p>}
          {profile && <div>
            <p className="font-semibold">{profile.title}</p>
            {profile.followers != null && <p>Urmăritori {profile.followers.toLocaleString('ro-RO')}</p>}
            {profile.posts != null && <p>Publicări {profile.posts.toLocaleString('ro-RO')}</p>}
            {profile.likes != null && <p>Aprecieri {profile.likes.toLocaleString('ro-RO')}</p>}
            <p>Ultimul import {new Date(profile.syncedAt).toLocaleString('ro-RO')}</p>
          </div>}
          {socialOAuth.data?.[platform] ? <Button loading={starting===platform} disabled={!!starting} onClick={()=>void connect(platform)}>
            {profile?'Actualizează datele':'Autorizează contul'}
          </Button> : socialOAuth.status==='success' && <p>Integrarea așteaptă configurarea aplicației.</p>}
        </Card>;
      })}
    </div>
    {socialOAuth.status==='error' && <p role="alert">Starea autorizării nu a putut fi încărcată.</p>}
    {result.status==='loading' && <p role="status">Se încarcă conturile…</p>}
    {result.status==='error' && <div role="alert"><p>{result.error.message}</p><Button onClick={result.retry}>Reîncearcă</Button></div>}
    {result.status==='success' && <div className="grid gap-4 md:grid-cols-2">
      {platforms.map(platform=><AccountForm key={platform} platform={platform} saved={result.data.find(a=>a.platform===platform)?.url} reload={result.retry}/>)}
    </div>}
  </>;
}
