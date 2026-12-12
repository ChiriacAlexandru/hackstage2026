import { Link } from 'react-router-dom';

type FeaturedCreator = {id:string;username:string;displayName:string;bio:string};

export function HeroCard3D({creators,loading}: {creators:FeaturedCreator[];loading:boolean}) {
  return (
    <section className="on-light rounded-card border border-border-light bg-surface p-8 text-on-light shadow-xl">
      <h2 className="mb-5 text-h2">Creatori în marketplace</h2>
      {loading && <p role="status">Se încarcă profilurile…</p>}
      {!loading && creators.length===0 && <Link className="underline" to="/explore">Explorează marketplace-ul</Link>}
      {creators.map(creator=>(
        <Link className="block border-t border-border-light py-4" key={creator.id} to={'/creators/'+encodeURIComponent(creator.username)}>
          <strong>{creator.displayName}</strong> · @{creator.username}
          {creator.bio && <p className="mt-1 line-clamp-2">{creator.bio}</p>}
        </Link>
      ))}
    </section>
  );
}
