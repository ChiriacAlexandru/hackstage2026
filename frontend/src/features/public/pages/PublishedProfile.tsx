import { useParams } from 'react-router-dom';
import { authHttp } from '../api/auth';
import { useAsync } from '../shared/hooks/useAsync';
import { CATEGORY_LABELS, PLATFORM_LABELS } from '../shared/lib/labels';
import { fmtMoney } from '@/config/app';
import { Avatar, Badge, Card } from '@/shared/components';

interface PublicProfile {
  username: string; displayName: string; avatar?: string; location: string;
  bio: string; languages: string; categories: (keyof typeof CATEGORY_LABELS)[];
  services: {id:string; name:string; description:string; price:number; unit:string}[];
  mainPlatform: keyof typeof PLATFORM_LABELS;
}

export default function PublishedProfile() {
  const {username} = useParams();
  const result = useAsync(() => authHttp<PublicProfile>('/profiles/public/'+encodeURIComponent(username || '')), [username]);
  if (result.status === 'loading') return <p className="container-page py-10" role="status">Se încarcă profilul…</p>;
  if (result.status === 'error') return <div className="container-page py-10"><p>Profilul nu este disponibil.</p><button className="underline" onClick={result.retry}>Reîncearcă</button></div>;
  const p = result.data;
  return <article className="container-page mx-auto max-w-3xl py-10">
    <Card className="flex flex-col gap-6 sm:flex-row">
      <Avatar src={p.avatar} size={144} className="size-36 shrink-0" name={p.displayName} />
      <div className="min-w-0 space-y-3 break-words">
        <h1 className="text-h2 font-bold">{p.displayName}</h1>
        <p>@{p.username} · {PLATFORM_LABELS[p.mainPlatform]}</p>
        <p className="whitespace-pre-line">{p.bio}</p>
        <p className="text-caption text-muted-light">{[p.location,p.languages].filter(Boolean).join(' · ')}</p>
        <div className="flex flex-wrap gap-2">{p.categories.map(c=><Badge key={c} icon={false}>{CATEGORY_LABELS[c]}</Badge>)}</div>
      </div>
    </Card>
    {!!p.services.length && <Card className="mt-6">
      <h2 className="mb-4 text-h3 font-semibold">Servicii</h2>
      <ul className="space-y-4">{p.services.map(service=><li key={service.id} className="border-t border-border-light pt-3">
        <h3 className="font-semibold">{service.name}</h3>
        <p>{service.description}</p>
        <p>{fmtMoney(service.price)} · {service.unit}</p>
      </li>)}</ul>
    </Card>}
  </article>;
}
