import { formatMoney } from '@/lib/money';
import { totalSpent } from '@/lib/shares';
import type { Trip } from '@/types';

export function holderName(trip: Trip): string {
  return trip.members.find((m) => m.id === trip.holderId)?.name ?? 'the money holder';
}

/** One sentence under the big number that says what it means. */
export function explainTrip(trip: Trip): string {
  const spent = totalSpent(trip.expenses);
  const left = trip.budget - spent;
  const count = trip.members.length;
  const money = (amount: number) => formatMoney(amount, trip.currency);
  const each = (amount: number) => money(Math.round(amount / count / 100) * 100);

  if (trip.type === 'fund') {
    const gave = `${count} people gave ${money(trip.budget / count)} each.`;
    if (left < 0) {
      return `${gave} ${holderName(trip)} has spent ${money(-left)} more than that. If you collect more, tap Edit and raise the amount.`;
    }
    return spent === 0 ? gave : `${gave} About ${each(left)} per person is left.`;
  }

  if (spent === 0) {
    return trip.budget === 0
      ? 'Add the first expense below.'
      : `${each(trip.budget)} per person for the whole trip.`;
  }
  const soFar = `The trip has cost about ${each(spent)} per person so far`;
  if (trip.budget === 0 || left === 0) return `${soFar}.`;
  return left > 0
    ? `${soFar}, with ${each(left)} each left.`
    : `${soFar}, ${each(-left)} each more than planned.`;
}
