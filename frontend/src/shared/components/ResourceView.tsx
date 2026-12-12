import type { ReactNode } from 'react';
import type { ResourceStatus } from '@/shared/hooks/useResource';
import { ErrorState, LoadingState } from './States';

/** Afișează loading / error, apoi conținutul. Starea „empty” e decisă de pagină (știe ce înseamnă „gol”). */
export function ResourceView({ status, error, reload, children, rows }: { status: ResourceStatus; error?: string; reload: () => void; children: ReactNode; rows?: number }) {
  if (status === 'loading') return <LoadingState rows={rows} />;
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;
  return <>{children}</>;
}
