import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import type { PreviewStateMode } from '../hooks/usePreviewStateMode';
import { copyTextToClipboard } from '../utils/clipboard';
import { SplitIdLogo } from './SplitIdLogo';

interface AppShellProps {
  title: string;
  subtitle?: string;
  groupToken?: string;
  groupName?: string;
  backTo?: string;
  backLabel?: string;
  thumbAction?: ReactNode;
  previewState: PreviewStateMode;
  onChangePreviewState: (next: PreviewStateMode) => void;
  children: ReactNode;
}

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect
        x="5.5"
        y="5.5"
        width="8"
        height="8"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M3 10.5H2.5C1.95 10.5 1.5 10.05 1.5 9.5V2.5C1.5 1.95 1.95 1.5 2.5 1.5H9.5C10.05 1.5 10.5 1.95 10.5 2.5V3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AppShell({
  title,
  subtitle,
  groupToken,
  groupName,
  backTo,
  backLabel,
  thumbAction,
  previewState,
  onChangePreviewState,
  children,
}: AppShellProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const shareUrl = groupToken ? `${window.location.origin}/g/${groupToken}` : '';

  const handleCopyGroupLink = async () => {
    if (!groupToken) return;
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    const ok = await copyTextToClipboard(shareUrl);
    setCopyStatus(ok ? 'copied' : 'failed');
    if (ok) {
      copyTimerRef.current = window.setTimeout(() => setCopyStatus('idle'), 1800);
    }
  };

  return (
    <div className="app-frame">
      <a className="skip" href="#app-main">
        Lewati ke konten utama
      </a>

      <header className="app-header">
        <div className="app-container app-header__inner">
          <div className="app-header__left">
            <Link to="/" className="brand-link" aria-label="Beranda splitId">
              <SplitIdLogo />
              <span className="wordmark">splitId</span>
            </Link>
            {groupName ? (
              <span className="group-crumb">{groupName}</span>
            ) : null}
          </div>

          <div className="app-header__right">
            {groupToken ? (
              <button
                type="button"
                className="btn btn--quiet app-copy-btn"
                onClick={handleCopyGroupLink}
              >
                <CopyIcon />
                <span aria-live="polite">
                  {copyStatus === 'copied'
                    ? 'Link tersalin'
                    : copyStatus === 'failed'
                    ? 'Gagal salin'
                    : 'Salin link'}
                </span>
              </button>
            ) : backTo ? (
              <Link to={backTo} className="btn btn--quiet app-copy-btn">
                {backLabel ?? 'Kembali'}
              </Link>
            ) : null}
          </div>
        </div>

        {groupToken && copyStatus === 'failed' ? (
          <div className="app-container copy-fallback" role="status">
            <label htmlFor="manual-group-link" className="copy-fallback__label">
              Salin link manual:
            </label>
            <input
              id="manual-group-link"
              type="text"
              readOnly
              className="field-input copy-fallback__input"
              value={shareUrl}
              onFocus={(e) => e.target.select()}
            />
          </div>
        ) : null}

        {groupToken ? (
          <nav className="app-subnav" aria-label="Menu grup patungan">
            <div className="app-container app-subnav__row">
              <NavLink
                to={`/g/${groupToken}`}
                end
                className={({ isActive }) =>
                  isActive ? 'app-tab is-active' : 'app-tab'
                }
              >
                Ringkasan
              </NavLink>
              <NavLink
                to={`/g/${groupToken}/tambah`}
                className={({ isActive }) =>
                  isActive ? 'app-tab is-active' : 'app-tab'
                }
              >
                Tambah
              </NavLink>
              <NavLink
                to={`/g/${groupToken}/scan`}
                className={({ isActive }) =>
                  isActive ? 'app-tab is-active' : 'app-tab'
                }
              >
                Scan struk
              </NavLink>
              <NavLink
                to={`/g/${groupToken}/lunas`}
                className={({ isActive }) =>
                  isActive ? 'app-tab is-active' : 'app-tab'
                }
              >
                Lunas
              </NavLink>
            </div>
          </nav>
        ) : null}
      </header>

      <main id="app-main" className="app-main">
        <div className="app-container">
          <div className="app-page-head">
            <h1 className="app-page-title">{title}</h1>
            {subtitle ? <p className="app-page-subtitle">{subtitle}</p> : null}
          </div>

          {children}
        </div>
      </main>

      {thumbAction ? (
        <div className="thumb-dock" role="region" aria-label="Aksi utama">
          <div className="app-container thumb-dock__inner">{thumbAction}</div>
        </div>
      ) : null}

      {import.meta.env.DEV ? (
        <footer className="app-state-bar" aria-label="Penguji kondisi tampilan">
          <div className="app-container app-state-bar__inner">
            <span className="state-bar-label">Kondisi layar:</span>
            <div className="state-pills" role="group" aria-label="Ubah kondisi layar">
              {(
                [
                  ['normal', 'Normal'],
                  ['loading', 'Loading'],
                  ['empty', 'Kosong'],
                  ['error', 'Error'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={
                    previewState === key ? 'state-pill is-active' : 'state-pill'
                  }
                  aria-pressed={previewState === key}
                  onClick={() => onChangePreviewState(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
