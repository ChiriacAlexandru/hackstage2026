import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Pause, Play } from 'lucide-react';
import { P } from '../config/scenes';
import { MATCH_CRITERIA } from '../config/creators';
import { clamp01, exp, seg } from '../experience/state';
import { subscribe } from '../experience/clock';
import { MagneticButton } from './MagneticButton';

type Range = readonly number[];
interface Block { id: string; cls: string; label: string; title: string[]; level: 1 | 2; inR: Range | null; outR: Range | null; body?: string; extra?: ReactNode; }

const SCRIPT = 'Unele momente merită o coloană sonoră mai bună.';
const CONSENTS = ['Colaborare acceptată', 'Permisiune pentru imagine acordată', 'Permisiune pentru voce acordată'];

function Approved() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="lp-adbar">
      <span className="lp-approved"><Check aria-hidden strokeWidth={2.2} /> Aprobat de creator</span>
      <button type="button" className="lp-iconbtn" aria-pressed={paused} onClick={() => { exp.adPaused = !paused; setPaused(!paused); }}>
        {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
        <span className="sr-only">{paused ? 'Redă previzualizarea' : 'Pune pe pauză previzualizarea'}</span>
      </button>
      <p className="lp-note">Reclamă demonstrativă, marcată AI · compoziție motion din imagini generate local, nu video generat cu AI.</p>
    </div>
  );
}

const BLOCKS: Block[] = [
  {
    id: 'hero', cls: 'lp-b--hero', label: '01 / UNIVERS', title: ['Influență umană.', 'Amplificată de AI.'], level: 1, inR: null, outR: P.heroOut,
    body: 'Descoperă creatori, obține permisiunea lor și transformă produsele în campanii cu AI.',
    extra: (
      <div className="lp-cta">
        <MagneticButton to="/register" variant="solid">Începe să creezi</MagneticButton>
        <MagneticButton to="/explore" variant="ghost">Explorează creatori</MagneticButton>
      </div>
    ),
  },
  {
    id: 'discovery', cls: 'lp-b--low-left', label: '02 / DESCOPERIRE', title: ['Voci diverse.', 'Găsește-o pe cea potrivită.'], level: 2, inR: P.discIn, outR: P.discOut,
    body: 'Creatori din toate nișele, fiecare cu profil, audiență și tarife transparente. Profilurile afișate aici sunt demonstrative.',
  },
  {
    id: 'matching', cls: 'lp-b--match', label: '03 / INTELIGENȚĂ', title: ['Găsește fața', 'care se potrivește brandului tău.'], level: 2, inR: P.matchIn, outR: P.matchOut,
    body: 'AI evaluează audiența, conținutul și compatibilitatea creativă.',
    extra: (
      <>
        <p className="lp-match" data-match aria-live="off">0% MATCH</p>
        <ul className="lp-criteria" aria-label="Criterii de potrivire">{MATCH_CRITERIA.map((c) => <li key={c}>{c}</li>)}</ul>
        <p className="lp-note">Demonstrație ilustrativă — nu este o analiză live.</p>
      </>
    ),
  },
  {
    id: 'identity', cls: 'lp-b--right', label: '04 / IDENTITATE', title: ['Identitatea lor.', 'Controlul lor.'], level: 2, inR: P.twinIn, outR: P.twinOut,
    body: 'Creatorii decid cum sunt folosite imaginea și vocea lor.',
    extra: (
      <ul className="lp-consent" data-consent aria-label="Permisiuni acordate în demonstrație">
        {CONSENTS.map((c) => <li key={c}><i><Check aria-hidden strokeWidth={2.4} /></i>{c}</li>)}
      </ul>
    ),
  },
  {
    id: 'creation', cls: 'lp-b--top', label: '05 / CREAȚIE', title: ['De la idee', 'la o campanie întreagă.'], level: 2, inR: P.studioIn, outR: P.studioOut,
    extra: (
      <>
        <p className="lp-script" data-script aria-label={SCRIPT}><span aria-hidden>“<b data-script-text /><em /></span>”</p>
        <ol className="lp-steps" data-steps aria-label="Etapele producției">
          <li>Script</li><li>Voce</li><li>Imagini</li><li>Video</li>
        </ol>
      </>
    ),
  },
  {
    id: 'delivery', cls: 'lp-b--bottom', label: '06 / LIVRARE', title: ['Simte ritmul.'], level: 2, inR: P.adIn, outR: P.adOut, extra: <Approved />,
  },
  {
    id: 'start', cls: 'lp-b--end', label: '07 / START', title: ['Un produs.', 'Posibilități infinite.'], level: 2, inR: P.endIn, outR: null,
    body: 'Brandurile aleg creatori și lansează campanii. Creatorii decid, aprobă și câștigă.',
    extra: (
      <div className="lp-cta">
        <MagneticButton to="/register/brand" variant="dark">Începe prima campanie</MagneticButton>
        <MagneticButton to="/register/creator" variant="ghost">Devino creator</MagneticButton>
      </div>
    ),
  },
];

