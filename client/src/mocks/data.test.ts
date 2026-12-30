import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  canRemoveMember,
  computeExpenseShares,
  computeGroupBalances,
  countMemberTransactions,
  formatRupiah,
  TRIP_BARELANG_GROUP,
  type Expense,
  type GroupSession,
} from './data.ts';

describe('formatRupiah', () => {
  it('formats positive, zero, and negative rupiah cleanly', () => {
    assert.equal(formatRupiah(0), 'Rp0');
    assert.equal(formatRupiah(1700000), 'Rp1.700.000');
    assert.equal(formatRupiah(-145000), '-Rp145.000');
  });
});

describe('computeExpenseShares', () => {
  it('splits evenly in rata mode and distributes rupiah remainder deterministically', () => {
    const expense: Expense = {
      id: 't-rata',
      title: 'Kopi bertiga',
      category: 'Kopi',
      dateLabel: 'Hari ini',
      payerId: 'a',
      mode: 'rata',
      amount: 100000,
      participantIds: ['a', 'b', 'c'],
    };

    const shares = computeExpenseShares(expense);
    assert.deepEqual(shares, { a: 33334, b: 33333, c: 33333 });
    assert.equal(
      Object.values(shares).reduce((acc, v) => acc + v, 0),
      100000,
    );
  });

  it('returns empty shares when rata mode has no participants', () => {
    const expense: Expense = {
      id: 't-rata-empty',
      title: 'Kosong',
      category: 'Manual',
      dateLabel: 'Hari ini',
      payerId: 'a',
      mode: 'rata',
      amount: 50000,
      participantIds: [],
    };
    assert.deepEqual(computeExpenseShares(expense), {});
  });

  it('returns rounded custom shares in nominal mode', () => {
    const expense: Expense = {
      id: 't-nom',
      title: 'Roti',
      category: 'Jajan',
      dateLabel: 'Hari ini',
      payerId: 'a',
      mode: 'nominal',
      amount: 75000,
      participantIds: ['a', 'b'],
      customShares: { a: 45000.4, b: 29999.6 },
    };
    assert.deepEqual(computeExpenseShares(expense), { a: 45000, b: 30000 });
  });

  it('allocates tax and discount proportionally in item mode', () => {
    const expense: Expense = {
      id: 't-item-tax',
      title: 'Kopi & Roti',
      category: 'Scan',
      dateLabel: 'Hari ini',
      payerId: 'a',
      mode: 'item',
      // Subtotal items = 100.000, + tax 10.000 -> total 110.000 (1.1x)
      amount: 110000,
      participantIds: ['a', 'b'],
      items: [
        { id: '1', name: 'Kopi', qty: 1, price: 60000, claimantIds: ['a'] },
        { id: '2', name: 'Roti', qty: 1, price: 40000, claimantIds: ['b'] },
      ],
    };

    const shares = computeExpenseShares(expense);
    assert.deepEqual(shares, { a: 66000, b: 44000 });
    assert.equal(shares.a + shares.b, 110000);
  });

  it('does NOT charge unclaimed items to the last claimant', () => {
    const expense: Expense = {
      id: 't-item-unclaimed',
      title: 'Struk sebagian diklaim',
      category: 'Scan',
      dateLabel: 'Hari ini',
      payerId: 'a',
      mode: 'item',
      amount: 110000,
      participantIds: ['a', 'b', 'c'],
      items: [
        { id: '1', name: 'Kopi A', qty: 1, price: 50000, claimantIds: ['a'] },
        { id: '2', name: 'Roti B', qty: 1, price: 30000, claimantIds: ['b'] },
        { id: '3', name: 'Snack belum dipilih', qty: 1, price: 20000, claimantIds: [] },
      ],
    };

    const shares = computeExpenseShares(expense);
    // Only claimed items (50k + 30k = 80k) scaled by 1.1x => 55k and 33k.
    assert.deepEqual(shares, { a: 55000, b: 33000 });
    assert.equal(shares.b, 33000);
  });

  it('returns empty shares when all items have no claimants', () => {
    const expense: Expense = {
      id: 't-item-none',
      title: 'Belum ada yang pilih',
      category: 'Scan',
      dateLabel: 'Hari ini',
      payerId: 'a',
      mode: 'item',
      amount: 50000,
      participantIds: ['a', 'b'],
      items: [{ id: '1', name: 'Es Teh', qty: 1, price: 50000, claimantIds: [] }],
    };

    assert.deepEqual(computeExpenseShares(expense), {});
  });
});

