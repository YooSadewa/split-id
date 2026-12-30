import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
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
  type Expense,
  type ExpenseLineItem,
  type GroupSession,
  type SplitMode,
} from '../mocks/data';
import { formatNumericInput, parseDigits } from '../utils/rupiahInput';
import { NotFoundPage } from './NotFoundPage';

interface DraftItemRow {
  id: string;
  name: string;
  priceText: string;
  claimantIds: string[];
}

export function AddExpensePage() {
  const { token } = useParams<{ token: string }>();
  const [searchParams] = useSearchParams();
  const { getGroup, addExpense, updateExpense } = useSplitSession();
  const group = getGroup(token);

  const editId = searchParams.get('edit');
  const editingExpense =
    group && editId
      ? group.expenses.find((item) => item.id === editId)
      : undefined;

  useDocumentTitle(
    group
      ? `${editingExpense ? 'Ubah' : 'Tambah'} pengeluaran - ${group.name} | splitId`
      : 'Link tidak ditemukan | splitId',
  );

  if (!group) {
    return <NotFoundPage missingToken={token} />;
  }

  return (
    <AddExpenseForm
      key={`${group.token}:${editingExpense?.id ?? 'new'}`}
      group={group}
      editingExpense={editingExpense}
      onSaveExpense={(expense) => {
        if (editingExpense) {
          updateExpense(group.token, editingExpense.id, expense);
        } else {
          addExpense(group.token, expense);
        }
      }}
    />
  );
}

