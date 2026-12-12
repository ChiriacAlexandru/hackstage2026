import { useEffect, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { useSession } from '@/core/session';
import { authHttp } from '@/features/public/api/auth';
import { toast } from 'sonner';

type Profile = {
 id:string; displayName:string; bio:string; location:string; category?:string;
 industry?:string; username?:string; website?:string; socials:Record<string,string>;
};
type Offer = { id:string; ownerId:string; ownerName:string; title:string; category:string;
 description:string; priceBani:number; kind:string; imageUrl?:string };
type Favorite = {profile:Profile|null; listing:Offer|null};
const sections = ['Marketplace','Creatori','Branduri','Favorite','Ofertele mele','Profil','Conturi sociale'];
const start:Record<string,number> = {discover:1,favorites:3,products:4,services:4,profile:5,settings:5,'social-accounts':6};
const button = 'rounded-xl bg-black px-4 py-2 text-white disabled:opacity-50';
const card = 'rounded-2xl border border-slate-200 bg-white p-5 space-y-3 break-words';
const field = 'w-full rounded-xl border border-slate-300 p-3';

export default function Marketplace() {
 const {session,refresh} = useSession();
 const {pathname} = useLocation();
 const [tab,setTab] = useState(0);
 const [revision,reload] = useState(0);
 const [editing,edit] = useState<Offer>();
 const [q,search] = useState('');
 const [page,setPage] = useState(0);
 const [busy,setBusy] = useState(false);
 const [error,setError] = useState('');
 const [data,setData] = useState<{me:Profile; favorites:Favorite[]; offers:Offer[]; profiles:Profile[]}>();
 const brand = session.role==='brand';
 function select(index:number) { setTab(index); search(''); setPage(0); edit(undefined); }
 useEffect(()=>select(start[pathname.split('/').pop()!] ?? 0),[pathname]);
 useEffect(()=>{
  let active=true;
  setData(undefined); setError('');
  const query = '?limit=24&offset='+page*24;
  Promise.all([
   authHttp<Profile>('/profiles/me'), authHttp<Favorite[]>('/favorites'),
   tab===0 || tab===4 ? authHttp<Offer[]>(tab===4?'/listings/mine':'/marketplace'+query) : [],
   tab===1 || tab===2 ? authHttp<Profile[]>((tab===1?'/creators':'/brands')+query) : []
  ]).then(([me,favorites,offers,profiles])=>{
   if(active) setData({me,favorites,offers,profiles});
  }).catch(e=>{if(active)setError(e.message)});
  return ()=>{active=false};
 },[tab,revision,page]);
 async function save(path:string,method:string,body:unknown={}) {
  if(busy)return;
  setBusy(true);
  try {
   await authHttp(path,{method,body:JSON.stringify(body)});
   if(method==='PATCH')await refresh();
   edit(undefined); reload(v=>v+1); toast.success('Modificările au fost salvate.');
  } catch(e) { toast.error(e instanceof Error?e.message:'Cerere eșuată'); }
  finally {setBusy(false)}
 }
 function submit(event:FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const values=Object.fromEntries(new FormData(event.currentTarget));
  if(tab===5) return void save('/profiles/me','PATCH',values);
  if(tab===6) return void save('/profiles/me/socials/'+values.platform,'PUT',{url:values.url});
  const {price,...rest}=values;
  void save(editing?'/marketplace/'+editing.id:brand?'/products':'/services',
   editing?'PUT':'POST',{...rest,priceBani:Math.round(Number(price)*100)});
 }
 function favorite(id:string,type:'profiles'|'listings') {
  const saved=data?.favorites.some(f=>(type==='profiles'?f.profile:f.listing)?.id===id);
  return <button disabled={busy} className={button} onClick={()=>save('/favorites/'+type+'/'+id,saved?'DELETE':'PUT')}>
   {saved?'Elimină din favorite':'Adaugă la favorite'}</button>;
 }
 const profiles=tab===3?data?.favorites.flatMap(f=>f.profile?[f.profile]:[]):data?.profiles;
 const offers=tab===3?data?.favorites.flatMap(f=>f.listing?[f.listing]:[]):data?.offers;
 const match=(value:string)=>value.toLowerCase().includes(q.trim().toLowerCase());
 const people=profiles?.filter(p=>match([p.displayName,p.username,p.category,p.industry,p.location].join(' ')));
 const items=offers?.filter(o=>match([o.title,o.description,o.category,o.ownerName].join(' ')));
 return <section className="space-y-6 text-slate-900">
  <h1 className="text-3xl font-bold">{sections[tab]}</h1>
  <nav className="flex flex-wrap gap-2">{sections.map((name,i)=>
   <button key={name} aria-pressed={i===tab} className={i===tab?button:'rounded-xl border px-4 py-2'} onClick={()=>select(i)}>{name}</button>)}</nav>
  {error?<p role="alert">{error} <button className={button} onClick={()=>reload(v=>v+1)}>Reîncearcă</button></p>:!data?<p>Se încarcă…</p>:<>
   {tab===5 && <form className={card} onSubmit={submit}>
    <label>Nume<input className={field} required name="displayName" defaultValue={data.me.displayName}/></label>
    <label>Descriere<textarea className={field} name="bio" defaultValue={data.me.bio}/></label>
    <label>Localitate<input className={field} name="location" defaultValue={data.me.location}/></label>
    <label>{brand?'Industrie':'Categorie'}<input className={field} required name={brand?'industry':'category'} defaultValue={data.me.industry || data.me.category}/></label>
    <button className={button} disabled={busy}>Salvează profilul</button>
   </form>}
   {tab===6 && <div className={card}>
    {Object.entries(data.me.socials).map(([platform,url])=><p key={platform}>{url} <button className={button} onClick={()=>save('/profiles/me/socials/'+platform,'DELETE')}>Deconectează</button></p>)}
    <form className="space-y-3" onSubmit={submit}>
     <select className={field} aria-label="Platformă" name="platform">{['instagram','facebook','youtube','tiktok'].map(p=><option key={p}>{p}</option>)}</select>
     <input className={field} required type="url" aria-label="URL profil" placeholder="https://" name="url"/>
     <button className={button} disabled={busy}>Salvează linkul</button>
    </form></div>}
   {tab===4 && <form className={card} key={editing?.id || 'new'} onSubmit={submit}>
    <h2 className="text-xl font-bold">{editing?'Modifică':brand?'Produs nou':'Serviciu nou'}</h2>
    <input required name="title" placeholder="Titlu" className={field} defaultValue={editing?.title}/>
    <input required name="category" placeholder="Categorie" className={field} defaultValue={editing?.category}/>
    <textarea name="description" placeholder="Descriere" className={field} defaultValue={editing?.description}/>
    <input required type="number" min="0" step="0.01" name="price" placeholder="Preț în RON" className={field} defaultValue={editing?editing.priceBani/100:undefined}/>
    {editing?.imageUrl && <input type="hidden" name="imageUrl" value={editing.imageUrl}/>}
    <button className={button} disabled={busy}>Salvează oferta</button>
    {editing && <button type="button" className="ml-4" onClick={()=>edit(undefined)}>Anulează</button>}
   </form>}
   {tab<5 && <>
    <input className={field} placeholder="Caută în această pagină" value={q} onChange={e=>search(e.target.value)}/>
    {!people?.length && !items?.length && <p>Nu există rezultate.</p>}
    <div className="grid gap-4 md:grid-cols-2">
     {people?.map(p=><article className={card} key={p.id}><h2 className="text-xl font-bold">{p.displayName}</h2>
      <p>{p.industry || p.category} · {p.location}</p><p>{p.bio}</p>
      {Object.entries(p.socials).map(([k,url])=><a key={k} className="mr-3 underline" href={url}>{k}</a>)}
      {p.id!==data.me.id && favorite(p.id,'profiles')}</article>)}
     {items?.map(o=><article className={card} key={o.id}><p>{o.ownerName} · {o.category}</p>
      <h2 className="text-xl font-bold">{o.title}</h2><p>{o.description}</p><p>{(o.priceBani/100).toFixed(2)} RON</p>
      {tab===4?<div className="flex gap-4"><button className={button} onClick={()=>{edit(o);window.scrollTo(0,0)}}>Modifică</button>
       <button onClick={()=>confirm('Ștergi oferta?') && save('/marketplace/'+o.id,'DELETE')}>Șterge</button></div>:favorite(o.id,'listings')}</article>)}
    </div>
    {tab<3 && <div className="flex gap-4"><button disabled={!page} onClick={()=>setPage(page-1)}>← Înapoi</button>
     <button disabled={data.offers.length+data.profiles.length<24} onClick={()=>setPage(page+1)}>Înainte →</button></div>}
   </>}
  </>}
 </section>;
}
