import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSession } from '@/core/session';
import { authHttp } from '../api/auth';
import { useAsync } from '../shared/hooks/useAsync';
import { CATEGORY_LABELS, PLATFORM_LABELS } from '../shared/lib/labels';
import { Button, Card, CardHeader, PageHeader, SelectField, TextField } from '@/shared/components';

interface Creator {
  id: string;
  username: string;
  displayName: string;
  location: string;
  bio: string;
  category: keyof typeof CATEGORY_LABELS;
  mainPlatform: keyof typeof PLATFORM_LABELS;
}
const options = (labels: Record<string,string>) =>
  [{value:'',label:'Toate'},...Object.entries(labels).map(([value,label])=>({value,label}))];

export default function LiveMarketplace({favoritesOnly=false}: {favoritesOnly?:boolean}) {
  const {session}=useSession();
  const [params,setParams]=useSearchParams();
  const search=params.get('q') ?? '';
  const [draftState,setDraft]=useState({search,value:search});
  const draft=draftState.search===search ? draftState.value : search;
  const filters={q:search,category:params.get('category') ?? '',platform:params.get('platform') ?? '',page:Math.max(1,Math.min(9999,Number.parseInt(params.get('page') ?? '1',10) || 1))};
  function setFilters(next: typeof filters) {
    setParams(new URLSearchParams({...next,page:String(next.page)}));
  }
  const [pending,setPending]=useState<string>();
  const [error,setError]=useState('');
  const brand=session.role==='brand';
  const creators=useAsync(()=>favoritesOnly
    ? Promise.resolve({items:[] as Creator[],hasMore:false})
    : authHttp<{items:Creator[];hasMore:boolean}>('/marketplace/creators?'+new URLSearchParams({...filters,page:String(filters.page)})),
    [params.toString(),favoritesOnly]);
  const favorites=useAsync(()=>brand ? authHttp<Creator[]>('/brand/favorites') : Promise.resolve([]),[session.userId,brand]);
  const result=favoritesOnly?favorites:creators;
  const items=favoritesOnly?favorites.data:creators.data?.items;

  async function toggle(c:Creator) {
    if (!favorites.data || pending) return;
    const favorite=favorites.data.some(item=>item.id===c.id);
    setPending(c.id);
    setError('');
    try {
      await authHttp('/brand/favorites/'+encodeURIComponent(c.username),{method:favorite?'DELETE':'PUT',body:'{}'});
      favorites.retry();
    } catch (e) {setError(e instanceof Error?e.message:'Modificarea nu a putut fi salvată.');}
    finally {setPending(undefined);}
  }

  return <section className="container-page py-8">
    <PageHeader demo={false} title={favoritesOnly?'Creatorii favoriți':'Descoperă creatori'} />
    {!favoritesOnly && <Card className="mb-6">
      <form className="grid items-end gap-3 md:grid-cols-4" onSubmit={event=>{event.preventDefault();setFilters({...filters,q:draft,page:1});}}>
        <TextField label="Caută creatori" value={draft} maxLength={120} onChange={event=>setDraft({search,value:event.target.value})} />
        <SelectField label="Categorie" options={options(CATEGORY_LABELS)} value={filters.category} onChange={event=>setFilters({...filters,category:event.target.value,page:1})}/>
        <SelectField label="Platformă" options={options(PLATFORM_LABELS)} value={filters.platform} onChange={event=>setFilters({...filters,platform:event.target.value,page:1})}/>
        <Button type="submit">Caută</Button>
      </form>
    </Card>}
    {(error || (!favoritesOnly && favorites.error)) && <p role="alert">{error || favorites.error?.message}</p>}
    {result.status==='loading' && <p role="status">Se încarcă…</p>}
    {result.status==='error' && <p role="alert">Datele nu au putut fi încărcate. <button className="underline" onClick={result.retry}>Reîncearcă</button></p>}
    {items?.length===0 && <p>{favoritesOnly?'Nu ai încă favoriți.':'Nu am găsit creatori pentru această căutare.'}</p>}
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items?.map(c=><Card key={c.id} className="min-w-0 space-y-3 break-words">
        <CardHeader title={<Link className="underline" to={'/creators/'+encodeURIComponent(c.username)}>{c.displayName}</Link>} description={'@'+c.username} />
        <p>{[CATEGORY_LABELS[c.category] ?? c.category,PLATFORM_LABELS[c.mainPlatform] ?? c.mainPlatform,c.location].filter(Boolean).join(' · ')}</p>
        <p className="line-clamp-3">{c.bio}</p>
        {brand && <Button variant="secondary" disabled={!favorites.data || !!pending} onClick={()=>void toggle(c)}>
          {favorites.data?.some(item=>item.id===c.id)?'Elimină din favorite':'Adaugă la favorite'}
        </Button>}
      </Card>)}
    </div>
    {!favoritesOnly && (filters.page>1 || creators.data?.hasMore) && <nav aria-label="Paginare" className="mt-6 flex items-center gap-3">
      <Button disabled={filters.page<=1 || creators.status==='loading'} onClick={()=>setFilters({...filters,page:filters.page-1})}>Înapoi</Button>
      <span>Pagina {filters.page}</span>
      <Button disabled={!creators.data?.hasMore} onClick={()=>setFilters({...filters,page:filters.page+1})}>Următoarea</Button>
    </nav>}
  </section>;
}
