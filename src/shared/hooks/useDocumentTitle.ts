import { useEffect } from 'react';
import { APP_NAME } from '@/config/app';

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : `${APP_NAME} — Marketplace de creatori cu AI`;
  }, [title]);
}
