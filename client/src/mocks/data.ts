export type SplitMode = 'rata' | 'nominal' | 'item';

export interface Member {
  id: string;
  name: string;
  bankInfo?: string;
  ewalletInfo?: string;
}

export interface ExpenseLineItem {
  id: string;
  name: string;
  qty: number;
  price: number;
  claimantIds: string[];
}

export interface Expense {
  id: string;
  title: string;
  category: string;
  dateLabel: string;
  payerId: string;
  mode: SplitMode;
  amount: number;
  taxAndService?: number;
  discount?: number;
  participantIds: string[];
  customShares?: Record<string, number>;
  items?: ExpenseLineItem[];
  receiptNote?: string;
}

export interface TransferItem {
  id: string;
  fromId: string;
  toId: string;
  amount: number;
}

export interface MemberBalance {
  memberId: string;
  paid: number;
  owed: number;
  net: number;
}

export interface GroupSession {
  token: string;
  name: string;
  subtitle: string;
  createdAtLabel: string;
  members: Member[];
  expenses: Expense[];
  paidTransferIds: string[];
}

export interface ScanPreset {
  id: string;
  merchant: string;
  dateLabel: string;
  items: Array<{
    id: string;
    name: string;
    qty: number;
    price: number;
  }>;
  taxAndService: number;
  discount: number;
}

export const TRIP_BARELANG_GROUP: GroupSession = {
  token: 'trip-barelang',
  name: 'Trip Barelang',
  subtitle: 'Weekend Batam, Jembatan 1 sampai Pantai Mirota',
  createdAtLabel: 'Sabtu, 28 Des',
  members: [
    {
      id: 'raka',
      name: 'Raka',
      bankInfo: 'BCA 8820 4412 09 a.n. Raka Pratama',
      ewalletInfo: 'GoPay 0812-3456-7890',
    },
    {
      id: 'dina',
      name: 'Dina',
      bankInfo: 'Mandiri 1370 0982 1140 a.n. Dina Kartika',
      ewalletInfo: 'OVO 0813-9876-5432',
    },
    {
      id: 'tama',
      name: 'Tama',
    },
    {
      id: 'nadia',
      name: 'Nadia',
    },
    {
      id: 'bima',
      name: 'Bima',
    },
  ],
  expenses: [
    {
      id: 'exp-1',
      title: 'Sewa mobil & bensin Jembatan 1-6',
      category: 'Transport',
      dateLabel: 'Sabtu, 09:30',
      payerId: 'raka',
      mode: 'rata',
      amount: 450000,
      participantIds: ['raka', 'dina', 'tama', 'nadia', 'bima'],
    },
    {
      id: 'exp-2',
      title: 'Seafood Kelong Barelang',
      category: 'Makan',
      dateLabel: 'Sabtu, 13:15',
      payerId: 'dina',
      mode: 'item',
      amount: 625000,
      participantIds: ['raka', 'dina', 'tama', 'nadia', 'bima'],
      items: [
        {
          id: 'it-1',
          name: 'Kepiting Saus Padang',
          qty: 1,
          price: 240000,
          claimantIds: ['raka', 'dina', 'tama', 'nadia'],
        },
        {
          id: 'it-2',
          name: 'Ikan Bakar Jimbaran',
          qty: 1,
          price: 180000,
          claimantIds: ['raka', 'dina', 'bima'],
        },
        {
          id: 'it-3',
          name: 'Tumis Kangkung & Nasi',
          qty: 1,
          price: 105000,
          claimantIds: ['raka', 'dina', 'tama', 'nadia', 'bima'],
        },
        {
          id: 'it-4',
          name: 'Es Kelapa Muda',
          qty: 5,
          price: 100000,
          claimantIds: ['raka', 'dina', 'tama', 'nadia', 'bima'],
        },
      ],
    },
    {
      id: 'exp-3',
      title: 'Tiket Pantai Mirota & parkir',
      category: 'Tiket',
      dateLabel: 'Sabtu, 15:40',
      payerId: 'tama',
      mode: 'rata',
      amount: 125000,
      participantIds: ['raka', 'dina', 'tama', 'nadia', 'bima'],
    },
    {
      id: 'exp-4',
      title: 'Kopi & roti di Nagoya',
      category: 'Kopi',
      dateLabel: 'Minggu, 10:20',
      payerId: 'nadia',
      mode: 'nominal',
      amount: 180000,
      participantIds: ['raka', 'dina', 'tama', 'nadia', 'bima'],
      customShares: {
        raka: 35000,
        dina: 40000,
        tama: 35000,
        nadia: 45000,
        bima: 25000,
      },
    },
    {
      id: 'exp-5',
      title: 'Air mineral & camilan jalan',
      category: 'Jajan',
      dateLabel: 'Minggu, 13:00',
      payerId: 'bima',
      mode: 'rata',
      amount: 95000,
      participantIds: ['raka', 'dina', 'tama', 'nadia', 'bima'],
    },
    {
      id: 'exp-6',
      title: 'Ayam Penyet & Es Teh malam',
      category: 'Makan',
      dateLabel: 'Minggu, 19:10',
      payerId: 'raka',
      mode: 'rata',
      amount: 225000,
      participantIds: ['raka', 'dina', 'tama', 'nadia', 'bima'],
    },
  ],
  paidTransferIds: ['bima->raka'],
};

