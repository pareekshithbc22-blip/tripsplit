/** Trips used only by the tests. Nothing here goes into the app. */
import { fromDayKey, shiftDay, todayKey } from '@/lib/dates';
import { createId } from '@/lib/id';
import { categoryOf, splitDescription } from '@/lib/picks';
import type { Trip, TripType } from '@/types';

/** description, rupees, payer, day, hour, minute, members who skipped it, members who paid back */
type Row = [string, number, number, number, number, number, number[]?, number[]?];

function build(type: TripType, name: string, names: string[], budget: number, rows: Row[]): Trip {
  const today = todayKey();
  const at = (day: number, hour: number, minute: number) =>
    fromDayKey(shiftDay(today, day)).setHours(hour, minute, 0, 0);
  const members = names.map((memberName) => ({ id: createId(), name: memberName }));

  return {
    id: createId(),
    type,
    holderId: type === 'fund' ? members[0].id : null,
    name,
    currency: 'INR',
    budget: budget * 100,
    members,
    expenses: rows.map(
      ([description, rupees, payer, day, hour, minute, skipped = [], paidBack = []]) => ({
        id: createId(),
        description,
        amount: rupees * 100,
        category: categoryOf(splitDescription(description).label ?? 'Other'),
        paidBy: members[payer].id,
        splitBetween: members.filter((_, i) => !skipped.includes(i)).map((m) => m.id),
        paidBack: paidBack.map((i) => members[i].id),
        date: shiftDay(today, day),
        createdAt: at(day, hour, minute),
      }),
    ),
    archived: false,
    createdAt: at(-4, 9, 0),
  };
}

export function createSampleTrips(): Trip[] {
  return [
    build('fund', 'Bangalore Hackathon + Coorg', ['Rahul', 'Priya', 'Amit', 'Sneha'], 20000, [
      ['Bus or train: Chennai to Bangalore', 2480, 0, -3, 6, 40],
      ['Lunch: Empire', 1840, 0, -3, 13, 15],
      ['Tickets: Hackathon passes', 2000, 0, -2, 9, 30],
      ['Cab: To Coorg', 3200, 0, -2, 18, 5],
      ['Room: Homestay in Madikeri', 4400, 0, -2, 22, 20],
      ['Breakfast', 620, 0, -1, 8, 45],
    ]),
    build('shared', 'Ooty day trip', ['Rahul', 'Priya', 'Amit', 'Sneha', 'Kiran'], 7500, [
      ['Tickets', 2500, 0, -1, 7, 10],
      ['Breakfast', 500, 1, -1, 8, 30, [], [0, 2, 3, 4]],
      ['Fuel', 1100, 2, -1, 10, 5],
      ['Lunch: Hotel Nahar', 1200, 3, -1, 13, 20],
      ['Coffee', 160, 4, -1, 16, 40, [2], [0]],
    ]),
  ];
}
