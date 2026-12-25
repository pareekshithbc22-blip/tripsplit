import type { BudgetLevel } from '@/lib/budget';

// Borrowed from Indian highway milestones: yellow cap, white face, black lettering,
// with the green and red of road signs for money coming in and going out.
export const colors = {
  background: '#ECEEEA',
  card: '#FFFFFF',
  sunken: '#F4F5F2',
  border: '#D5D9D1',
  text: '#16181D',
  textSoft: '#40454E',
  textMuted: '#5F6670',
  yellow: '#FFC629',
  yellowTint: '#FFF3CC',
  ink: '#16181D',
  onInk: '#FFFFFF',
  green: '#0B7A43',
  greenTint: '#DFF3E7',
  orange: '#B45309',
  red: '#C0271F',
  redTint: '#FCE6E4',
  scrim: 'rgba(22, 24, 29, 0.55)',
};

export const budgetColors: Record<BudgetLevel, string> = {
  none: colors.text,
  healthy: colors.green,
  warning: colors.orange,
  danger: colors.red,
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 };

export const radius = { sm: 10, md: 14, lg: 20, full: 999 };

/** Smallest height for anything tappable. */
export const TAP = 48;

/** On a laptop screen the app keeps to the width of a phone. */
export const MAX_WIDTH = 460;

const AVATARS = ['#0B7A43', '#1D4ED8', '#B4235A', '#7C3AED', '#B45309', '#0E7490', '#4D5B12'];

export function avatarColor(index: number): string {
  return AVATARS[Math.max(index, 0) % AVATARS.length];
}
