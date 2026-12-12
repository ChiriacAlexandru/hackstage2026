import { Link } from 'react-router-dom';
import type { Creator } from '../../shared/types';

export function HeroCard3D({creators}: {creators: Creator[]}) {
 return <section className="rounded-3xl border border-line-dark bg-surface p-8 shadow-xl">
  <h2 className="text-h2 mb-5">Creatori în marketplace</h2>
  {!creators.length && <Link to="/register/creator">Publică primul profil de creator →</Link>}
  {creators.map(c=><Link className="block border-t py-5" key={c.id} to={'/@'+c.username}>
   <strong>{c.displayName}</strong> · @{c.username}<p>{c.bio}</p>
  </Link>)}
 </section>;
}