describe('computeGroupBalances', () => {
  it('computes exact Trip Barelang totals, member nets, and simplified transfers', () => {
    const result = computeGroupBalances(TRIP_BARELANG_GROUP);

    assert.equal(result.totalSpent, 1700000);

    const netById = Object.fromEntries(
      result.balances.map((b) => [b.memberId, b.net]),
    );
    assert.deepEqual(netById, {
      raka: 300000,
      dina: 245000,
      tama: -190000,
      nadia: -145000,
      bima: -210000,
    });

    const netSum = result.balances.reduce((acc, b) => acc + b.net, 0);
    assert.equal(netSum, 0);

    const transferSum = result.transfers.reduce((acc, t) => acc + t.amount, 0);
    assert.equal(transferSum, 545000);
    assert.deepEqual(result.transfers, [
      { id: 'bima->raka', fromId: 'bima', toId: 'raka', amount: 210000 },
      { id: 'tama->raka', fromId: 'tama', toId: 'raka', amount: 90000 },
      { id: 'tama->dina', fromId: 'tama', toId: 'dina', amount: 100000 },
      { id: 'nadia->dina', fromId: 'nadia', toId: 'dina', amount: 145000 },
    ]);
  });

  it('handles an empty group with zero expenses cleanly', () => {
    const emptyGroup: GroupSession = {
      token: 'kosong',
      name: 'Grup Kosong',
      subtitle: 'Belum ada transaksi',
      createdAtLabel: 'Baru dibuat',
      members: [
        { id: 'a', name: 'Ani' },
        { id: 'b', name: 'Budi' },
      ],
      expenses: [],
      paidTransferIds: [],
    };

    const result = computeGroupBalances(emptyGroup);
    assert.equal(result.totalSpent, 0);
    assert.deepEqual(result.transfers, []);
    assert.deepEqual(
      result.balances.map((b) => b.net),
      [0, 0],
    );
  });
});

describe('member transaction checks & safe removal', () => {
  it('blocks removing a member who still has expenses as payer or participant', () => {
    assert.equal(countMemberTransactions(TRIP_BARELANG_GROUP, 'nadia'), 6);
    const check = canRemoveMember(TRIP_BARELANG_GROUP, 'nadia');
    assert.equal(check.allowed, false);
    assert.match(check.reason ?? '', /Nadia masih tercatat di 6 pengeluaran/);
  });

  it('allows removing an uninvolved member when more than 2 members remain', () => {
    const group: GroupSession = {
      token: 'g1',
      name: 'Nongkrong',
      subtitle: 'Tes',
      createdAtLabel: 'Baru',
      members: [
        { id: 'a', name: 'Ani' },
        { id: 'b', name: 'Budi' },
        { id: 'c', name: 'Cici' },
      ],
      expenses: [
        {
          id: 'e1',
          title: 'Kopi',
          category: 'Manual',
          dateLabel: 'Baru',
          payerId: 'a',
          mode: 'rata',
          amount: 40000,
          participantIds: ['a', 'b'],
        },
      ],
      paidTransferIds: [],
    };

    assert.equal(countMemberTransactions(group, 'c'), 0);
    assert.deepEqual(canRemoveMember(group, 'c'), { allowed: true });

    const blockA = canRemoveMember(group, 'a');
    assert.equal(blockA.allowed, false);
  });

  it('blocks removing below 2 members even with 0 transactions', () => {
    const twoMemberGroup: GroupSession = {
      token: 'g2',
      name: 'Berdua',
      subtitle: 'Tes',
      createdAtLabel: 'Baru',
      members: [
        { id: 'a', name: 'Ani' },
        { id: 'b', name: 'Budi' },
      ],
      expenses: [],
      paidTransferIds: [],
    };

    const check = canRemoveMember(twoMemberGroup, 'b');
    assert.equal(check.allowed, false);
    assert.match(check.reason ?? '', /Minimal harus ada 2 anggota/);
  });
});
