import type { CategoryId } from '@/types';

/** What people actually pay for on a trip, one tap each. */
export const PICKS = [
  { label: 'Breakfast', icon: 'sunny', category: 'food' },
  { label: 'Lunch', icon: 'restaurant', category: 'food' },
  { label: 'Dinner', icon: 'moon', category: 'food' },
  { label: 'Coffee', icon: 'cafe', category: 'food' },
  { label: 'Snacks', icon: 'fast-food', category: 'food' },
  { label: 'Tickets', icon: 'ticket', category: 'tickets' },
  { label: 'Fuel', icon: 'speedometer', category: 'travel' },
  { label: 'Cab', icon: 'car', category: 'travel' },
  { label: 'Bus or train', icon: 'bus', category: 'travel' },
  { label: 'Room', icon: 'bed', category: 'stay' },
  { label: 'Other', icon: 'pricetag', category: 'other' },
] as const;

export type Pick = (typeof PICKS)[number];

export function categoryOf(label: string): CategoryId {
  return PICKS.find((p) => p.label === label)?.category ?? 'other';
}

/** "Lunch" + "Hotel Nahar" is saved as "Lunch: Hotel Nahar". */
export function joinDescription(label: string | null, note: string): string {
  const text = note.trim();
  if (!label || (label === 'Other' && text)) return text || 'Other';
  return text ? `${label}: ${text}` : label;
}

/** Reverses joinDescription, so an expense opens for editing the way it was entered. */
export function splitDescription(description: string): { label: string | null; note: string } {
  const pick = PICKS.find((p) => description === p.label || description.startsWith(`${p.label}: `));
  if (!pick) return { label: null, note: description };
  return { label: pick.label, note: description.slice(pick.label.length + 2) };
}
