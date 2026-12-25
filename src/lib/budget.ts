export type BudgetLevel = 'none' | 'healthy' | 'warning' | 'danger';

export interface BudgetHealth {
  level: BudgetLevel;
  /** Spent as a fraction of the budget; can be above 1. */
  ratio: number;
  remaining: number;
  label: string;
}

/** Emerald under 75%, amber from 75% to 95%, red above that. */
export function budgetHealth(spent: number, budget: number): BudgetHealth {
  if (budget <= 0) return { level: 'none', ratio: 0, remaining: 0, label: 'No budget set' };
  const ratio = spent / budget;
  const remaining = budget - spent;
  if (ratio < 0.75) return { level: 'healthy', ratio, remaining, label: 'On track' };
  if (ratio <= 0.95) return { level: 'warning', ratio, remaining, label: 'Running low' };
  if (ratio < 1) return { level: 'danger', ratio, remaining, label: 'Almost gone' };
  if (ratio === 1) return { level: 'danger', ratio, remaining, label: 'Fully spent' };
  return { level: 'danger', ratio, remaining, label: 'Over budget' };
}
