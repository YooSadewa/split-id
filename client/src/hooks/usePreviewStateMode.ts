import { useSearchParams } from 'react-router-dom';

export type PreviewStateMode = 'normal' | 'loading' | 'empty' | 'error';

export function usePreviewStateMode(): [
  PreviewStateMode,
  (next: PreviewStateMode) => void,
] {
  const [searchParams, setSearchParams] = useSearchParams();
  const isDev = import.meta.env.DEV;
  const raw = isDev ? searchParams.get('state') : null;
  const current: PreviewStateMode =
    raw === 'loading' || raw === 'empty' || raw === 'error' ? raw : 'normal';

  const setMode = (next: PreviewStateMode) => {
    if (!isDev) return;
    const nextParams = new URLSearchParams(searchParams);
    if (next === 'normal') {
      nextParams.delete('state');
    } else {
      nextParams.set('state', next);
    }
    setSearchParams(nextParams, { replace: true });
  };

  return [current, setMode];
}