export const SCAN_PRESETS: ScanPreset[] = [
  {
    id: 'warung-kopi',
    merchant: 'Kedai Kopi Pelabuhan',
    dateLabel: 'Struk #KP-118',
    items: [
      { id: 'sc-1', name: 'Kopi Susu Gula Aren (3x)', qty: 3, price: 84000 },
      { id: 'sc-2', name: 'Roti Bakar Cokelat Keju', qty: 1, price: 32000 },
      { id: 'sc-3', name: 'Mie Goreng Spesial (2x)', qty: 2, price: 68000 },
      { id: 'sc-4', name: 'Matcha Dingin', qty: 1, price: 36000 },
    ],
    taxAndService: 22000,
    discount: 12000,
  },
  {
    id: 'minimarket',
    merchant: 'Minimarket Simpang Jam',
    dateLabel: 'Struk #MM-804',
    items: [
      { id: 'mm-1', name: 'Air Mineral 1.5L (4x)', qty: 4, price: 28000 },
      { id: 'mm-2', name: 'Keripik Kentang (2x)', qty: 2, price: 36000 },
      { id: 'mm-3', name: 'Sunscreen Travel', qty: 1, price: 56000 },
    ],
    taxAndService: 0,
    discount: 5000,
  },
];

export function formatRupiah(amount: number): string {
  const abs = Math.round(Math.abs(amount));
  const formatted = 'Rp' + abs.toLocaleString('id-ID');
  return amount < 0 ? `-${formatted}` : formatted;
}

export function computeExpenseShares(expense: Expense): Record<string, number> {
  const shares: Record<string, number> = {};

  if (expense.mode === 'rata') {
    const count = expense.participantIds.length;
    if (count === 0) return shares;
    const base = Math.floor(expense.amount / count);
    let remainder = expense.amount - base * count;
    for (const id of expense.participantIds) {
      const extra = remainder > 0 ? 1 : 0;
      if (remainder > 0) remainder -= 1;
      shares[id] = base + extra;
    }
    return shares;
  }

  if (expense.mode === 'nominal' && expense.customShares) {
    for (const [id, val] of Object.entries(expense.customShares)) {
      shares[id] = Math.round(val);
    }
    return shares;
  }

  if (expense.mode === 'item' && expense.items) {
    const rawPerPerson: Record<string, number> = {};
    let itemsSubtotal = 0;
    let claimedSubtotal = 0;

    for (const item of expense.items) {
      itemsSubtotal += item.price;
      const count = item.claimantIds.length;
      if (count > 0) {
        claimedSubtotal += item.price;
        const each = item.price / count;
        for (const id of item.claimantIds) {
          rawPerPerson[id] = (rawPerPerson[id] ?? 0) + each;
        }
      }
    }

    const entries = Object.entries(rawPerPerson);
    if (entries.length === 0 || itemsSubtotal <= 0 || claimedSubtotal <= 0) {
      return shares;
    }

    const ratio = expense.amount / itemsSubtotal;
    const claimableTotal =
      claimedSubtotal === itemsSubtotal
        ? Math.round(expense.amount)
        : Math.round(claimedSubtotal * ratio);

    const exacts = entries.map(([id, val]) => {
      const exact = val * ratio;
      const floored = Math.floor(exact);
      return { id, floored, frac: exact - floored };
    });

    let allocated = 0;
    for (const item of exacts) {
      shares[item.id] = item.floored;
      allocated += item.floored;
    }

    let remainder = claimableTotal - allocated;
    const byLargestFrac = [...exacts].sort((a, b) => b.frac - a.frac);
    let idx = 0;
    while (remainder > 0 && byLargestFrac.length > 0) {
      const target = byLargestFrac[idx % byLargestFrac.length];
      shares[target.id] += 1;
      remainder -= 1;
      idx += 1;
    }

    return shares;
  }

  return shares;
}

