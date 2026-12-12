import { useEffect, useMemo, useRef } from 'react';
import { exp, seg, win } from '../experience/state';
import { subscribe } from '../experience/clock';
import { MATCH_RANKING } from '../config/creators';
import { CHIP_SLOTS, universeCards } from '../config/cards';

/** HTML labels pinned to 3D planes through projected anchors (chips in discovery, scores in matching, hover card). */
export function AnchorLabels() {
  const cards = useMemo(universeCards, []);
  const chips = useRef<(HTMLDivElement | null)[]>([]);
  const scores = useRef<(HTMLDivElement | null)[]>([]);
  const hover = useRef<HTMLDivElement>(null);

  useEffect(() => subscribe((p) => {
    CHIP_SLOTS.forEach((_, i) => {
      const el = chips.current[i], a = exp.anchors.get(`chip${i}`); if (!el) return;
      const o = a ? win(p, [0.2 + i * 0.012, 0.225 + i * 0.012], [0.275 + i * 0.006, 0.305]) * a.o : 0;
      el.style.opacity = String(o);
      if (a) el.style.transform = `translate3d(${a.x}px, ${a.y}px, 0) translate(-50%, 0)`;
    });
    MATCH_RANKING.forEach((m, i) => {
      const el = scores.current[i], a = exp.anchors.get(`score${i}`); if (!el) return;
      const o = a ? win(p, [0.405, 0.43], [0.49, 0.515]) * a.o : 0;
      el.style.opacity = String(o);
      if (a) el.style.transform = `translate3d(${a.x}px, ${a.y}px, 0) translate(-50%, 0)`;
      const num = el.querySelector('b'); if (num) num.textContent = `${Math.round(seg(p, [0.41, 0.46]) * m.score)}%`;
    });
    const h = hover.current, ha = exp.anchors.get('hover');
    if (h) {
      const card = exp.hoverSlot >= 0 ? cards[exp.hoverSlot % cards.length] : null;
      const show = !!(card?.creator && ha && ha.o && p > 0.14 && p < 0.34);
      h.style.opacity = show ? '1' : '0';
      if (show && card?.creator && ha) {
        h.style.transform = `translate3d(${ha.x}px, ${ha.y}px, 0) translate(-50%, 0)`;
        h.innerHTML = '';
        const c = card.creator;
        h.append(Object.assign(document.createElement('strong'), { textContent: c.name }), Object.assign(document.createElement('span'), { textContent: `${c.category} · ${c.audience} · ${c.engagement} engagement` }));
      }
    }
  }), [cards]);

  return (
    <div className="lp-anchors" aria-hidden="true">
      {CHIP_SLOTS.map((s, i) => {
        const c = cards[s % cards.length].creator;
        return c ? (
          <div key={s} ref={(el) => { chips.current[i] = el; }} className="lp-chip">
            <strong>{c.name}</strong>
            <span>{c.category}</span>
            <span>{c.audience} · {c.engagement}</span>
            <em>{c.platforms.join(' · ')}</em>
          </div>
        ) : null;
      })}
      {MATCH_RANKING.map((m, i) => (
        <div key={m.id} ref={(el) => { scores.current[i] = el; }} className={`lp-score${i === 0 ? ' is-top' : ''}`}>
          <b>0%</b><span>{m.id === 'nova' ? 'Nova' : cards.find((c) => c.creator?.id === m.id)?.creator?.name}</span>
        </div>
      ))}
      <div ref={hover} className="lp-chip lp-chip--hover" />
    </div>
  );
}
