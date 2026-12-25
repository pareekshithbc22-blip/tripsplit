import type { Expense, Trip } from '@/types';

export interface PersonSummary {
  memberId: string;
  paid: number;
  /** What the trip cost them. */
  share: number;
}

export interface PersonShare {
  expense: Expense;
  /** What this expense cost them. 0 when they paid but didn't take part. */
  share: number;
  paid: number;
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

export function byTime(a: Expense, b: Expense): number {
  return a.date.localeCompare(b.date) || a.createdAt - b.createdAt;
}

/** Every expense a person took part in or paid for, oldest first. */
export function personShares(trip: Trip, memberId: string): PersonShare[] {
  return [...trip.expenses]
    .sort(byTime)
    .map((expense) => {
      const index = expense.splitBetween.indexOf(memberId);
      const share =
        index === -1 ? 0 : splitEvenly(expense.amount, expense.splitBetween.length)[index];
      return { expense, share, paid: expense.paidBy === memberId ? expense.amount : 0 };
    })
    .filter((row) => row.share > 0 || row.paid > 0);
}

export function summarizePeople(trip: Trip): PersonSummary[] {
  return trip.members.map(({ id }) => {
    const rows = personShares(trip, id);
    return {
      memberId: id,
      paid: rows.reduce((sum, r) => sum + r.paid, 0),
      share: rows.reduce((sum, r) => sum + r.share, 0),
    };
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
