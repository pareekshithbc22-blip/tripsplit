import type { CategoryId } from '@/types';

export const CATEGORIES = [
  { id: 'food', label: 'Food', icon: 'fast-food', color: '#C2410C', emoji: '🍽️' },
  { id: 'travel', label: 'Travel', icon: 'car', color: '#0369A1', emoji: '🚕' },
  { id: 'stay', label: 'Stay', icon: 'bed', color: '#6D28D9', emoji: '🏨' },
  { id: 'tickets', label: 'Tickets', icon: 'ticket', color: '#BE185D', emoji: '🎟️' },
  { id: 'other', label: 'Other', icon: 'pricetag', color: '#4B5563', emoji: '🧾' },
] as const;

export function getCategory(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[4];
}