function AddExpenseForm({
  group,
  editingExpense,
  onSaveExpense,
}: {
  group: GroupSession;
  editingExpense?: Expense;
  onSaveExpense: (expense: Omit<Expense, 'id'>) => void;
}) {
  const navigate = useNavigate();
  const [previewState, setPreviewState] = usePreviewStateMode();
  const memberIds = group.members.map((m) => m.id);

  const [mode, setMode] = useState<SplitMode>(editingExpense?.mode ?? 'rata');
  const [title, setTitle] = useState(editingExpense?.title ?? '');
  const [payerId, setPayerId] = useState(
    editingExpense?.payerId ?? group.members[0]?.id ?? '',
  );
  const [totalText, setTotalText] = useState(
    editingExpense ? formatNumericInput(String(editingExpense.amount)) : '',
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(
    editingExpense?.participantIds.length ? editingExpense.participantIds : memberIds,
  );
  const [nominalMap, setNominalMap] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const id of memberIds) {
      map[id] =
        editingExpense?.customShares?.[id] !== undefined
          ? formatNumericInput(String(editingExpense.customShares[id]))
          : '';
    }
    return map;
  });
  const [itemRows, setItemRows] = useState<DraftItemRow[]>(() => {
    if (editingExpense?.items && editingExpense.items.length > 0) {
      return editingExpense.items.map((it) => ({
        id: it.id,
        name: it.name,
        priceText: formatNumericInput(String(it.price)),
        claimantIds: it.claimantIds,
      }));
    }
    return [{ id: 'r1', name: '', priceText: '', claimantIds: [] }];
  });
  const [extraTaxText, setExtraTaxText] = useState(
    editingExpense?.taxAndService
      ? formatNumericInput(String(editingExpense.taxAndService))
      : '',
  );
  const [discountText, setDiscountText] = useState(
    editingExpense?.discount
      ? formatNumericInput(String(editingExpense.discount))
      : '',
  );
  const [formError, setFormError] = useState('');
  const [invalidKey, setInvalidKey] = useState<string | null>(null);

  const titleRef = useRef<HTMLInputElement>(null);
  const totalRef = useRef<HTMLInputElement>(null);
  const rataFirstChipRef = useRef<HTMLButtonElement>(null);
  const nominalFirstRef = useRef<HTMLInputElement>(null);
  const discountRef = useRef<HTMLInputElement>(null);
  const itemNameRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const itemPriceRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const errorBannerRef = useRef<HTMLParagraphElement>(null);

  const parsedTotal = parseDigits(totalText);
  const nominalSum = group.members.reduce(
    (sum, m) => sum + parseDigits(nominalMap[m.id] ?? ''),
    0,
  );
  const itemsSubtotal = itemRows.reduce(
    (sum, row) => sum + parseDigits(row.priceText),
    0,
  );
  const extraTax = parseDigits(extraTaxText);
  const discount = parseDigits(discountText);
  const itemGrandTotal = Math.max(0, itemsSubtotal + extraTax - discount);

  const effectiveTotal =
    mode === 'rata' ? parsedTotal : mode === 'nominal' ? nominalSum : itemGrandTotal;

  const focusErrorTarget = (key: string, el: HTMLElement | null | undefined) => {
    setInvalidKey(key);
    window.requestAnimationFrame(() => {
      if (el) {
        el.focus();
      } else {
        errorBannerRef.current?.focus();
      }
    });
  };

  const clearError = () => {
    if (formError) setFormError('');
    if (invalidKey) setInvalidKey(null);
  };

  const toggleRataParticipant = (id: string) => {
    clearError();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleItemClaimant = (rowId: string, memberId: string) => {
    clearError();
    setItemRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        const exists = row.claimantIds.includes(memberId);
        return {
          ...row,
          claimantIds: exists
            ? row.claimantIds.filter((c) => c !== memberId)
            : [...row.claimantIds, memberId],
        };
      }),
    );
  };

  const addNewItemRow = () => {
    setItemRows((prev) => [
      ...prev,
      {
        id: `r-${Date.now()}`,
        name: '',
        priceText: '',
        claimantIds: [],
      },
    ]);
  };

  const removeItemRow = (rowId: string) => {
    clearError();
    setItemRows((prev) => prev.filter((r) => r.id !== rowId));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Tulis dulu keterangan pengeluarannya, misalnya "Makan siang".');
      focusErrorTarget('title', titleRef.current);
      return;
    }

    if (mode === 'rata') {
      if (parsedTotal <= 0) {
        setFormError('Masukkan nominal pengeluaran lebih dari Rp0.');
        focusErrorTarget('total', totalRef.current);
        return;
      }
      if (selectedIds.length === 0) {
        setFormError('Pilih minimal 1 anggota yang ikut menanggung biaya ini.');
        focusErrorTarget('rata-members', rataFirstChipRef.current);
        return;
      }
      onSaveExpense({
        title: title.trim(),
        category: editingExpense?.category ?? 'Manual',
        dateLabel: editingExpense?.dateLabel ?? 'Baru saja',
        payerId: payerId || group.members[0].id,
        mode: 'rata',
        amount: parsedTotal,
        participantIds: selectedIds,
      });
      navigate(`/g/${group.token}`);
      return;
    }

    if (mode === 'nominal') {
      if (nominalSum <= 0) {
        setFormError('Isi minimal satu nominal untuk anggota.');
        focusErrorTarget('nominal-first', nominalFirstRef.current);
        return;
      }
      const customShares: Record<string, number> = {};
      for (const m of group.members) {
        customShares[m.id] = parseDigits(nominalMap[m.id] ?? '');
      }
      onSaveExpense({
        title: title.trim(),
        category: editingExpense?.category ?? 'Manual',
        dateLabel: editingExpense?.dateLabel ?? 'Baru saja',
        payerId: payerId || group.members[0].id,
        mode: 'nominal',
        amount: nominalSum,
        participantIds: group.members.map((m) => m.id),
        customShares,
      });
      navigate(`/g/${group.token}`);
      return;
    }

    for (const row of itemRows) {
      const hasName = row.name.trim().length > 0;
      const price = parseDigits(row.priceText);
      if (hasName && price <= 0) {
        setFormError('Lengkapi harga pada setiap item yang sudah diberi nama.');
        focusErrorTarget(`item-price-${row.id}`, itemPriceRefs.current[row.id]);
        return;
      }
      if (!hasName && price > 0) {
        setFormError('Tulis nama item untuk nominal harga yang sudah diisi.');
        focusErrorTarget(`item-name-${row.id}`, itemNameRefs.current[row.id]);
        return;
      }
    }

    const validItems: ExpenseLineItem[] = itemRows
      .map((row) => ({
        id: row.id,
        name: row.name.trim(),
        qty: 1,
        price: parseDigits(row.priceText),
        claimantIds: row.claimantIds,
      }))
      .filter((it) => it.name && it.price > 0);

    if (validItems.length === 0) {
      setFormError('Tambahkan minimal 1 item lengkap dengan nama dan harga.');
      const firstRow = itemRows[0];
      focusErrorTarget(
        firstRow ? `item-name-${firstRow.id}` : 'items-empty',
        firstRow ? itemNameRefs.current[firstRow.id] : errorBannerRef.current,
      );
      return;
    }

    const unclaimedItem = validItems.find((it) => it.claimantIds.length === 0);
    if (unclaimedItem) {
      setFormError(`Pilih minimal 1 pemesan untuk "${unclaimedItem.name}".`);
      focusErrorTarget(`item-claim-${unclaimedItem.id}`, errorBannerRef.current);
      return;
    }

    if (itemGrandTotal <= 0) {
      setFormError('Total pengeluaran harus lebih dari Rp0 setelah dikurangi diskon.');
      focusErrorTarget('discount', discountRef.current);
      return;
    }

    onSaveExpense({
      title: title.trim(),
      category: editingExpense?.category ?? 'Struk manual',
      dateLabel: editingExpense?.dateLabel ?? 'Baru saja',
      payerId: payerId || group.members[0].id,
      mode: 'item',
      amount: itemGrandTotal,
      taxAndService: extraTax,
      discount,
      participantIds: group.members.map((m) => m.id),
      items: validItems,
    });
    navigate(`/g/${group.token}`);
  };

  return (
    <AppShell
      title={editingExpense ? 'Ubah pengeluaran' : 'Tambah pengeluaran'}
      subtitle={
        editingExpense
          ? `Perbarui rincian "${editingExpense.title}" di ${group.name}.`
          : `Catat pengeluaran untuk ${group.name}. Pilih bagi rata, nominal sendiri, atau per item.`
      }
      groupToken={group.token}
      groupName={group.name}
      previewState={previewState}
      onChangePreviewState={setPreviewState}
      thumbAction={
        previewState === 'normal' ? (
          <div className="thumb-summary-action">
            <div className="thumb-total">
              <span>Total dicatat</span>
              <strong className="num">{formatRupiah(effectiveTotal)}</strong>
            </div>
            <button type="submit" form="add-expense-form" className="btn btn--primary">
              {editingExpense ? 'Simpan perubahan' : 'Simpan pengeluaran'}
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn--primary thumb-primary"
            onClick={() => setPreviewState('normal')}
          >
            Kembali ke input manual
          </button>
        )
      }
    >
      {previewState === 'loading' ? (
        <LoadingLedgerView label="Lagi menyiapkan formulir catatan pengeluaran..." />
      ) : previewState === 'error' ? (
        <ErrorStateView
          title="Pengeluaran gagal disimpan"
          description="Catatannya belum masuk ke grup karena koneksi terganggu. Data input kamu masih aman."
          action={
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setPreviewState('normal')}
            >
              Coba simpan lagi
            </button>
          }
        />
      ) : previewState === 'empty' ? (
        <EmptyStateView
          title="Belum ada baris pengeluaran yang ditulis"
          description="Kamu bisa catat manual dari sini atau langsung foto struk supaya itemnya terisi otomatis."
          action={
            <>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setPreviewState('normal')}
              >
                Tulis pengeluaran
              </button>
              <Link to={`/g/${group.token}/scan`} className="btn btn--quiet">
                Scan foto struk
              </Link>
            </>
          }
        />
      ) : (
        <form
          id="add-expense-form"
          className="app-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="mode-tabs" role="tablist" aria-label="Cara membagi biaya">
            {(
              [
                ['rata', 'Bagi rata'],
                ['nominal', 'Nominal'],
                ['item', 'Per item'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={mode === key}
                className={mode === key ? 'mode-tab is-active' : 'mode-tab'}
                onClick={() => {
                  setMode(key);
                  setFormError('');
                  setInvalidKey(null);
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="app-panel">
            <div className="field-group">
              <label htmlFor="exp-title" className="field-label">
                Untuk keperluan apa?
              </label>
              <input
                ref={titleRef}
                id="exp-title"
                type="text"
                className="field-input"
                placeholder="Misal: Makan siang, Tol, atau Kopi"
                value={title}
                aria-invalid={invalidKey === 'title'}
                aria-describedby={invalidKey === 'title' ? 'add-expense-error' : undefined}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (invalidKey === 'title') clearError();
                }}
                required
              />
            </div>

            <div className="field-group">
              <span className="field-label">Siapa yang nalangin?</span>
              <div className="chip-grid" role="radiogroup" aria-label="Pembayar">
                {group.members.map((m) => {
                  const selected = payerId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={selected ? 'select-chip is-active' : 'select-chip'}
                      onClick={() => setPayerId(m.id)}
                    >
                      {m.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {mode === 'rata' ? (
              <>
                <div className="field-group">
                  <label htmlFor="exp-total" className="field-label">
                    Total biaya (Rp)
                  </label>
                  <input
                    ref={totalRef}
                    id="exp-total"
                    type="text"
                    inputMode="numeric"
                    placeholder="Misal: 150.000"
                    className="field-input num"
                    value={totalText}
                    aria-invalid={invalidKey === 'total'}
                    aria-describedby={invalidKey === 'total' ? 'add-expense-error' : undefined}
                    onChange={(e) => {
                      setTotalText(formatNumericInput(e.target.value));
                      if (invalidKey === 'total') clearError();
                    }}
                  />
                </div>

                <div className="field-group">
                  <span className="field-label">
                    Dibagi ke siapa saja? ({selectedIds.length} orang)
                  </span>
                  <div className="chip-grid">
                    {group.members.map((m, idx) => {
                      const active = selectedIds.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          ref={idx === 0 ? rataFirstChipRef : undefined}
                          type="button"
                          aria-pressed={active}
                          className={active ? 'select-chip is-active' : 'select-chip'}
                          onClick={() => toggleRataParticipant(m.id)}
                        >
                          {m.name}
                        </button>
                      );
                    })}
                  </div>
                  {selectedIds.length > 0 && parsedTotal > 0 ? (
                    <p className="field-hint num">
                      Per orang sekitar {formatRupiah(Math.round(parsedTotal / selectedIds.length))}
                    </p>
                  ) : null}
                </div>
              </>
            ) : null}

            {mode === 'nominal' ? (
              <div className="field-group">
                <div className="panel-head">
                  <span className="field-label">Nominal masing-masing (Rp)</span>
                  <span className="field-hint num">Total {formatRupiah(nominalSum)}</span>
                </div>
                <div className="nominal-list">
                  {group.members.map((m, idx) => (
                    <label key={m.id} className="nominal-row">
                      <span>{m.name}</span>
                      <input
                        ref={idx === 0 ? nominalFirstRef : undefined}
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        className="field-input field-input--compact num"
                        value={nominalMap[m.id] ?? ''}
                        aria-invalid={idx === 0 && invalidKey === 'nominal-first'}
                        aria-describedby={
                          idx === 0 && invalidKey === 'nominal-first'
                            ? 'add-expense-error'
                            : undefined
                        }
                        onChange={(e) => {
                          const formatted = formatNumericInput(e.target.value);
                          setNominalMap((prev) => ({ ...prev, [m.id]: formatted }));
                          if (invalidKey === 'nominal-first') clearError();
                        }}
                      />
                    </label>
                  ))}
                </div>
              </div>
            ) : null}

            {mode === 'item' ? (
              <div className="field-group">
                <div className="panel-head">
                  <span className="field-label">Daftar item & siapa yang pesan</span>
                  <button
                    type="button"
                    className="inline-link-btn"
                    onClick={addNewItemRow}
                  >
                    + Tambah baris item
                  </button>
                </div>

                <div className="draft-items">
                  {itemRows.map((row, idx) => (
                    <div key={row.id} className="draft-item-row">
                      <div className="draft-item-inputs">
                        <input
                          ref={(el) => {
                            itemNameRefs.current[row.id] = el;
                          }}
                          type="text"
                          aria-label={`Nama item ${idx + 1}`}
                          placeholder="Nama menu atau barang"
                          className="field-input"
                          value={row.name}
                          aria-invalid={invalidKey === `item-name-${row.id}`}
                          aria-describedby={
                            invalidKey === `item-name-${row.id}`
                              ? 'add-expense-error'
                              : undefined
                          }
                          onChange={(e) => {
                            setItemRows((prev) =>
                              prev.map((r) =>
                                r.id === row.id ? { ...r, name: e.target.value } : r,
                              ),
                            );
                            if (invalidKey === `item-name-${row.id}`) clearError();
                          }}
                        />
                        <input
                          ref={(el) => {
                            itemPriceRefs.current[row.id] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          aria-label={`Harga item ${idx + 1}`}
                          placeholder="Harga"
                          className="field-input field-input--price num"
                          value={row.priceText}
                          aria-invalid={invalidKey === `item-price-${row.id}`}
                          aria-describedby={
                            invalidKey === `item-price-${row.id}`
                              ? 'add-expense-error'
                              : undefined
                          }
                          onChange={(e) => {
                            const formatted = formatNumericInput(e.target.value);
                            setItemRows((prev) =>
                              prev.map((r) =>
                                r.id === row.id ? { ...r, priceText: formatted } : r,
                              ),
                            );
                            if (invalidKey === `item-price-${row.id}`) clearError();
                          }}
                        />
                        {itemRows.length > 1 ? (
                          <button
                            type="button"
                            className="chip-remove chip-remove--box"
                            aria-label={`Hapus item ${idx + 1}`}
                            onClick={() => removeItemRow(row.id)}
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
                              onClick={() => toggleItemClaimant(row.id, m.id)}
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
                    <span className="field-label">Pajak / service / ongkir (Rp)</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      className="field-input num"
                      value={extraTaxText}
                      onChange={(e) => setExtraTaxText(formatNumericInput(e.target.value))}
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
                      aria-invalid={invalidKey === 'discount'}
                      aria-describedby={invalidKey === 'discount' ? 'add-expense-error' : undefined}
                      onChange={(e) => {
                        setDiscountText(formatNumericInput(e.target.value));
                        if (invalidKey === 'discount') clearError();
                      }}
                    />
                  </label>
                </div>
              </div>
            ) : null}

            {formError ? (
              <p
                ref={errorBannerRef}
                id="add-expense-error"
                tabIndex={-1}
                className="form-error"
                role="alert"
              >
                {formError}
              </p>
            ) : null}
          </div>
        </form>
      )}
    </AppShell>
  );
}
