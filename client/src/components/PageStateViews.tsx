import type { ReactNode } from 'react';

interface StateViewProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function LoadingLedgerView({ label = 'Lagi menyiapkan catatan patunganmu...' }: { label?: string }) {
  return (
    <section className="state-card state-card--loading" aria-busy="true" aria-live="polite">
      <p className="state-loading-label">{label}</p>
      <div className="skeleton-receipt">
        <div className="skeleton-line skeleton-line--lg" />
        <div className="skeleton-line skeleton-line--md" />
        <hr className="receipt-tear" />
        <div className="skeleton-row">
          <span className="skeleton-line skeleton-line--sm" />
          <span className="skeleton-line skeleton-line--num" />
        </div>
        <div className="skeleton-row">
          <span className="skeleton-line skeleton-line--md" />
          <span className="skeleton-line skeleton-line--num" />
        </div>
        <div className="skeleton-row">
          <span className="skeleton-line skeleton-line--sm" />
          <span className="skeleton-line skeleton-line--num" />
        </div>
      </div>
    </section>
  );
}

export function EmptyStateView({ title, description, action }: StateViewProps) {
  return (
    <section className="state-card" aria-live="polite">
      <div className="state-mark" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M6 3.5H18V20.5L15.5 18.8L13 20.5L10.5 18.8L8 20.5L6 19V3.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 9.5H14.5M9.5 13H12.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <h2 className="state-title">{title}</h2>
      <p className="state-desc">{description}</p>
      {action ? <div className="state-actions">{action}</div> : null}
    </section>
  );
}

export function ErrorStateView({ title, description, action }: StateViewProps) {
  return (
    <section className="state-card state-card--error" role="alert">
      <div className="state-mark state-mark--error" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
          <path d="M12 8V12.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="12" cy="15.75" r="1" fill="currentColor" />
        </svg>
      </div>
      <h2 className="state-title">{title}</h2>
      <p className="state-desc">{description}</p>
      {action ? <div className="state-actions">{action}</div> : null}
    </section>
  );
}
