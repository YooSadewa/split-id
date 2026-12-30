import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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
  formatRupiah,
  SCAN_PRESETS,
  type Expense,
  type ExpenseLineItem,
  type GroupSession,
} from '../mocks/data';
import { formatNumericInput, parseDigits } from '../utils/rupiahInput';
import { NotFoundPage } from './NotFoundPage';

type ScanStep = 'upload' | 'scanning' | 'review';

interface ParsedRow {
  id: string;
  name: string;
  priceText: string;
  claimantIds: string[];
}

export function ScanReceiptPage() {
  const { token } = useParams<{ token: string }>();
  const { getGroup, addExpense } = useSplitSession();
  const group = getGroup(token);

  useDocumentTitle(
    group ? `Scan struk - ${group.name} | splitId` : 'Link tidak ditemukan | splitId',
  );

  if (!group) {
    return <NotFoundPage missingToken={token} />;
  }

  return (
    <ScanReceiptForm
      key={group.token}
      group={group}
      onAddExpense={(expense) => addExpense(group.token, expense)}
    />
  );
}

function ScanReceiptForm({
  group,
  onAddExpense,
}: {
  group: GroupSession;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
}) {
  const navigate = useNavigate();
  const [previewState, setPreviewState] = usePreviewStateMode();
  const scanTimerRef = useRef<number | null>(null);

  const [step, setStep] = useState<ScanStep>('upload');
  const [fileName, setFileName] = useState<string>('');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [showPhoto, setShowPhoto] = useState(true);
  const [merchantName, setMerchantName] = useState('');
  const [payerId, setPayerId] = useState(group.members[0]?.id ?? '');
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [taxText, setTaxText] = useState('');
  const [discountText, setDiscountText] = useState('');
  const [scanError, setScanError] = useState('');
  const [invalidKey, setInvalidKey] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const discountRef = useRef<HTMLInputElement>(null);
  const itemNameRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const itemPriceRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const scanErrorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    return () => {
      if (scanTimerRef.current !== null) window.clearTimeout(scanTimerRef.current);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    };
  }, [photoPreviewUrl]);

  const clearError = () => {
    if (scanError) setScanError('');
    if (invalidKey) setInvalidKey(null);
  };

  const focusScanError = (key: string, el: HTMLElement | null | undefined) => {
    setInvalidKey(key);
    window.requestAnimationFrame(() => {
      if (el) {
        el.focus();
      } else {
        scanErrorRef.current?.focus();
      }
    });
  };

  const startPresetScan = (
    presetIndex: number,
    uploadedLabel?: string,
    uploadedPhotoUrl?: string | null,
  ) => {
    if (scanTimerRef.current !== null) window.clearTimeout(scanTimerRef.current);
    const preset = SCAN_PRESETS[presetIndex] ?? SCAN_PRESETS[0];
    clearError();
    setFileName(uploadedLabel ?? `${preset.merchant} (${preset.dateLabel})`);
    setPhotoPreviewUrl(uploadedPhotoUrl ?? null);
    setShowPhoto(true);
    setStep('scanning');

    scanTimerRef.current = window.setTimeout(() => {
      setMerchantName(preset.merchant);
      setRows(
        preset.items.map((item, idx) => ({
          id: item.id,
          name: item.name,
          priceText: formatNumericInput(String(item.price)),
          claimantIds:
            idx === 0
              ? group.members.slice(0, 3).map((m) => m.id)
              : [group.members[idx % group.members.length].id],
        })),
      );
      setTaxText(formatNumericInput(String(preset.taxAndService)));
      setDiscountText(formatNumericInput(String(preset.discount)));
      setStep('review');
    }, 850);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setScanError('Pilih berkas gambar struk (JPG, PNG, atau WebP).');
      focusScanError('file', fileInputRef.current);
      return;
    }
    const nextUrl = URL.createObjectURL(file);
    startPresetScan(0, file.name, nextUrl);
  };

  const addScanRow = () => {
    clearError();
    setRows((prev) => [
      ...prev,
      {
        id: `sc-new-${Date.now()}`,
        name: '',
        priceText: '',
        claimantIds: group.members[0] ? [group.members[0].id] : [],
      },
    ]);
  };

  const removeScanRow = (rowId: string) => {
    clearError();
    setRows((prev) => prev.filter((row) => row.id !== rowId));
  };

  const toggleClaimant = (rowId: string, memberId: string) => {
    clearError();
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        const exists = row.claimantIds.includes(memberId);
        return {
          ...row,
          claimantIds: exists
            ? row.claimantIds.filter((x) => x !== memberId)
            : [...row.claimantIds, memberId],
        };
      }),
    );
  };

  const itemsSum = rows.reduce((sum, r) => sum + parseDigits(r.priceText), 0);
  const taxVal = parseDigits(taxText);
  const discountVal = parseDigits(discountText);
  const grandTotal = Math.max(0, itemsSum + taxVal - discountVal);

  const handleSaveScan = () => {
    for (const r of rows) {
      const hasName = r.name.trim().length > 0;
      const price = parseDigits(r.priceText);
      if (hasName && price <= 0) {
        setScanError('Lengkapi harga pada setiap item yang sudah diberi nama.');
        focusScanError(`scan-price-${r.id}`, itemPriceRefs.current[r.id]);
        return;
      }
      if (!hasName && price > 0) {
        setScanError('Tulis nama item untuk nominal harga yang sudah diisi.');
        focusScanError(`scan-name-${r.id}`, itemNameRefs.current[r.id]);
        return;
      }
    }

    const cleaned: ExpenseLineItem[] = rows
      .map((r) => ({
        id: r.id,
        name: r.name.trim(),
        qty: 1,
        price: parseDigits(r.priceText),
        claimantIds: r.claimantIds,
      }))
      .filter((r) => r.name && r.price > 0);

    if (cleaned.length === 0) {
      setScanError('Minimal harus ada 1 item yang valid sebelum disimpan.');
      const first = rows[0];
      focusScanError(
        first ? `scan-name-${first.id}` : 'scan-empty',
        first ? itemNameRefs.current[first.id] : scanErrorRef.current,
      );
      return;
    }

    const unclaimed = cleaned.find((r) => r.claimantIds.length === 0);
    if (unclaimed) {
      setScanError(`Pilih minimal 1 pemesan untuk "${unclaimed.name}".`);
      focusErrorOnClaim(unclaimed.id);
      return;
    }

    if (grandTotal <= 0) {
      setScanError('Total struk harus lebih dari Rp0 setelah dikurangi diskon.');
      focusScanError('scan-discount', discountRef.current);
      return;
    }

    onAddExpense({
      title: merchantName.trim() || 'Hasil scan struk',
      category: 'Scan struk',
      dateLabel: 'Baru discan',
      payerId: payerId || group.members[0].id,
      mode: 'item',
      amount: grandTotal,
      taxAndService: taxVal,
      discount: discountVal,
      participantIds: group.members.map((m) => m.id),
      items: cleaned,
    });
    navigate(`/g/${group.token}`);
  };

  const focusErrorOnClaim = (rowId: string) => {
    focusScanError(`scan-claim-${rowId}`, scanErrorRef.current);
  };

  return (
    <AppShell
      title="Scan foto struk"
      subtitle="Unggah foto struk dari HP, cek hasil bacaannya, lalu koreksi kalau ada angka yang meleset."
      groupToken={group.token}
      groupName={group.name}
      previewState={previewState}
      onChangePreviewState={setPreviewState}
      thumbAction={
        previewState === 'normal' ? (
          step === 'review' ? (
            <div className="thumb-summary-action">
              <div className="thumb-total">
                <span>Total struk</span>
                <strong className="num">{formatRupiah(grandTotal)}</strong>
              </div>
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleSaveScan}
              >
                Masukkan ke grup
              </button>
            </div>
          ) : step === 'upload' ? (
            <button
              type="button"
              className="btn btn--primary thumb-primary"
              onClick={() => startPresetScan(0)}
            >
              Coba scan contoh struk
            </button>
          ) : null
        ) : (
          <button
            type="button"
            className="btn btn--primary thumb-primary"
            onClick={() => setPreviewState('normal')}
          >
            Kembali ke pemindai
          </button>
        )
      }
    >
      {previewState === 'loading' || step === 'scanning' ? (
        <LoadingLedgerView
          label={
            fileName
              ? `Lagi membaca daftar item dari "${fileName}"...`
              : 'Lagi membaca baris item dan pajak dari foto struk...'
          }
        />
      ) : previewState === 'error' ? (
        <ErrorStateView
          title="Foto struk kurang terbaca"
          description="Cahaya terlalu gelap atau tulisan struk terpotong. Ambil ulang foto yang lebih jelas atau catat manual."
          action={
            <>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setStep('upload');
                  setPreviewState('normal');
                }}
              >
                Unggah foto lain
              </button>
              <Link to={`/g/${group.token}/tambah`} className="btn btn--quiet">
                Input manual
              </Link>
            </>
          }
        />
      ) : previewState === 'empty' ? (
        <EmptyStateView
          title="Belum ada foto struk dipilih"
          description="Pilih foto struk dari galeri HP kamu atau pakai contoh struk yang tersedia untuk melihat hasilnya."
          action={
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                setPreviewState('normal');
                setStep('upload');
              }}
            >
              Pilih foto struk
            </button>
          }
        />
      ) : step === 'upload' ? (
        <div className="app-panel scan-upload-panel">
          <label htmlFor="receipt-file" className="upload-dropzone">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 16V18.5C4 19.6 4.9 20.5 6 20.5H18C19.1 20.5 20 19.6 20 18.5V16"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
              <path
                d="M12 4V15M12 4L7.5 8.5M12 4L16.5 8.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="upload-title">Ambil foto atau pilih gambar struk</span>
            <span className="upload-hint">
              Format JPG, PNG, atau foto langsung dari kamera HP.
            </span>
            <input
              ref={fileInputRef}
              id="receipt-file"
              type="file"
              accept="image/*"
              capture="environment"
              className="visually-hidden"
              onChange={handleFileChange}
            />
          </label>

          <div className="preset-list">
            <span className="field-label">Atau uji coba pakai contoh struk:</span>
            <div className="preset-buttons">
              {SCAN_PRESETS.map((preset, idx) => (
                <button
                  key={preset.id}
                  type="button"
                  className="btn btn--quiet"
                  onClick={() => startPresetScan(idx)}
                >
                  {preset.merchant}
                </button>
              ))}
            </div>
          </div>

          {scanError ? (
            <p
              ref={scanErrorRef}
              id="scan-form-error"
              tabIndex={-1}
              className="form-error"
              role="alert"
            >
              {scanError}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="app-panel scan-review-panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Koreksi hasil pembacaan</h2>
              <p className="field-hint">
                Sumber: {fileName}. Ubah nama, harga, atau pilih pemilik tiap item.
              </p>
            </div>
            <button
              type="button"
              className="inline-link-btn"
              onClick={() => setStep('upload')}
            >
              Ganti foto
            </button>
          </div>

          {photoPreviewUrl ? (
            <div className="scan-photo-wrap">
              <div className="panel-head">
                <span className="field-label">Foto struk asli</span>
                <button
                  type="button"
                  className="inline-link-btn"
                  onClick={() => setShowPhoto((prev) => !prev)}
                >
                  {showPhoto ? 'Sembunyikan foto' : 'Lihat foto'}
                </button>
              </div>
              {showPhoto ? (
                <figure className="scan-photo-frame">
                  <img
                    src={photoPreviewUrl}
                    alt={`Foto struk yang diunggah: ${fileName}`}
                  />
                </figure>
              ) : null}
            </div>
          ) : null}

          <div className="field-group">
            <label htmlFor="scan-merchant" className="field-label">
              Nama tempat / struk
            </label>
            <input
              id="scan-merchant"
              type="text"
              className="field-input"
              placeholder="Misal: Kedai Kopi Pelabuhan"
              value={merchantName}
              onChange={(e) => setMerchantName(e.target.value)}
            />
          </div>

          <div className="field-group">
            <span className="field-label">Yang nalangin struk ini</span>
            <div className="chip-grid">
              {group.members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={payerId === m.id}
                  className={payerId === m.id ? 'select-chip is-active' : 'select-chip'}
                  onClick={() => setPayerId(m.id)}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </div>

          <div className="panel-head">
            <span className="field-label">Daftar item hasil scan ({rows.length})</span>
            <button
              type="button"
              className="inline-link-btn"
              onClick={addScanRow}
            >
              + Tambah baris item
            </button>
          </div>

          <div className="draft-items">
            {rows.map((row, idx) => (
              <div key={row.id} className="draft-item-row">
                <div className="draft-item-inputs">
                  <input
                    ref={(el) => {
                      itemNameRefs.current[row.id] = el;
                    }}
                    type="text"
                    aria-label={`Item hasil scan ${idx + 1}`}
                    placeholder="Nama item"
                    className="field-input"
                    value={row.name}
                    aria-invalid={invalidKey === `scan-name-${row.id}`}
                    aria-describedby={
                      invalidKey === `scan-name-${row.id}`
                        ? 'scan-form-error'
                        : undefined
                    }
                    onChange={(e) => {
                      setRows((prev) =>
                        prev.map((r) =>
                          r.id === row.id ? { ...r, name: e.target.value } : r,
                        ),
                      );
                      if (invalidKey === `scan-name-${row.id}`) clearError();
                    }}
                  />
                  <input
                    ref={(el) => {
                      itemPriceRefs.current[row.id] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    aria-label={`Harga hasil scan ${idx + 1}`}
                    placeholder="Harga"
                    className="field-input field-input--price num"
                    value={row.priceText}
                    aria-invalid={invalidKey === `scan-price-${row.id}`}
                    aria-describedby={
                      invalidKey === `scan-price-${row.id}`
                        ? 'scan-form-error'
                        : undefined
                    }
                    onChange={(e) => {
                      const formatted = formatNumericInput(e.target.value);
                      setRows((prev) =>
                        prev.map((r) =>
                          r.id === row.id ? { ...r, priceText: formatted } : r,
                        ),
                      );
                      if (invalidKey === `scan-price-${row.id}`) clearError();
                    }}
                  />
                  {rows.length > 1 ? (
                    <button
                      type="button"
                      className="chip-remove chip-remove--box"
                      aria-label={`Hapus item hasil scan ${idx + 1}`}
                      onClick={() => removeScanRow(row.id)}
                    >
                      ×
                    </button>
                  ) : null}
                </div>
                <div className="chip-grid">
                  {group.members.map((m) => {
                    const active = row.claimantIds.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={active}
                        className={
                          active ? 'select-chip select-chip--sm is-active' : 'select-chip select-chip--sm'
                        }
                        onClick={() => toggleClaimant(row.id, m.id)}
                      >
                        {m.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="extra-charges-grid">
            <label className="field-group">
              <span className="field-label">Pajak & service (Rp)</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                className="field-input num"
                value={taxText}
                onChange={(e) => setTaxText(formatNumericInput(e.target.value))}
              />
            </label>
            <label className="field-group">
              <span className="field-label">Diskon / promo (Rp)</span>
              <input
                ref={discountRef}
                type="text"
                inputMode="numeric"
                placeholder="0"
                className="field-input num"
                value={discountText}
                aria-invalid={invalidKey === 'scan-discount'}
                aria-describedby={
                  invalidKey === 'scan-discount' ? 'scan-form-error' : undefined
                }
                onChange={(e) => {
                  setDiscountText(formatNumericInput(e.target.value));
                  if (invalidKey === 'scan-discount') clearError();
                }}
              />
            </label>
          </div>

          {scanError ? (
            <p
              ref={scanErrorRef}
              id="scan-form-error"
              tabIndex={-1}
              className="form-error"
              role="alert"
            >
              {scanError}
            </p>
          ) : null}
        </div>
      )}
    </AppShell>
  );
}
