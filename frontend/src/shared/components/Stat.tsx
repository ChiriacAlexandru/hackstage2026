import type { ReactNode } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { Card } from './Card';
import { CountUp } from './CountUp';

/** KPI în card alb. `delta` în procente; semnul e comunicat și prin icon + text. */
export function Stat({ label, value, delta, hint, icon }: { label: string; value: ReactNode; delta?: number; hint?: string; icon?: ReactNode }) {
  return (
    <Card className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-caption font-semibold text-muted-light">{label}</span>
        {icon && <span className="text-muted-light" aria-hidden>{icon}</span>}
      </div>
      <span className="dash-stat text-h2 font-bold whitespace-nowrap"><CountUp value={value} /></span>
      {delta !== undefined && (
        <span className={`inline-flex items-center gap-1 text-caption font-semibold ${delta >= 0 ? 'text-success' : 'text-error'}`}>
          {delta >= 0 ? <TrendingUp size={16} aria-hidden /> : <TrendingDown size={16} aria-hidden />}
          {delta >= 0 ? '+' : '−'}{Math.abs(delta)}% <span className="font-medium text-muted-light">vs. luna trecută</span>
        </span>
      )}
      {hint && <span className="text-caption text-muted-light">{hint}</span>}
    </Card>
  );
}
