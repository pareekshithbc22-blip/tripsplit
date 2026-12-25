import type { Expense, Trip } from '@/types';

/** The money that has really moved for one person, for one expense or a whole trip. */
export interface Spending {
  /** Paid out of their own pocket for the group. */
  paid: number;
  /** Returned to them by the others. */
  gotBack: number;
  /** Given to whoever paid. */
  gave: number;
  /** paid − gotBack + gave: what they are out of pocket right now. */
  cost: number;
}

export interface PersonSummary extends Spending {
  memberId: string;
}

export interface PersonExpense extends Spending {
  expense: Expense;
  /** Their share, while they have not given it back yet. Never part of the cost. */
  notGiven: number;
}

export function totalSpent(expenses: Expense[]): number {
  return expenses.reduce((sum, expense) => sum + expense.amount, 0);
}

/** Splits an amount into whole paise; leftover paise go to the first people in the list. */
export function splitEvenly(amount: number, count: number): number[] {
  const base = Math.floor(amount / count);
  const leftover = amount - base * count;
  return Array.from({ length: count }, (_, i) => base + (i < leftover ? 1 : 0));
}

export interface PayBack {
  memberId: string;
  share: number;
  paidBack: boolean;
}

/** Everyone who shares an expense, apart from the person who paid it. */
export function payBacks(expense: Expense): PayBack[] {
  const shares = splitEvenly(expense.amount, expense.splitBetween.length);
  return expense.splitBetween
    .map((memberId, i) => ({
      memberId,
      share: shares[i],
      paidBack: expense.paidBack.includes(memberId),
    }))
    .filter((p) => p.memberId !== expense.paidBy);
}

/** True when an edit changes who owes a share or how much it is, so old ticks no longer fit. */
export function sharesChanged(
  before: Expense,
  after: Pick<Expense, 'amount' | 'paidBy' | 'splitBetween'>,
): boolean {
  return (
    before.amount !== after.amount ||
    before.paidBy !== after.paidBy ||
    before.splitBetween.join() !== after.splitBetween.join()
  );
}

export function byTime(a: Expense, b: Expense): number {
  return a.date.localeCompare(b.date) || a.createdAt - b.createdAt;
}

/** Every expense a person paid for or shares, oldest first. */
export function personExpenses(trip: Trip, memberId: string): PersonExpense[] {
  return [...trip.expenses].sort(byTime).flatMap((expense) => {
    const others = payBacks(expense);
    if (expense.paidBy === memberId) {
      const gotBack = others.reduce((sum, p) => sum + (p.paidBack ? p.share : 0), 0);
      const paid = expense.amount;
      return [{ expense, paid, gotBack, gave: 0, cost: paid - gotBack, notGiven: 0 }];
    }
    const own = others.find((p) => p.memberId === memberId);
    if (!own) return [];
    const gave = own.paidBack ? own.share : 0;
    return [{ expense, paid: 0, gotBack: 0, gave, cost: gave, notGiven: own.share - gave }];
  });
}

/** Costs always add up to the trip total, however many people have paid back. */
export function summarizePeople(trip: Trip): PersonSummary[] {
  return trip.members.map(({ id }) => {
    const total = { memberId: id, paid: 0, gotBack: 0, gave: 0, cost: 0 };
    for (const row of personExpenses(trip, id)) {
      total.paid += row.paid;
      total.gotBack += row.gotBack;
      total.gave += row.gave;
      total.cost += row.cost;
    }
    return total;
  });
}

/** Money left in the kitty after each expense, like a passbook. */
export function balancesAfter(trip: Trip): Map<string, number> {
  let left = trip.budget;
  return new Map(
    [...trip.expenses].sort(byTime).map((expense) => {
      left -= expense.amount;
      return [expense.id, left];
    }),
  );
}
