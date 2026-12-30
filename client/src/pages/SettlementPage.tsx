import { useEffect, useMemo, useRef, useState } from 'react';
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
import { computeGroupBalances, formatRupiah } from '../mocks/data';
import { copyTextToClipboard } from '../utils/clipboard';
import { NotFoundPage } from './NotFoundPage';

export function SettlementPage() {
  const { token } = useParams<{ token: string }>();
  const { getGroup, toggleTransferPaid, updateMemberPaymentInfo } = useSplitSession();
  const [previewState, setPreviewState] = usePreviewStateMode();
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [accountCopyState, setAccountCopyState] = useState<{
    key: string;
    status: 'copied' | 'failed';
    value: string;
  } | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const accountCopyTimerRef = useRef<number | null>(null);
  const [editingReceiverId, setEditingReceiverId] = useState<string | null>(null);
  const [draftBank, setDraftBank] = useState('');
  const [draftEwallet, setDraftEwallet] = useState('');

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (accountCopyTimerRef.current !== null) {
        window.clearTimeout(accountCopyTimerRef.current);
      }
    };
  }, []);

  const group = getGroup(token);
  useDocumentTitle(
    group ? `Pelunasan - ${group.name} | splitId` : 'Link tidak ditemukan | splitId',
  );
  const calculation = useMemo(
    () => (group ? computeGroupBalances(group) : null),
    [group],
  );

  if (!group || !calculation) {
    return <NotFoundPage missingToken={token} />;
  }

  const memberById = (id: string) => group.members.find((m) => m.id === id);
  const memberName = (id: string) => memberById(id)?.name ?? id;

  const { transfers, totalSpent } = calculation;
  const paidCount = transfers.filter((t) =>
    group.paidTransferIds.includes(t.id),
  ).length;
  const isEmptySettlement = previewState === 'empty' || (previewState === 'normal' && transfers.length === 0);

  const receiverIds = Array.from(new Set(transfers.map((t) => t.toId)));
  const receiverAccountLines = receiverIds
    .map((id) => memberById(id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m && (m.bankInfo || m.ewalletInfo)))
    .map((m) => {
      const parts = [m.bankInfo, m.ewalletInfo].filter(Boolean).join(' / ');
      return `- ${m.name}: ${parts}`;
    });

  const shareMessage = [
    `Ringkasan patungan "${group.name}" (Total ${formatRupiah(totalSpent)}):`,
    ...transfers.map((tr) => {
      const done = group.paidTransferIds.includes(tr.id);
      return `- ${memberName(tr.fromId)} -> ${memberName(tr.toId)}: ${formatRupiah(tr.amount)}${done ? ' (Lunas)' : ''}`;
    }),
    ...(receiverAccountLines.length > 0
      ? ['', 'Tujuan bayar:', ...receiverAccountLines]
      : []),
    '',
    `Cek detail & tandai lunas: ${window.location.origin}/g/${group.token}/lunas`,
  ].join('\n');

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;

  const handleCopySummary = async () => {
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    const ok = await copyTextToClipboard(shareMessage);
    setCopyStatus(ok ? 'copied' : 'failed');
    if (ok) {
      copyTimerRef.current = window.setTimeout(() => setCopyStatus('idle'), 1800);
    }
  };

  const handleCopyAccount = async (key: string, value: string) => {
    if (accountCopyTimerRef.current !== null) {
      window.clearTimeout(accountCopyTimerRef.current);
    }
    const ok = await copyTextToClipboard(value);
    setAccountCopyState({ key, status: ok ? 'copied' : 'failed', value });
    if (ok) {
      accountCopyTimerRef.current = window.setTimeout(
        () => setAccountCopyState(null),
        1800,
      );
    }
  };

  return (
    <AppShell
      title="Siapa bayar ke siapa"
      subtitle={
        transfers.length > 0
          ? `${paidCount} dari ${transfers.length} transfer sudah ditandai lunas.`
          : 'Lihat ringkasan akhir dan bagikan ke grup WhatsApp.'
      }
      groupToken={group.token}
      groupName={group.name}
      previewState={previewState}
      onChangePreviewState={setPreviewState}
      thumbAction={
        previewState === 'normal' ? (
          <div className="thumb-split">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="btn btn--primary thumb-primary"
            >
              Bagikan ke WhatsApp
            </a>
            <button
              type="button"
              className="btn btn--quiet"
              onClick={handleCopySummary}
            >
              <span aria-live="polite">
                {copyStatus === 'copied'
                  ? 'Teks tersalin'
                  : copyStatus === 'failed'
                  ? 'Gagal salin'
                  : 'Salin teks'}
              </span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn--primary thumb-primary"
            onClick={() => setPreviewState('normal')}
          >
            Lihat daftar transfer
          </button>
        )
      }
    >
      {previewState === 'loading' ? (
        <LoadingLedgerView label="Lagi menyusun daftar transfer paling ringkas..." />
      ) : previewState === 'error' ? (
        <ErrorStateView
          title="Status pelunasan gagal diperbarui"
          description="Perubahan tanda lunas belum tersimpan. Coba tekan ulang atau muat ulang halaman."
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
      ) : isEmptySettlement ? (
        <EmptyStateView
          title="Belum ada yang perlu transfer"
          description="Semua anggota sudah imbang atau belum ada pengeluaran yang dicatat di grup ini."
          action={
            <Link to={`/g/${group.token}/tambah`} className="btn btn--primary">
              Tambah pengeluaran
            </Link>
          }
        />
      ) : (
        <div className="overview-stack">
          <section className="app-panel" aria-labelledby="transfers-heading">
            <div className="panel-head">
              <h2 id="transfers-heading" className="panel-title">
                Daftar transfer ({paidCount}/{transfers.length} lunas)
              </h2>
            </div>

            <ul className="transfer-list">
              {transfers.map((tr) => {
                const isPaid = group.paidTransferIds.includes(tr.id);
                return (
                  <li
                    key={tr.id}
                    className={isPaid ? 'settlement-card is-paid' : 'settlement-card'}
                  >
                    <div className="settlement-card__info">
                      <span className="settlement-route">
                        <strong>{memberName(tr.fromId)}</strong> bayar ke{' '}
                        <strong>{memberName(tr.toId)}</strong>
                      </span>
                      <strong className="settlement-nominal num">
                        {formatRupiah(tr.amount)}
                      </strong>
                    </div>
                    <button
                      type="button"
                      aria-pressed={isPaid}
                      className={isPaid ? 'btn btn--quiet paid-btn is-paid' : 'btn btn--quiet paid-btn'}
                      onClick={() => toggleTransferPaid(group.token, tr.id)}
                    >
                      {isPaid ? 'Sudah lunas' : 'Tandai lunas'}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="app-panel" aria-labelledby="payment-dest-heading">
            <div className="panel-head">
              <h2 id="payment-dest-heading" className="panel-title">
                Tujuan transfer penerima
              </h2>
            </div>

            <ul className="receiver-list">
              {receiverIds.map((id) => {
                const m = memberById(id);
                if (!m) return null;
                const isEditing = editingReceiverId === id;

                return (
                  <li key={id} className="receiver-row">
                    <div className="receiver-head">
                      <strong className="receiver-name">{m.name}</strong>
                      <button
                        type="button"
                        className="inline-link-btn"
                        onClick={() => {
                          if (isEditing) {
                            setEditingReceiverId(null);
                          } else {
                            setEditingReceiverId(id);
                            setDraftBank(m.bankInfo ?? '');
                            setDraftEwallet(m.ewalletInfo ?? '');
                          }
                        }}
                      >
                        {isEditing ? 'Tutup' : 'Ubah rekening'}
                      </button>
                    </div>

                    {isEditing ? (
                      <div className="receiver-edit">
                        <input
                          type="text"
                          className="field-input"
                          placeholder="Rekening bank (misal BCA 8820...)"
                          value={draftBank}
                          onChange={(e) => setDraftBank(e.target.value)}
                        />
                        <input
                          type="text"
                          className="field-input"
                          placeholder="E-wallet / QRIS (misal GoPay 0812...)"
                          value={draftEwallet}
                          onChange={(e) => setDraftEwallet(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn btn--primary"
                          onClick={() => {
                            updateMemberPaymentInfo(
                              group.token,
                              id,
                              draftBank,
                              draftEwallet,
                            );
                            setEditingReceiverId(null);
                          }}
                        >
                          Simpan tujuan bayar
                        </button>
                      </div>
                    ) : (
                      <div className="receiver-details">
                        {m.bankInfo ? (
                          <div className="receiver-copy-row">
                            <span>{m.bankInfo}</span>
                            <button
                              type="button"
                              className="btn btn--quiet copy-inline-btn"
                              onClick={() =>
                                handleCopyAccount(`${id}-bank`, m.bankInfo!)
                              }
                            >
                              <span aria-live="polite">
                                {accountCopyState?.key === `${id}-bank`
                                  ? accountCopyState.status === 'copied'
                                    ? 'Tersalin'
                                    : 'Gagal salin'
                                  : 'Salin rekening'}
                              </span>
                            </button>
                          </div>
                        ) : (
                          <span>Nomor rekening belum diisi</span>
                        )}
                        {m.ewalletInfo ? (
                          <div className="receiver-copy-row">
                            <span>{m.ewalletInfo}</span>
                            <button
                              type="button"
                              className="btn btn--quiet copy-inline-btn"
                              onClick={() =>
                                handleCopyAccount(`${id}-ewallet`, m.ewalletInfo!)
                              }
                            >
                              <span aria-live="polite">
                                {accountCopyState?.key === `${id}-ewallet`
                                  ? accountCopyState.status === 'copied'
                                    ? 'Tersalin'
                                    : 'Gagal salin'
                                  : 'Salin e-wallet'}
                              </span>
                            </button>
                          </div>
                        ) : null}
                        {accountCopyState?.status === 'failed' &&
                        accountCopyState.key.startsWith(`${id}-`) ? (
                          <input
                            type="text"
                            readOnly
                            aria-label={`Salin manual tujuan bayar ${m.name}`}
                            className="field-input copy-fallback__input"
                            value={accountCopyState.value}
                            onFocus={(e) => e.target.select()}
                          />
                        ) : null}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="app-panel" aria-labelledby="wa-preview-heading">
            <h2 id="wa-preview-heading" className="panel-title">
              Pratinjau pesan WhatsApp
            </h2>
            {copyStatus === 'failed' ? (
              <p className="form-error" role="status">
                Browser menolak salin otomatis. Blok teks di bawah ini lalu salin manual.
              </p>
            ) : null}
            <pre className="wa-preview">{shareMessage}</pre>
          </section>
        </div>
      )}
    </AppShell>
  );
}
