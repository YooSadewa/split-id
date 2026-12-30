import { useRef, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import {
  EmptyStateView,
  ErrorStateView,
  LoadingLedgerView,
} from '../components/PageStateViews';
import { useSplitSession } from '../context/splitSessionStore';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { usePreviewStateMode } from '../hooks/usePreviewStateMode';
import {
  computeGroupBalances,
  countMemberTransactions,
  formatRupiah,
} from '../mocks/data';
import { NotFoundPage } from './NotFoundPage';

const MODE_LABELS = {
  rata: 'Bagi rata',
  nominal: 'Nominal',
  item: 'Per item',
} as const;

export function GroupOverviewPage() {
  const { token } = useParams<{ token: string }>();
  const { getGroup, deleteExpense, addMember, removeMember } = useSplitSession();
  const [previewState, setPreviewState] = usePreviewStateMode();
  const [expandedExpenseId, setExpandedExpenseId] = useState<string | null>(null);
  const [confirmDeleteExpenseId, setConfirmDeleteExpenseId] = useState<string | null>(null);
  const [newMemberName, setNewMemberName] = useState('');
  const [memberFeedback, setMemberFeedback] = useState('');
  const [memberInputError, setMemberInputError] = useState(false);
  const newMemberRef = useRef<HTMLInputElement>(null);
  const memberFeedbackRef = useRef<HTMLParagraphElement>(null);

  const group = getGroup(token);
  useDocumentTitle(group ? `${group.name} | splitId` : 'Link tidak ditemukan | splitId');
  if (!group) {
    return <NotFoundPage missingToken={token} />;
  }

  const { totalSpent, balances, transfers } = computeGroupBalances(group);
  const memberName = (id: string) =>
    group.members.find((m) => m.id === id)?.name ?? id;

  const isEffectiveEmpty =
    previewState === 'empty' ||
    (previewState === 'normal' && group.expenses.length === 0);
  const pendingTransfersCount = transfers.filter(
    (t) => !group.paidTransferIds.includes(t.id),
  ).length;

  const handleAddMemberSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = addMember(group.token, newMemberName);
    if (!res.ok) {
      setMemberFeedback(res.reason ?? 'Gagal menambahkan anggota.');
      setMemberInputError(true);
      window.requestAnimationFrame(() => newMemberRef.current?.focus());
      return;
    }
    setNewMemberName('');
    setMemberFeedback('');
    setMemberInputError(false);
  };

  const handleRemoveMemberClick = (memberId: string) => {
    const res = removeMember(group.token, memberId);
    if (!res.ok) {
      setMemberFeedback(res.reason ?? 'Anggota tidak bisa dihapus.');
      setMemberInputError(false);
      window.requestAnimationFrame(() => memberFeedbackRef.current?.focus());
      return;
    }
    setMemberFeedback('');
    setMemberInputError(false);
  };

  const memberManagerPanel = (
    <section className="app-panel" aria-labelledby="members-heading">
      <div className="panel-head">
        <h2 id="members-heading" className="panel-title">
          Anggota grup ({group.members.length})
        </h2>
      </div>

      <form className="inline-add-row" onSubmit={handleAddMemberSubmit} noValidate>
        <input
          ref={newMemberRef}
          type="text"
          aria-label="Nama anggota baru"
          aria-invalid={memberInputError}
          aria-describedby={memberFeedback ? 'member-feedback' : undefined}
          className="field-input"
          placeholder="Tambah nama teman baru"
          value={newMemberName}
          onChange={(e) => {
            setNewMemberName(e.target.value);
            if (memberFeedback) {
              setMemberFeedback('');
              setMemberInputError(false);
            }
          }}
        />
        <button type="submit" className="btn btn--quiet">
          Tambah
        </button>
      </form>

      <ul className="member-manage-list" aria-label="Kelola anggota grup">
        {group.members.map((m) => {
          const txCount = countMemberTransactions(group, m.id);
          return (
            <li key={m.id} className="member-manage-row">
              <div className="member-manage-info">
                <span className="balance-name">{m.name}</span>
                <span className="balance-sub num">
                  {txCount > 0 ? `${txCount} transaksi` : 'Belum ada transaksi'}
                </span>
              </div>
              <button
                type="button"
                className="btn btn--quiet member-remove-btn"
                aria-label={`Hapus ${m.name}`}
                aria-disabled={txCount > 0 || group.members.length <= 2}
                onClick={() => handleRemoveMemberClick(m.id)}
              >
                Hapus
              </button>
            </li>
          );
        })}
      </ul>

      {memberFeedback ? (
        <p
          ref={memberFeedbackRef}
          id="member-feedback"
          tabIndex={-1}
          className="form-error"
          role="alert"
        >
          {memberFeedback}
        </p>
      ) : null}
    </section>
  );

  return (
    <AppShell
      title={group.name}
      subtitle={`${group.members.length} anggota · ${group.subtitle}`}
      groupToken={group.token}
      groupName={group.name}
      previewState={previewState}
      onChangePreviewState={setPreviewState}
      thumbAction={
        previewState === 'normal' ? (
          <div className="thumb-split">
            <Link to={`/g/${group.token}/tambah`} className="btn btn--primary thumb-primary">
              Tambah pengeluaran
            </Link>
            <Link to={`/g/${group.token}/scan`} className="btn btn--quiet">
              Scan struk
            </Link>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn--primary thumb-primary"
            onClick={() => setPreviewState('normal')}
          >
            Tampilkan ringkasan
          </button>
        )
      }
    >
      {previewState === 'loading' ? (
        <LoadingLedgerView label="Lagi menghitung saldo dan pengeluaran grup..." />
      ) : previewState === 'error' ? (
        <ErrorStateView
          title="Data grup gagal dimuat"
          description="Ringkasan pengeluaran tidak bisa diambil saat ini. Coba muat ulang atau cek koneksi kamu."
          action={
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setPreviewState('normal')}
            >
              Muat ulang
            </button>
          }
        />
      ) : isEffectiveEmpty ? (
        <div className="overview-stack">
          <EmptyStateView
            title="Belum ada pengeluaran tercatat"
            description={`Grup "${group.name}" sudah siap dipakai oleh ${group.members.length} anggota. Mulai dengan foto struk atau catat pengeluaran pertama.`}
            action={
              <>
                <Link to={`/g/${group.token}/scan`} className="btn btn--primary">
                  Scan struk
                </Link>
                <Link to={`/g/${group.token}/tambah`} className="btn btn--quiet">
                  Input manual
                </Link>
              </>
            }
          />
          {memberManagerPanel}
        </div>
      ) : (
        <div className="overview-stack">
          <section className="hero-ledger" aria-label="Total pengeluaran grup">
            <div className="hero-ledger__main">
              <span className="ledger-kicker">Total patungan ({group.expenses.length} transaksi)</span>
              <strong className="hero-ledger__total num">{formatRupiah(totalSpent)}</strong>
            </div>
            <div className="hero-ledger__meta">
              <div className="meta-stat">
                <span>Rata-rata per orang</span>
                <strong className="num">
                  {formatRupiah(Math.round(totalSpent / Math.max(1, group.members.length)))}
                </strong>
              </div>
              <div className="meta-stat">
                <span>Status pelunasan</span>
                <Link to={`/g/${group.token}/lunas`} className="inline-link">
                  {pendingTransfersCount === 0
                    ? 'Semua sudah lunas'
                    : `${pendingTransfersCount} transfer menunggu`}
                </Link>
              </div>
            </div>
          </section>

          <section className="app-panel" aria-labelledby="balances-heading">
            <div className="panel-head">
              <h2 id="balances-heading" className="panel-title">
                Saldo per orang
              </h2>
              <Link to={`/g/${group.token}/lunas`} className="inline-link">
                Lihat siapa bayar ke siapa
              </Link>
            </div>

            <ul className="balance-list">
              {balances.map((b) => {
                const statusClass =
                  b.net > 0
                    ? 'balance-badge is-plus'
                    : b.net < 0
                    ? 'balance-badge is-minus'
                    : 'balance-badge';
                const statusLabel =
                  b.net > 0
                    ? `Terima ${formatRupiah(b.net)}`
                    : b.net < 0
                    ? `Bayar ${formatRupiah(Math.abs(b.net))}`
                    : 'Imbang';

                return (
                  <li key={b.memberId} className="balance-row">
                    <div className="balance-person">
                      <span className="balance-name">{memberName(b.memberId)}</span>
                      <span className="balance-sub num">
                        Nalangin {formatRupiah(b.paid)} · Bagian {formatRupiah(b.owed)}
                      </span>
                    </div>
                    <span className={`${statusClass} num`}>{statusLabel}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="app-panel" aria-labelledby="expenses-heading">
            <div className="panel-head">
              <h2 id="expenses-heading" className="panel-title">
                Daftar pengeluaran ({group.expenses.length})
              </h2>
            </div>

            <ul className="expense-list">
              {group.expenses.map((exp) => {
                const isOpen = expandedExpenseId === exp.id;
                const isConfirmingDelete = confirmDeleteExpenseId === exp.id;
                const hasItems = Boolean(exp.items && exp.items.length > 0);
                return (
                  <li key={exp.id} className="expense-row">
                    <div className="expense-row__top">
                      <div className="expense-info">
                        <span className="expense-title">{exp.title}</span>
                        <span className="expense-meta">
                          Dibayar {memberName(exp.payerId)} · {MODE_LABELS[exp.mode]} · {exp.dateLabel}
                        </span>
                      </div>
                      <div className="expense-right">
                        <strong className="expense-amount num">
                          {formatRupiah(exp.amount)}
                        </strong>
                      </div>
                    </div>

                    <div className="expense-actions">
                      {hasItems ? (
                        <button
                          type="button"
                          className="expense-toggle"
                          aria-expanded={isOpen}
                          onClick={() =>
                            setExpandedExpenseId(isOpen ? null : exp.id)
                          }
                        >
                          {isOpen ? 'Tutup rincian' : `Lihat ${exp.items?.length} item`}
                        </button>
                      ) : null}

                      <Link
                        to={`/g/${group.token}/tambah?edit=${exp.id}`}
                        className="expense-action-link"
                      >
                        Ubah
                      </Link>
                      <button
                        type="button"
                        className="expense-action-btn"
                        onClick={() => setConfirmDeleteExpenseId(exp.id)}
                      >
                        Hapus
                      </button>
                    </div>

                    {isConfirmingDelete ? (
                      <div className="expense-confirm" role="alert">
                        <span>Hapus "{exp.title}"?</span>
                        <div className="expense-confirm__btns">
                          <button
                            type="button"
                            className="btn btn--quiet expense-confirm-btn"
                            onClick={() => setConfirmDeleteExpenseId(null)}
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            className="btn btn--primary expense-confirm-btn"
                            onClick={() => {
                              deleteExpense(group.token, exp.id);
                              setConfirmDeleteExpenseId(null);
                            }}
                          >
                            Ya, hapus
                          </button>
                        </div>
                      </div>
                    ) : null}

                    {isOpen && exp.items ? (
                      <ul className="expense-subitems">
                        {exp.items.map((item) => (
                          <li key={item.id} className="expense-subitem">
                            <span>
                              {item.name} ({item.claimantIds.map(memberName).join(', ')})
                            </span>
                            <span className="num">{formatRupiah(item.price)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>

          {memberManagerPanel}
        </div>
      )}
    </AppShell>
  );
}
