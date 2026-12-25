import AsyncStorage from '@react-native-async-storage/async-storage';

import { totalSpent } from '@/lib/shares';
import type { Trip, TripType } from '@/types';

const TRIPS_KEY = 'tripsplit:trips:v1';
const CURRENT_KEY = 'tripsplit:current:v1';
const DAMAGED_KEY = 'tripsplit:trips:damaged';

type SavedTrip = Trip & { isSample?: boolean };

/**
 * Early versions came with example trips, which looked like someone else's data.
 * They are dropped here unless the person changed the amounts and made one their own.
 */
function isUntouchedExample(trip: SavedTrip): boolean {
  if (!trip.isSample) return false;
  const total = totalSpent(trip.expenses);
  return (
    (trip.name === 'Bangalore Hackathon + Coorg' && [14_540_00, 16_440_00].includes(total)) ||
    (trip.name === 'Ooty day trip' && total === 5_460_00)
  );
}

/** Empty on the very first launch. Throws when saved data can't be read. */
export async function loadTrips(): Promise<Trip[]> {
  const saved = await AsyncStorage.getItem(TRIPS_KEY);
  if (saved === null) return [];
  try {
    const trips: unknown = JSON.parse(saved);
    if (!Array.isArray(trips)) throw new Error('Saved trips are not a list');
    // Trips saved before there were two types were all the pay-as-you-go kind.
    return (trips as SavedTrip[])
      .filter((t) => !isUntouchedExample(t))
      .map(({ isSample: _, ...trip }) => ({
        ...trip,
        type: trip.type ?? 'shared',
        holderId: trip.holderId ?? null,
        // Added later, so expenses saved before it have no list.
        expenses: trip.expenses.map((e) => ({ ...e, paidBack: e.paidBack ?? [] })),
      }));
  } catch (error) {
    // Keep the unreadable copy so starting over never destroys it.
    await AsyncStorage.setItem(DAMAGED_KEY, saved);
    throw error;
  }
}

/** Which tab was open, and which trip in each. */
export interface OpenState {
  tab: TripType;
  fund: string | null;
  shared: string | null;
}

/** Losing this is harmless, so failures fall back to the defaults. */
export async function loadOpenState(): Promise<OpenState> {
  const defaults: OpenState = { tab: 'fund', fund: null, shared: null };
  const saved = await AsyncStorage.getItem(CURRENT_KEY).catch(() => null);
  if (!saved) return defaults;
  try {
    return { ...defaults, ...(JSON.parse(saved) as Partial<OpenState>) };
  } catch {
    // Older versions saved a single trip id, always a pay-as-you-go trip.
    return { ...defaults, tab: 'shared', shared: saved };
  }
}

export function saveOpenState(state: OpenState): void {
  AsyncStorage.setItem(CURRENT_KEY, JSON.stringify(state)).catch(() => undefined);
}

let queue: Promise<void> = Promise.resolve();

/** Saves run one at a time so an older write can never land after a newer one. */
export function saveTrips(trips: Trip[]): Promise<void> {
  const write = queue.then(() => AsyncStorage.setItem(TRIPS_KEY, JSON.stringify(trips)));
  queue = write.catch(() => undefined);
  return write;
}
