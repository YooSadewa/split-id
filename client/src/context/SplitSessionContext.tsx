import { useState, type ReactNode } from 'react';
import {
  canRemoveMember,
  TRIP_BARELANG_GROUP,
  type Expense,
  type GroupSession,
  type Member,
} from '../mocks/data';
import {
  SplitSessionContext,
  type ActionResult,
  type CreateGroupInput,
} from './splitSessionStore';

function slugifyToken(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return base || 'patungan-baru';
}

export function SplitSessionProvider({ children }: { children: ReactNode }) {
  const [groups, setGroups] = useState<Record<string, GroupSession>>({
    [TRIP_BARELANG_GROUP.token]: TRIP_BARELANG_GROUP,
  });

  const getGroup = (token?: string) => {
    if (!token) return undefined;
    return groups[token];
  };

  const createGroup = (input: CreateGroupInput): string => {
    const baseToken = slugifyToken(input.name);
    let token = baseToken;
    let counter = 2;
    while (groups[token]) {
      token = `${baseToken}-${counter}`;
      counter += 1;
    }

    const members: Member[] = input.memberNames.map((rawName, idx) => ({
      id: `m-${idx + 1}-${slugifyToken(rawName)}`,
      name: rawName.trim(),
      bankInfo: idx === 0 && input.bankInfo ? input.bankInfo.trim() : undefined,
    }));

    const newGroup: GroupSession = {
      token,
      name: input.name.trim(),
      subtitle: input.subtitle?.trim() || 'Patungan baru lewat link WhatsApp',
      createdAtLabel: 'Baru dibuat',
      members,
      expenses: [],
      paidTransferIds: [],
    };

    setGroups((prev) => ({ ...prev, [token]: newGroup }));
    return token;
  };

  const addExpense = (token: string, expense: Omit<Expense, 'id'>) => {
    setGroups((prev) => {
      const target = prev[token];
      if (!target) return prev;
      const nextExpense: Expense = {
        ...expense,
        id: `exp-${Date.now()}`,
      };
      return {
        ...prev,
        [token]: {
          ...target,
          expenses: [nextExpense, ...target.expenses],
        },
      };
    });
  };

  const updateExpense = (
    token: string,
    expenseId: string,
    expense: Omit<Expense, 'id'>,
  ) => {
    setGroups((prev) => {
      const target = prev[token];
      if (!target) return prev;
      return {
        ...prev,
        [token]: {
          ...target,
          expenses: target.expenses.map((item) =>
            item.id === expenseId ? { ...expense, id: expenseId } : item,
          ),
        },
      };
    });
  };

  const deleteExpense = (token: string, expenseId: string) => {
    setGroups((prev) => {
      const target = prev[token];
      if (!target) return prev;
      return {
        ...prev,
        [token]: {
          ...target,
          expenses: target.expenses.filter((item) => item.id !== expenseId),
        },
      };
    });
  };

  const addMember = (token: string, rawName: string): ActionResult => {
    const clean = rawName.trim();
    const target = groups[token];
    if (!target) return { ok: false, reason: 'Grup tidak ditemukan.' };
    if (!clean) return { ok: false, reason: 'Tulis nama anggota yang mau ditambahkan.' };
    if (target.members.some((m) => m.name.toLowerCase() === clean.toLowerCase())) {
      return { ok: false, reason: `Nama "${clean}" sudah ada di grup ini.` };
    }

    const newMember: Member = {
      id: `m-${Date.now()}-${slugifyToken(clean)}`,
      name: clean,
    };

    setGroups((prev) => {
      const latest = prev[token];
      if (!latest) return prev;
      return {
        ...prev,
        [token]: {
          ...latest,
          members: [...latest.members, newMember],
        },
      };
    });
    return { ok: true };
  };

  const removeMember = (token: string, memberId: string): ActionResult => {
    const target = groups[token];
    if (!target) return { ok: false, reason: 'Grup tidak ditemukan.' };

    const check = canRemoveMember(target, memberId);
    if (!check.allowed) {
      return { ok: false, reason: check.reason };
    }

    setGroups((prev) => {
      const latest = prev[token];
      if (!latest) return prev;
      const recheck = canRemoveMember(latest, memberId);
      if (!recheck.allowed) return prev;
      return {
        ...prev,
        [token]: {
          ...latest,
          members: latest.members.filter((m) => m.id !== memberId),
        },
      };
    });
    return { ok: true };
  };

  const toggleTransferPaid = (token: string, transferId: string) => {
    setGroups((prev) => {
      const target = prev[token];
      if (!target) return prev;
      const exists = target.paidTransferIds.includes(transferId);
      const nextPaid = exists
        ? target.paidTransferIds.filter((id) => id !== transferId)
        : [...target.paidTransferIds, transferId];
      return {
        ...prev,
        [token]: {
          ...target,
          paidTransferIds: nextPaid,
        },
      };
    });
  };

  const updateMemberPaymentInfo = (
    token: string,
    memberId: string,
    bankInfo: string,
    ewalletInfo: string,
  ) => {
    setGroups((prev) => {
      const target = prev[token];
      if (!target) return prev;
      return {
        ...prev,
        [token]: {
          ...target,
          members: target.members.map((m) =>
            m.id === memberId
              ? {
                  ...m,
                  bankInfo: bankInfo.trim() || undefined,
                  ewalletInfo: ewalletInfo.trim() || undefined,
                }
              : m,
          ),
        },
      };
    });
  };

  return (
    <SplitSessionContext.Provider
      value={{
        groups,
        getGroup,
        createGroup,
        addExpense,
        updateExpense,
        deleteExpense,
        addMember,
        removeMember,
        toggleTransferPaid,
        updateMemberPaymentInfo,
      }}
    >
      {children}
    </SplitSessionContext.Provider>
  );
}
