export type CategoryId = 'food' | 'travel' | 'stay' | 'tickets' | 'other';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD' | 'THB';

export interface Member {
  id: string;
  name: string;
}

/** All money is stored as whole paise (or cents) so splits never lose a rupee to rounding. */
export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: CategoryId;
  paidBy: string;
  splitBetween: string[];
  /** Members who have given the payer their share. */
  paidBack: string[];
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
  createdAt: number;
}

/**
 * fund: everyone gave money to one person, who pays for everything.
 * shared: people pay as things come up, and each expense is split.
 */
export type TripType = 'fund' | 'shared';

export interface Trip {
  id: string;
  type: TripType;
  /** Who holds the collected money. Only set for fund trips. */
  holderId: string | null;
  name: string;
  currency: CurrencyCode;
  /** fund: the total collected. shared: the planned budget, or 0 for none. */
  budget: number;
  members: Member[];
  expenses: Expense[];
  archived: boolean;
  isSample: boolean;
  createdAt: number;
}