export function SceneTypography() {
  const refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const els = refs.current;
    const root = els[0]?.parentElement as HTMLElement;
    const match = root.querySelector<HTMLElement>('[data-match]');
    const consent = root.querySelectorAll<HTMLElement>('[data-consent] li');
    const scriptText = root.querySelector<HTMLElement>('[data-script-text]');
    const steps = root.querySelectorAll<HTMLElement>('[data-steps] li');
    const hint = root.parentElement?.querySelector<HTMLElement>('.lp-scroll') ?? null;
    return subscribe((p) => {
      if (hint) hint.style.opacity = String(1 - seg(p, [0.01, 0.05]));
      BLOCKS.forEach((b, i) => {
        const el = els[i]; if (!el) return;
        const a = b.inR ? seg(p, b.inR) : 1, out = b.outR ? seg(p, b.outR) : 0;
        const o = a * (1 - out);
        el.style.opacity = String(o);
        el.style.transform = `translate3d(0, ${(1 - a) * 38 - out * 30}px, 0)`;
        const on = o > 0.04;
        if (el.inert === on) el.inert = !on;
        el.querySelectorAll<HTMLElement>('.lp-line > span').forEach((s, k) => {
          const t = clamp01(a * 1.7 - k * 0.35);
          s.style.transform = `translate3d(0, ${(1 - t * t * (3 - 2 * t)) * 108}%, 0)`;
        });
      });
      if (match) match.textContent = `${Math.round(seg(p, [0.415, 0.465]) * 98)}% MATCH`;
      const c = seg(p, P.consent);
      consent.forEach((li, i) => li.classList.toggle('is-on', c > (i + 0.35) / 3));
      if (scriptText) {
        const full = 'Unele momente merită o coloană sonoră mai bună.';
        scriptText.textContent = full.slice(0, Math.round(seg(p, [0.69, 0.745]) * full.length));
      }
      const phase = [0.69, 0.725, 0.745, 0.775];
      steps.forEach((li, i) => li.classList.toggle('is-on', p > phase[i]));
    });
  }, []);

  return (
    <div className="lp-copy">
      {BLOCKS.map((b, i) => {
        const H = b.level === 1 ? 'h1' : 'h2';
        return (
          <section key={b.id} ref={(el) => { refs.current[i] = el; }} className={`lp-b ${b.cls}`} aria-labelledby={`lp-t-${b.id}`}>
            <p className="lp-tag">{b.label}</p>
            <H id={`lp-t-${b.id}`} className={b.id === 'delivery' ? 'lp-h sr-only' : 'lp-h'}>
              {b.title.map((l) => <span key={l} className="lp-line"><span>{l}</span></span>)}
            </H>
            {b.body && <p className="lp-body">{b.body}</p>}
            {b.extra}
          </section>
        );
      })}
    </div>
  );
}