export function computeGroupBalances(group: GroupSession): {
  totalSpent: number;
  balances: MemberBalance[];
  transfers: TransferItem[];
} {
  const paidMap: Record<string, number> = {};
  const owedMap: Record<string, number> = {};

  for (const m of group.members) {
    paidMap[m.id] = 0;
    owedMap[m.id] = 0;
  }

  let totalSpent = 0;
  for (const exp of group.expenses) {
    totalSpent += exp.amount;
    paidMap[exp.payerId] = (paidMap[exp.payerId] ?? 0) + exp.amount;
    const shares = computeExpenseShares(exp);
    for (const [memberId, share] of Object.entries(shares)) {
      owedMap[memberId] = (owedMap[memberId] ?? 0) + share;
    }
  }

  const balances: MemberBalance[] = group.members.map((m) => {
    const paid = paidMap[m.id] ?? 0;
    const owed = owedMap[m.id] ?? 0;
    return {
      memberId: m.id,
      paid,
      owed,
      net: paid - owed,
    };
  });

  const creditors = balances
    .filter((b) => b.net > 0)
    .map((b) => ({ id: b.memberId, amount: b.net }))
    .sort((a, b) => b.amount - a.amount);

  const debtors = balances
    .filter((b) => b.net < 0)
    .map((b) => ({ id: b.memberId, amount: Math.abs(b.net) }))
    .sort((a, b) => b.amount - a.amount);

  const transfers: TransferItem[] = [];
  let ci = 0;
  let di = 0;

  while (ci < creditors.length && di < debtors.length) {
    const c = creditors[ci];
    const d = debtors[di];
    const payAmount = Math.min(c.amount, d.amount);
    if (payAmount > 0) {
      transfers.push({
        id: `${d.id}->${c.id}`,
        fromId: d.id,
        toId: c.id,
        amount: payAmount,
      });
    }
    c.amount -= payAmount;
    d.amount -= payAmount;
    if (c.amount <= 0) ci += 1;
    if (d.amount <= 0) di += 1;
  }

  return { totalSpent, balances, transfers };
}

export function countMemberTransactions(
  group: GroupSession,
  memberId: string,
): number {
  let count = 0;
  for (const exp of group.expenses) {
    const isPayer = exp.payerId === memberId;
    const isParticipant = exp.participantIds.includes(memberId);
    const hasCustomShare =
      exp.customShares !== undefined && (exp.customShares[memberId] ?? 0) > 0;
    const hasClaimedItem =
      exp.items !== undefined &&
      exp.items.some((item) => item.claimantIds.includes(memberId));

    if (isPayer || isParticipant || hasCustomShare || hasClaimedItem) {
      count += 1;
    }
  }
  return count;
}

export function canRemoveMember(
  group: GroupSession,
  memberId: string,
): { allowed: boolean; reason?: string } {
  const member = group.members.find((m) => m.id === memberId);
  const name = member?.name ?? 'Anggota';
  const txCount = countMemberTransactions(group, memberId);

  if (txCount > 0) {
    return {
      allowed: false,
      reason: `${name} masih tercatat di ${txCount} pengeluaran. Ubah atau hapus pengeluarannya dulu sebelum menghapus anggota ini.`,
    };
  }

  if (group.members.length <= 2) {
    return {
      allowed: false,
      reason: 'Minimal harus ada 2 anggota di dalam grup.',
    };
  }

  return { allowed: true };
}

