import { useEffect, useRef, useState } from 'react';

/** Grafice simple, 2D, cu legendă, valori și axe lizibile (DESIGN §5). Fără bibliotecă externă. */

export function BarList({ data, format = (v) => `${v}%`, label }: { data: Array<{ label: string; value: number }>; format?: (v: number) => string; label: string }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <ul aria-label={label} className="space-y-3">
      {data.map((d) => (
        <li key={d.label}>
          <div className="mb-1 flex justify-between gap-2 text-caption"><span className="font-medium">{d.label}</span><span className="font-semibold whitespace-nowrap">{format(d.value)}</span></div>
          <div className="h-2.5 rounded-pill bg-surface-secondary" aria-hidden><div className="dash-barx h-full rounded-pill bg-on-light" style={{ width: `${(d.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

/** Bare verticale cu axă Y și etichete. Două serii opționale (a doua cu Dusty Rose). */
export function ColumnChart({ data, series, format = String, height = 220 }: {
  data: Array<{ label: string; values: number[] }>; series: string[]; format?: (v: number) => string; height?: number;
}) {
  const max = Math.max(...data.flatMap((d) => d.values), 1);
  const nice = Math.ceil(max / 4 / 10 ** Math.floor(Math.log10(max / 4))) * 10 ** Math.floor(Math.log10(max / 4)) * 4;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * nice);
  const fills = ['bg-on-light', 'bg-primary'];
  return (
    <figure>
      <div className="flex gap-2" style={{ height }}>
        <div className="flex flex-col-reverse justify-between text-right text-caption text-muted-light" aria-hidden>
          {ticks.map((t) => <span key={t} className="leading-none whitespace-nowrap">{format(t)}</span>)}
        </div>
        <div className="relative flex flex-1 items-end gap-1 border-b border-l border-border-light px-1 sm:gap-3">
          {ticks.slice(1).map((t) => <div key={t} aria-hidden className="absolute inset-x-0 border-t border-dashed border-border-light" style={{ bottom: `${(t / nice) * 100}%` }} />)}
          {data.map((d) => (
            <div key={d.label} className="relative flex h-full flex-1 items-end justify-center gap-0.5">
              {d.values.map((v, i) => (
                <div key={i} className={`dash-bar w-full max-w-7 rounded-t-md ${fills[i]}`} style={{ height: `${(v / nice) * 100}%` }} title={`${d.label} · ${series[i]}: ${format(v)}`} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="ml-10 flex gap-1 px-1 sm:gap-3">
        {data.map((d) => <span key={d.label} className="flex-1 truncate pt-1 text-center text-caption text-muted-light">{d.label}</span>)}
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-4 text-caption">
        {series.map((s, i) => <span key={s} className="inline-flex items-center gap-1.5"><span className={`size-3 rounded-sm ${fills[i]}`} aria-hidden />{s}</span>)}
      </figcaption>
      {/* Tabel ascuns pentru cititoare de ecran */}
      <table className="sr-only"><caption>{series.join(', ')}</caption><tbody>{data.map((d) => <tr key={d.label}><th>{d.label}</th>{d.values.map((v, i) => <td key={i}>{format(v)}</td>)}</tr>)}</tbody></table>
    </figure>
  );
}

/** Linie simplă (SVG desenat la dimensiunea reală a containerului). */
export function LineChart({ points, labels, format = String, ariaLabel }: { points: number[]; labels: string[]; format?: (v: number) => string; ariaLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  const H = 200, padL = 44, padB = 24, padT = 12;
  const min = 0, max = Math.max(...points) * 1.1;
  const x = (i: number) => padL + (i * (w - padL - 8)) / (points.length - 1);
  const y = (v: number) => padT + (1 - (v - min) / (max - min)) * (H - padT - padB);
  const d = points.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ');
  const step = w < 420 ? Math.ceil(labels.length / 4) : 1;
  return (
    <div ref={ref} className="w-full">
      <svg width={w} height={H} role="img" aria-label={ariaLabel} className="block overflow-visible">
        {[0, 0.5, 1].map((t) => {
          const v = min + t * (max - min);
          return (
            <g key={t}>
              <line x1={padL} x2={w - 8} y1={y(v)} y2={y(v)} stroke="var(--border-light)" strokeDasharray="4 4" />
              <text x={padL - 6} y={y(v) + 4} textAnchor="end" fontSize="12" fill="var(--muted-on-light)">{format(Math.round(v))}</text>
            </g>
          );
        })}
        <path d={`${d} L${x(points.length - 1)},${y(min)} L${x(0)},${y(min)} Z`} className="dash-area" fill="var(--primary-light)" opacity="0.6" />
        <path d={d} pathLength={1} className="dash-line" fill="none" stroke="var(--text-on-light)" strokeWidth="2.5" strokeLinejoin="round" />
        {points.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3.5" fill="var(--surface)" stroke="var(--text-on-light)" strokeWidth="2"><title>{`${labels[i]}: ${format(v)}`}</title></circle>)}
        {labels.map((l, i) => i % step === 0 && <text key={l} x={x(i)} y={H - 4} textAnchor="middle" fontSize="12" fill="var(--muted-on-light)">{l}</text>)}
      </svg>
    </div>
  );
}

/** Donut cu legendă (folosit pentru distribuții). */
export function Donut({ data, label }: { data: Array<{ label: string; value: number }>; label: string }) {
  const fills = ['var(--text-on-light)', 'var(--primary)', 'var(--muted-on-light)', 'var(--primary-light)', 'var(--border-light)'];
  const total = data.reduce((s, d) => s + d.value, 0);
  let acc = 0;
  const r = 52, c = 2 * Math.PI * r;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg className="dash-donut" width="140" height="140" viewBox="0 0 140 140" role="img" aria-label={`${label}: ${data.map((d) => `${d.label} ${d.value}%`).join(', ')}`}>
        {data.map((d, i) => {
          const len = (d.value / total) * c;
          const el = <circle key={d.label} cx="70" cy="70" r={r} fill="none" stroke={fills[i % fills.length]} strokeWidth="22" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-acc} transform="rotate(-90 70 70)" />;
          acc += len; return el;
        })}
      </svg>
      <ul className="space-y-2 text-caption">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2"><span className="size-3 shrink-0 rounded-sm border border-border-light" style={{ background: fills[i % fills.length] }} aria-hidden />{d.label}<strong className="ml-auto pl-3">{d.value}%</strong></li>
        ))}
      </ul>
    </div>
  );
}
