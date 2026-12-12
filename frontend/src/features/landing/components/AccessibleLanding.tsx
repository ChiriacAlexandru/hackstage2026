import { ASSETS, CAMPAIGNS, campaignImg, creatorImg } from '../config/assets';
import { DEMO_CREATORS, MATCH_CRITERIA } from '../config/creators';
import { MagneticButton } from './MagneticButton';

/** Complete HTML/CSS edition used for reduced motion, no WebGL and context loss. Same story, static compositions. */
export function AccessibleLanding() {
  const wall = DEMO_CREATORS.slice(0, 10);
  return (
    <div className="lp-static">
      <section className="lp-s lp-s--hero" aria-labelledby="s-hero">
        <div className="lp-s__wall" aria-hidden>
          {wall.map((c, i) => <img key={c.id} src={creatorImg(c.id, 320)} alt="" loading={i < 4 ? 'eager' : 'lazy'} style={{ ['--r' as string]: `${(i % 5 - 2) * 2.2}deg` }} />)}
        </div>
        <p className="lp-tag">01 / UNIVERS</p>
        <h1 id="s-hero" className="lp-h"><span className="lp-line"><span>Influență umană.</span></span><span className="lp-line"><span>Amplificată de AI.</span></span></h1>
        <p className="lp-body">Descoperă creatori, obține permisiunea lor și transformă produsele în campanii cu AI.</p>
        <div className="lp-cta"><MagneticButton to="/register">Începe să creezi</MagneticButton><MagneticButton to="/explore" variant="ghost">Explorează creatori</MagneticButton></div>
      </section>

      <section className="lp-s" aria-labelledby="s-disc">
        <p className="lp-tag">02 / DESCOPERIRE</p>
        <h2 id="s-disc" className="lp-h"><span className="lp-line"><span>Voci diverse.</span></span><span className="lp-line"><span>Găsește-o pe cea potrivită.</span></span></h2>
        <ul className="lp-s__row" aria-label="Creatori demonstrativi">
          {DEMO_CREATORS.slice(0, 6).map((c) => (
            <li key={c.id}><img src={creatorImg(c.id, 320)} alt={`Portret ilustrat al creatorului fictiv ${c.name}`} loading="lazy" /><strong>{c.name}</strong><span>{c.category} · {c.audience} · {c.engagement}</span></li>
          ))}
        </ul>
      </section>

      <section className="lp-s lp-s--split" aria-labelledby="s-match">
        <img src={ASSETS.product.commercial} alt="Căști over-ear roz, produs demonstrativ" loading="lazy" />
        <div>
          <p className="lp-tag">03 / INTELIGENȚĂ</p>
          <h2 id="s-match" className="lp-h"><span className="lp-line"><span>Găsește fața</span></span><span className="lp-line"><span>care se potrivește brandului tău.</span></span></h2>
          <p className="lp-body">AI evaluează audiența, conținutul și compatibilitatea creativă.</p>
          <p className="lp-match">98% MATCH</p>
          <ul className="lp-criteria">{MATCH_CRITERIA.map((c) => <li key={c}>{c}</li>)}</ul>
          <p className="lp-note">Demonstrație ilustrativă — nu este o analiză live.</p>
        </div>
      </section>

      <section className="lp-s lp-s--split lp-s--rev" aria-labelledby="s-id">
        <img src={ASSETS.nova.closeup} alt="Nova, creator fictiv, purtând căști roz" loading="lazy" />
        <div>
          <p className="lp-tag">04 / IDENTITATE</p>
          <h2 id="s-id" className="lp-h"><span className="lp-line"><span>Identitatea lor.</span></span><span className="lp-line"><span>Controlul lor.</span></span></h2>
          <p className="lp-body">Creatorii decid cum sunt folosite imaginea și vocea lor.</p>
          <ul className="lp-consent">{['Colaborare acceptată', 'Permisiune pentru imagine acordată', 'Permisiune pentru voce acordată'].map((c) => <li key={c} className="is-on"><i>✓</i>{c}</li>)}</ul>
        </div>
      </section>

      <section className="lp-s" aria-labelledby="s-cr">
        <p className="lp-tag">05 / CREAȚIE · 06 / LIVRARE</p>
        <h2 id="s-cr" className="lp-h"><span className="lp-line"><span>De la idee</span></span><span className="lp-line"><span>la o campanie întreagă.</span></span></h2>
        <p className="lp-script">„Unele momente merită o coloană sonoră mai bună.”</p>
        <div className="lp-s__ad"><img src={ASSETS.nova.ad} alt="Reclamă verticală demonstrativă cu Nova și căștile roz: Simte ritmul." loading="lazy" /><p className="lp-approved">✓ Aprobat de creator</p></div>
        <p className="lp-note">Reclamă demonstrativă, marcată AI · compoziție din imagini generate local.</p>
      </section>

      <section className="lp-s lp-s--end" aria-labelledby="s-end">
        <div className="lp-s__wall lp-s__wall--light" aria-hidden>
          {CAMPAIGNS.map((c) => <img key={c} src={campaignImg(c, 320)} alt="" loading="lazy" />)}
        </div>
        <p className="lp-tag">07 / START</p>
        <h2 id="s-end" className="lp-h"><span className="lp-line"><span>Un produs.</span></span><span className="lp-line"><span>Posibilități infinite.</span></span></h2>
        <div className="lp-cta"><MagneticButton to="/register/brand" variant="dark">Începe prima campanie</MagneticButton><MagneticButton to="/register/creator" variant="ghost">Devino creator</MagneticButton></div>
      </section>
    </div>
  );
}
