import { useRef, useState } from 'react';
import { formatRupiah } from '../data/landingDemo';

type SituationKey = 'nongkrong' | 'trip' | 'kontrakan';

interface SituationRow {
  label: string;
  detail: string;
  amount: number;
}

interface SituationTransfer {
  fromTo: string;
  amount: number;
}

interface SituationSpec {
  key: SituationKey;
  tabLabel: string;
  title: string;
  note: string;
  rows: SituationRow[];
  transfers: SituationTransfer[];
  paymentHint: string;
}

const SITUATIONS: SituationSpec[] = [
  {
    key: 'nongkrong',
    tabLabel: 'Nongkrong',
    title: 'Makan malam bareng di kafe',
    note: 'Satu struk dibagi per item, termasuk PB1, service, dan potongan promo proporsional.',
    rows: [
      { label: 'Ayam Bakar Madu (2x)', detail: 'Raka, Dina', amount: 90000 },
      { label: 'Es Teh Leci (4x)', detail: 'Semua orang', amount: 88000 },
      { label: 'PB1 + Service + Promo', detail: 'Proporsional', amount: 12000 },
    ],
    transfers: [
      { fromTo: 'Dina bayar ke Raka', amount: 67000 },
      { fromTo: 'Tama bayar ke Raka', amount: 22000 },
      { fromTo: 'Nadia bayar ke Raka', amount: 22000 },
    ],
    paymentHint: 'Tujuan bayar: BCA 8820123456 a.n. Raka atau QRIS.',
  },
  {
    key: 'trip',
    tabLabel: 'Trip bareng',
    title: 'Liburan akhir pekan (multi-payer)',
    note: 'Tiga orang nalangin pengeluaran berbeda, diringkas otomatis jadi tiga transfer.',
    rows: [
      { label: 'Bensin & tol PP', detail: 'Ditalangin Raka', amount: 320000 },
      { label: 'Penginapan 1 malam', detail: 'Ditalangin Dina', amount: 880000 },
      { label: 'Makan siang berempat', detail: 'Ditalangin Tama', amount: 360000 },
    ],
    transfers: [
      { fromTo: 'Nadia bayar ke Dina', amount: 390000 },
      { fromTo: 'Raka bayar ke Dina', amount: 70000 },
      { fromTo: 'Tama bayar ke Dina', amount: 30000 },
    ],
    paymentHint: 'Cukup 3 kali transfer ke Dina, tanpa saling lempar.',
  },
  {
    key: 'kontrakan',
    tabLabel: 'Kontrakan',
    title: 'Tagihan bulanan bareng teman kos',
    note: 'Catat tagihan rutin setiap bulan, lalu kirim satu link ke grup kontrakan.',
    rows: [
      { label: 'Wi-Fi rumah', detail: 'Dibayar Arif', amount: 360000 },
      { label: 'Token listrik', detail: 'Dibayar Bima', amount: 300000 },
      { label: 'Air galon & iuran', detail: 'Dibayar Arif', amount: 120000 },
    ],
    transfers: [
      { fromTo: 'Gilang bayar ke Arif', amount: 220000 },
      { fromTo: 'Gilang bayar ke Bima', amount: 40000 },
    ],
    paymentHint: 'Semua anggota bisa tandai lunas langsung dari HP.',
  },
];

export function SituationSwitcher() {
  const [activeKey, setActiveKey] = useState<SituationKey>('nongkrong');
  const [slideDir, setSlideDir] = useState<'none' | 'next' | 'prev'>('none');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectSituation = (nextKey: SituationKey, forcedDir?: 'next' | 'prev') => {
    if (nextKey === activeKey) return;
    if (forcedDir) {
      setSlideDir(forcedDir);
    } else {
      const prevIdx = SITUATIONS.findIndex((s) => s.key === activeKey);
      const nextIdx = SITUATIONS.findIndex((s) => s.key === nextKey);
      setSlideDir(nextIdx >= prevIdx ? 'next' : 'prev');
    }
    setActiveKey(nextKey);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const isRight = e.key === 'ArrowRight';
    const nextIndex = isRight
      ? (index + 1) % SITUATIONS.length
      : (index - 1 + SITUATIONS.length) % SITUATIONS.length;
    selectSituation(SITUATIONS[nextIndex].key, isRight ? 'next' : 'prev');
    tabRefs.current[nextIndex]?.focus();
  };

  const active = SITUATIONS.find((s) => s.key === activeKey) ?? SITUATIONS[0];
  const panelMotionClass =
    slideDir === 'next'
      ? ' situation-panel--next'
      : slideDir === 'prev'
      ? ' situation-panel--prev'
      : '';

  return (
    <section id="situasi" className="situations" aria-labelledby="situations-heading">
      <div className="container">
        <div className="section-head">
          <h2 id="situations-heading" className="section-title">
            Satu link untuk segala patungan.
          </h2>
          <p className="section-lede">
            Pilih contoh situasi untuk melihat cara rincian item dan transfernya dirangkum.
          </p>
        </div>

        <div className="situation-tabs" role="tablist" aria-label="Contoh situasi patungan">
          {SITUATIONS.map((item, idx) => {
            const isSelected = item.key === activeKey;
            return (
              <button
                key={item.key}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${item.key}`}
                aria-selected={isSelected}
                aria-controls={`panel-${item.key}`}
                tabIndex={isSelected ? 0 : -1}
                className={isSelected ? 'tab-btn is-active' : 'tab-btn'}
                onClick={() => selectSituation(item.key)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
              >
                {item.tabLabel}
              </button>
            );
          })}
        </div>

        <div
          key={active.key}
          id={`panel-${active.key}`}
          role="tabpanel"
          aria-labelledby={`tab-${active.key}`}
          className={`situation-panel${panelMotionClass}`}
        >
          <div className="situation-ledger">
            <h3 className="situation-name">{active.title}</h3>
            <p className="situation-note">{active.note}</p>

            <table className="ledger-table">
              <thead>
                <tr>
                  <th scope="col">Pengeluaran</th>
                  <th scope="col">Keterangan</th>
                  <th scope="col" className="num">
                    Nominal
                  </th>
                </tr>
              </thead>
              <tbody>
                {active.rows.map((row) => (
                  <tr key={row.label}>
                    <td>{row.label}</td>
                    <td>{row.detail}</td>
                    <td className="num">{formatRupiah(row.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="situation-result">
            <h3 className="result-heading">Ringkasan bayar</h3>
            <ul className="result-list">
              {active.transfers.map((tr) => (
                <li key={tr.fromTo} className="result-row">
                  <span>{tr.fromTo}</span>
                  <span className="num">{formatRupiah(tr.amount)}</span>
                </li>
              ))}
            </ul>
            <p className="result-hint">{active.paymentHint}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
