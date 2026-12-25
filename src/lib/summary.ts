import { budgetHealth } from '@/lib/budget';
import { getCategory } from '@/lib/categories';
import { formatDay, formatTime } from '@/lib/dates';
import { holderName } from '@/lib/explain';
import { formatMoney } from '@/lib/money';
import { payBacks, summarizePeople, totalSpent } from '@/lib/shares';
import type { Expense, Trip } from '@/types';

export interface DayGroup {
  date: string;
  total: number;
  data: Expense[];
}

/** Newest day first, and newest expense first within a day. */
export function groupByDay(expenses: Expense[]): DayGroup[] {
  const days = new Map<string, Expense[]>();
  const sorted = [...expenses].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt,
  );
  for (const expense of sorted) {
    const day = days.get(expense.date);
    if (day) day.push(expense);
    else days.set(expense.date, [expense]);
  }
  return [...days].map(([date, data]) => ({ date, data, total: totalSpent(data) }));
}

/** Plain text with WhatsApp-style *bold*. */
export function buildSummary(trip: Trip): string {
  const money = (amount: number) => formatMoney(amount, trip.currency);
  const nameOf = (id: string) => trip.members.find((m) => m.id === id)?.name ?? 'Someone';
  const spent = totalSpent(trip.expenses);
  const health = budgetHealth(spent, trip.budget);
  const lines = [`🧳 *${trip.name}*`, `👥 ${trip.members.map((m) => m.name).join(', ')}`, ''];

  const isFund = trip.type === 'fund';
  if (isFund) {
    lines.push(
      `🤝 Collected *${money(trip.budget)}* (${trip.members.length} × ${money(trip.budget / trip.members.length)})`,
      `👛 ${holderName(trip)} is paying for everyone`,
    );
  }
  if (trip.budget > 0) {
    lines.push(`💰 Spent *${money(spent)}* of ${money(trip.budget)}`);
    lines.push(
      health.remaining < 0
        ? `🔴 ${money(-health.remaining)} over`
        : `✅ ${money(health.remaining)} left`,
    );
  } else {
    lines.push(`💰 Spent *${money(spent)}*`);
  }

  lines.push('', '🧾 *Expenses*');
  if (trip.expenses.length === 0) lines.push('Nothing added yet');
  for (const day of groupByDay(trip.expenses).reverse()) {
    lines.push(`_${formatDay(day.date)}_`);
    for (const e of [...day.data].reverse()) {
      const time = formatTime(e.createdAt, e.date);
      lines.push(
        `${getCategory(e.category).emoji} ${e.description}: ${money(e.amount)}${time ? ` (${time})` : ''}`,
      );
      if (isFund) continue;
      const everyone = e.splitBetween.length === trip.members.length;
      const split = everyone ? 'everyone' : e.splitBetween.map(nameOf).join(', ');
      lines.push(`     ${nameOf(e.paidBy)} paid, split: ${split}`);
      const back = payBacks(e).filter((p) => p.paidBack);
      if (back.length > 0) {
        lines.push(`     ✅ Paid back: ${back.map((p) => nameOf(p.memberId)).join(', ')}`);
      }
    }
  }

  if (!isFund && trip.expenses.length > 0) {
    lines.push('', "🙋 *Each person's cost so far*");
    for (const p of summarizePeople(trip)) {
      lines.push(`${nameOf(p.memberId)}: *${money(p.cost)}*`);
    }
  }
  lines.push('', 'Sent from TripSplit');
  return lines.join('\n');
}
