import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { createId } from '@/lib/id';
import { createSampleTrips } from '@/lib/sample';
import { sharesChanged } from '@/lib/shares';
import { loadOpenState, loadTrips, saveOpenState, saveTrips, type OpenState } from '@/lib/storage';
import type { Expense, Trip, TripType } from '@/types';

type Status = 'loading' | 'ready' | 'failed';

export type TripDetails = Pick<
  Trip,
  'type' | 'holderId' | 'name' | 'currency' | 'budget' | 'members'
>;
export type ExpenseDetails = Omit<Expense, 'id' | 'createdAt' | 'paidBack'>;

interface TripsStore {
  status: Status;
  saveFailed: boolean;
  /** The open tab, and only the trips that belong to it. */
  tab: TripType;
  selectTab: (tab: TripType) => void;
  trips: Trip[];
  /** Finds a trip in either tab. */
  findTrip: (tripId: string) => Trip | undefined;
  /** The trip on the dashboard, or null when this tab has none. */
  current: Trip | null;
  selectTrip: (tripId: string) => void;
  retryLoad: () => void;
  startFresh: () => void;
  createTrip: (details: TripDetails) => void;
  updateTrip: (tripId: string, details: TripDetails) => void;
  setArchived: (tripId: string, archived: boolean) => void;
  deleteTrip: (tripId: string) => void;
  /** Adds a trip from a code. With keepBoth, an existing copy is left untouched. */
  importTrip: (trip: Trip, keepBoth: boolean) => void;
  saveExpense: (tripId: string, details: ExpenseDetails, expenseId?: string) => void;
  togglePaidBack: (tripId: string, expenseId: string, memberId: string) => void;
  deleteExpense: (tripId: string, expenseId: string) => void;
}

const TripsContext = createContext<TripsStore | null>(null);

export function TripsProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [saveFailed, setSaveFailed] = useState(false);
  const [allTrips, setTrips] = useState<Trip[]>([]);
  const [open, setOpen] = useState<OpenState>({ tab: 'fund', fund: null, shared: null });

  const load = useCallback(() => {
    Promise.all([loadTrips(), loadOpenState()]).then(
      ([saved, savedOpen]) => {
        setOpen(savedOpen);
        setTrips(saved ?? createSampleTrips());
        setStatus('ready');
      },
      () => setStatus('failed'),
    );
  }, []);

  useEffect(load, [load]);

  // Every change is written straight away; nothing is saved until loading has succeeded.
  useEffect(() => {
    if (status !== 'ready') return;
    saveTrips(allTrips).then(
      () => setSaveFailed(false),
      () => setSaveFailed(true),
    );
  }, [status, allTrips]);

  useEffect(() => {
    if (status === 'ready') saveOpenState(open);
  }, [status, open]);

  const store = useMemo<TripsStore>(() => {
    const change = (tripId: string, update: (trip: Trip) => Trip) =>
      setTrips((all) => all.map((trip) => (trip.id === tripId ? update(trip) : trip)));

    const show = (trip: Trip) =>
      setOpen((state) => ({ ...state, tab: trip.type, [trip.type]: trip.id }));
    const trips = allTrips.filter((t) => t.type === open.tab);

    return {
      status,
      saveFailed,
      tab: open.tab,
      selectTab: (tab) => setOpen((state) => ({ ...state, tab })),
      trips,
      findTrip: (tripId) => allTrips.find((t) => t.id === tripId),
      current: trips.find((t) => t.id === open[open.tab]) ?? trips.find((t) => !t.archived) ?? null,
      selectTrip: (tripId) => setOpen((state) => ({ ...state, [state.tab]: tripId })),
      retryLoad: () => {
        setStatus('loading');
        load();
      },
      startFresh: () => {
        setTrips([]);
        setStatus('ready');
      },
      createTrip: (details) => {
        const id = createId();
        const trip: Trip = {
          ...details,
          id,
          expenses: [],
          archived: false,
          isSample: false,
          createdAt: Date.now(),
        };
        setTrips((all) => [trip, ...all]);
        show(trip);
      },
      updateTrip: (tripId, details) =>
        change(tripId, (trip) => {
          const next = { ...trip, ...details };
          if (next.type !== 'fund' || !next.holderId) return next;
          // One person pays for the whole group, so every expense follows the group.
          const paidBy = next.holderId;
          const splitBetween = next.members.map((m) => m.id);
          return { ...next, expenses: next.expenses.map((e) => ({ ...e, paidBy, splitBetween })) };
        }),
      setArchived: (tripId, archived) => {
        change(tripId, (trip) => ({ ...trip, archived }));
        // Archiving the open trip moves the dashboard on to the next one.
        if (archived) {
          setOpen((state) =>
            state[state.tab] === tripId ? { ...state, [state.tab]: null } : state,
          );
        }
      },
      deleteTrip: (tripId) => setTrips((all) => all.filter((trip) => trip.id !== tripId)),
      importTrip: (incoming, keepBoth) => {
        const trip = keepBoth
          ? { ...incoming, id: createId(), name: `${incoming.name} (copy)` }
          : incoming;
        setTrips((all) => [trip, ...all.filter((t) => t.id !== trip.id)]);
        show(trip);
      },
      saveExpense: (tripId, details, expenseId) =>
        change(tripId, (trip) => ({
          ...trip,
          expenses: expenseId
            ? trip.expenses.map((e) => {
                if (e.id !== expenseId) return e;
                const paidBack = sharesChanged(e, details) ? [] : e.paidBack;
                return { ...e, ...details, paidBack };
              })
            : [
                ...trip.expenses,
                { ...details, id: createId(), createdAt: Date.now(), paidBack: [] },
              ],
        })),
      togglePaidBack: (tripId, expenseId, memberId) =>
        change(tripId, (trip) => ({
          ...trip,
          expenses: trip.expenses.map((e) => {
            if (e.id !== expenseId) return e;
            const paidBack = e.paidBack.includes(memberId)
              ? e.paidBack.filter((id) => id !== memberId)
              : [...e.paidBack, memberId];
            return { ...e, paidBack };
          }),
        })),
      deleteExpense: (tripId, expenseId) =>
        change(tripId, (trip) => ({
          ...trip,
          expenses: trip.expenses.filter((e) => e.id !== expenseId),
        })),
    };
  }, [status, saveFailed, allTrips, open, load]);

  return <TripsContext.Provider value={store}>{children}</TripsContext.Provider>;
}

export function useTrips(): TripsStore {
  const store = useContext(TripsContext);
  if (!store) throw new Error('useTrips must be used inside TripsProvider');
  return store;
}
