import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — NOVA STORE` : 'NOVA STORE';
  }, [title]);
}
