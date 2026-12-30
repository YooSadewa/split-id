export type PersonId = 'raka' | 'dina' | 'tama' | 'nadia';

export interface DemoPerson {
  id: PersonId;
  name: string;
}

export interface DemoReceiptItem {
  id: string;
  qty: string;
  name: string;
  price: number;
  defaultClaimants: PersonId[];
}

export const DEMO_PEOPLE: DemoPerson[] = [
  { id: 'raka', name: 'Raka' },
  { id: 'dina', name: 'Dina' },
  { id: 'tama', name: 'Tama' },
  { id: 'nadia', name: 'Nadia' },
];

export const DEMO_PAYER_ID: PersonId = 'raka';

export const DEMO_RECEIPT_META = {
  merchant: 'Kopi & Bakmi Senja',
  code: 'STR-042',
  taxRate: 0.1,
  serviceRate: 0.05,
};

export const DEMO_RECEIPT_ITEMS: DemoReceiptItem[] = [
  {
    id: 'bakmi',
    qty: '2x',
    name: 'Bakmi Ayam Jamur',
    price: 76000,
    defaultClaimants: ['raka', 'dina'],
  },
  {
    id: 'kopi',
    qty: '3x',
    name: 'Es Kopi Susu Aren',
    price: 84000,
    defaultClaimants: ['raka', 'tama', 'nadia'],
  },
  {
    id: 'tahu',
    qty: '1x',
    name: 'Tahu Cabe Garam',
    price: 32000,
    defaultClaimants: ['dina', 'tama'],
  },
  {
    id: 'matcha',
    qty: '1x',
    name: 'Matcha Latte',
    price: 38000,
    defaultClaimants: ['nadia'],
  },
];

export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount);
  return 'Rp' + rounded.toLocaleString('id-ID');
}
