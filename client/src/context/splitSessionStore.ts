import { createContext, useContext } from 'react';
import type { Expense, GroupSession } from '../mocks/data';

export interface CreateGroupInput {
  name: string;
  subtitle?: string;
  memberNames: string[];
  bankInfo?: string;
}

export interface ActionResult {
  ok: boolean;
  reason?: string;
}

export interface SplitSessionContextValue {
  groups: Record<string, GroupSession>;
  getGroup: (token?: string) => GroupSession | undefined;
  createGroup: (input: CreateGroupInput) => string;
  addExpense: (token: string, expense: Omit<Expense, 'id'>) => void;
  updateExpense: (
    token: string,
    expenseId: string,
    expense: Omit<Expense, 'id'>,
  ) => void;
  deleteExpense: (token: string, expenseId: string) => void;
  addMember: (token: string, name: string) => ActionResult;
  removeMember: (token: string, memberId: string) => ActionResult;
  toggleTransferPaid: (token: string, transferId: string) => void;
  updateMemberPaymentInfo: (
    token: string,
    memberId: string,
    bankInfo: string,
    ewalletInfo: string,
  ) => void;
}

export const SplitSessionContext = createContext<SplitSessionContextValue | null>(
  null,
);

export function useSplitSession() {
  const ctx = useContext(SplitSessionContext);
  if (!ctx) {
    throw new Error('useSplitSession must be used inside SplitSessionProvider');
  }
  return ctx;
}
