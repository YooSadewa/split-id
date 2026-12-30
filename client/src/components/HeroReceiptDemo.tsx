import { useMemo, useState } from 'react';
import {
  DEMO_PAYER_ID,
  DEMO_PEOPLE,
  DEMO_RECEIPT_ITEMS,
  DEMO_RECEIPT_META,
  formatRupiah,
  type PersonId,
} from '../data/landingDemo';
import { AnimatedRupiah } from './AnimatedRupiah';

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 8.2L6.5 11.2L12.5 4.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HeroReceiptDemo() {
  const [activePerson, setActivePerson] = useState<PersonId>('dina');
  const [claims, setClaims] = useState<Record<string, PersonId[]>>(() => {
    const init: Record<string, PersonId[]> = {};
    for (const item of DEMO_RECEIPT_ITEMS) {
      init[item.id] = [...item.defaultClaimants];
    }
    return init;
  });

  const toggleItemForPerson = (itemId: string) => {
    setClaims((prev) => {
      const current = prev[itemId] ?? [];
      const exists = current.includes(activePerson);
      const next = exists
        ? current.filter((p) => p !== activePerson)
        : [...current, activePerson];
      return { ...prev, [itemId]: next };
    });
  };

  const resetDemo = () => {
    const init: Record<string, PersonId[]> = {};
    for (const item of DEMO_RECEIPT_ITEMS) {
      init[item.id] = [...item.defaultClaimants];
    }
    setClaims(init);
  };

  const calculation = useMemo(() => {
    const subtotals: Record<PersonId, number> = {
      raka: 0,
      dina: 0,
      tama: 0,
      nadia: 0,
    };
    let claimedItemSum = 0;
    let receiptSubtotal = 0;

    for (const item of DEMO_RECEIPT_ITEMS) {
      receiptSubtotal += item.price;
      const itemClaimants = claims[item.id] ?? [];
      if (itemClaimants.length > 0) {
        claimedItemSum += item.price;
        const share = item.price / itemClaimants.length;
        for (const p of itemClaimants) {
          subtotals[p] += share;
        }
      }
    }

    const multiplier = 1 + DEMO_RECEIPT_META.taxRate + DEMO_RECEIPT_META.serviceRate;
    const totals: Record<PersonId, number> = {
      raka: Math.round(subtotals.raka * multiplier),
      dina: Math.round(subtotals.dina * multiplier),
      tama: Math.round(subtotals.tama * multiplier),
      nadia: Math.round(subtotals.nadia * multiplier),
    };

    const taxAndService = Math.round(
      receiptSubtotal * (DEMO_RECEIPT_META.taxRate + DEMO_RECEIPT_META.serviceRate),
    );
    const grandTotal = receiptSubtotal + taxAndService;
    const unassignedTotal = Math.round((receiptSubtotal - claimedItemSum) * multiplier);

    return {
      totals,
      receiptSubtotal,
      taxAndService,
      grandTotal,
      unassignedTotal,
    };
  }, [claims]);

  return (
    <div
      className="receipt-slot"
      data-slot="hero-demo"
      data-kind="product"
      data-alt="Contoh struk interaktif splitId untuk memilih item dan menghitung pembagian per orang"
    >
      <div className="receipt-sheet" aria-label="Demo struk interaktif splitId">
        <div className="receipt-head">
          <div className="receipt-merchant">
            <span className="receipt-title">{DEMO_RECEIPT_META.merchant}</span>
            <span className="receipt-code num">{DEMO_RECEIPT_META.code}</span>
          </div>
          <p className="receipt-note">
            Pilih nama, lalu centang itemnya.
          </p>

          <div className="person-switch" role="group" aria-label="Pilih nama peserta">
            {DEMO_PEOPLE.map((person) => {
              const selected = person.id === activePerson;
              return (
                <button
                  key={person.id}
                  type="button"
                  className={selected ? 'person-pill is-active' : 'person-pill'}
                  aria-pressed={selected}
                  onClick={() => setActivePerson(person.id)}
                >
                  <span>{person.name}</span>
                  <AnimatedRupiah
                    value={calculation.totals[person.id]}
                    className="person-pill__sum num"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <hr className="receipt-tear" />

        <ul className="receipt-items" aria-label="Daftar item struk">
          {DEMO_RECEIPT_ITEMS.map((item) => {
            const claimants = claims[item.id] ?? [];
            const isChecked = claimants.includes(activePerson);
            const splitCount = claimants.length;
            const claimantNames = DEMO_PEOPLE.filter((p) =>
              claimants.includes(p.id),
            ).map((p) => p.name);

            return (
              <li key={item.id} className="receipt-item">
                <button
                  type="button"
                  className={isChecked ? 'item-row is-checked' : 'item-row'}
                  aria-pressed={isChecked}
                  onClick={() => toggleItemForPerson(item.id)}
                >
                  <span className={isChecked ? 'item-check is-checked' : 'item-check'}>
                    {isChecked ? <CheckIcon /> : null}
                  </span>
                  <span className="item-main">
                    <span className="item-name-line">
                      <span className="item-qty num">{item.qty}</span>
                      <span className="item-name">{item.name}</span>
                    </span>
                    <span className="item-who">
                      {splitCount === 0
                        ? 'Belum dipilih'
                        : claimantNames.join(', ')}
                    </span>
                  </span>
                  <span className="item-price num">{formatRupiah(item.price)}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <hr className="receipt-tear" />

        <div className="receipt-summary">
          <div className="summary-line">
            <span>PB1 10% + Service 5%</span>
            <span className="num">{formatRupiah(calculation.taxAndService)}</span>
          </div>
          <div className="summary-line summary-line--total">
            <span>Total struk (Raka nalangin)</span>
            <span className="num">{formatRupiah(calculation.grandTotal)}</span>
          </div>
        </div>

        <hr className="receipt-tear" />

        <div className="receipt-settlement">
          <p className="visually-hidden" aria-live="polite">
            Total {DEMO_PEOPLE.find((p) => p.id === activePerson)?.name ?? 'peserta'}:{' '}
            {formatRupiah(calculation.totals[activePerson])}
          </p>
          <div className="settlement-header">
            <span className="settlement-label">Siapa bayar ke siapa</span>
            <button type="button" className="receipt-reset" onClick={resetDemo}>
              Reset contoh
            </button>
          </div>
          <div className="settlement-transfers">
            {DEMO_PEOPLE.filter((p) => p.id !== DEMO_PAYER_ID).map((person) => (
              <div key={person.id} className="transfer-row">
                <span>{person.name} ke Raka</span>
                <AnimatedRupiah
                  value={calculation.totals[person.id]}
                  className="num"
                />
              </div>
            ))}
            {calculation.unassignedTotal > 0 ? (
              <div className="transfer-row transfer-row--warn">
                <span>Belum dipilih</span>
                <AnimatedRupiah
                  value={calculation.unassignedTotal}
                  className="num"
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
