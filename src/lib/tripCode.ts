import LZString from 'lz-string';

import { CATEGORIES } from '@/lib/categories';
import { fromDayKey, isDayKey, shiftDay, toDayKey } from '@/lib/dates';
import { createId } from '@/lib/id';
import { CURRENCIES, MAX_AMOUNT } from '@/lib/money';
import type { Trip } from '@/types';

/*
 * Trip code format: TS1.<compressed payload>.<checksum>
 * The payload is positional arrays rather than objects, with members and categories
 * referred to by index, so a typical trip fits comfortably in one chat message.
 */
const PREFIX = 'TS1';
const CODE_PATTERN = /TS1\.([A-Za-z0-9+$-]+)\.([0-9a-z]{7})/;

export type DecodeResult = { ok: true; trip: Trip } | { ok: false; error: string };

function checksum(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  }
  return (hash >>> 0).toString(36).padStart(7, '0');
}

export function encodeTrip(trip: Trip): string {
  const indexOf = new Map(trip.members.map((m, i) => [m.id, i]));
  const firstDay = trip.expenses.reduce(
    (min, e) => (e.date < min ? e.date : min),
    trip.expenses[0]?.date ?? toDayKey(new Date(trip.createdAt)),
  );
  const dayOffset = (key: string) =>
    Math.round((fromDayKey(key).getTime() - fromDayKey(firstDay).getTime()) / 86_400_000);

  const payload = [
    trip.id,
    trip.name,
    CURRENCIES.findIndex((c) => c.code === trip.currency),
    trip.budget,
    trip.createdAt,
    firstDay,
    trip.members.map((m) => m.name),
    [...trip.expenses]
      .sort((a, b) => a.createdAt - b.createdAt)
      .map((e) => [
        e.description,
        e.amount,
        CATEGORIES.findIndex((c) => c.id === e.category),
        indexOf.get(e.paidBy),
        e.splitBetween.length === trip.members.length
          ? 0
          : e.splitBetween.map((id) => indexOf.get(id)),
        dayOffset(e.date),
        Math.max(0, Math.floor((e.createdAt - trip.createdAt) / 1000)),
        e.paidBack.map((id) => indexOf.get(id)),
      ]),
    trip.type === 'fund' ? 1 : 0,
    trip.holderId ? indexOf.get(trip.holderId) : 0,
  ];
  const body = LZString.compressToEncodedURIComponent(JSON.stringify(payload));
  return `${PREFIX}.${body}.${checksum(body)}`;
}

function check(condition: unknown): asserts condition {
  if (!condition) throw new Error('Invalid trip data');
}

function text(value: unknown, max: number): string {
  check(typeof value === 'string');
  const trimmed = value.trim().slice(0, max);
  check(trimmed.length > 0);
  return trimmed;
}

function integer(value: unknown, min: number, max: number): number {
  check(typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max);
  return value;
}

function list(value: unknown): unknown[] {
  check(Array.isArray(value));
  return value;
}

/** Everything in a code comes from outside this phone, so each field is validated. */
function buildTrip(raw: unknown): Trip {
  const data = list(raw);
  const members = list(data[6]).map((name) => ({ id: createId(), name: text(name, 40) }));
  check(members.length > 0);
  const memberId = (index: unknown) => members[integer(index, 0, members.length - 1)].id;
  const createdAt = integer(data[4], 0, 8.64e15);
  const firstDay = data[5];
  check(isDayKey(firstDay));

  const isFund = data[8] === 1;

  return {
    type: isFund ? 'fund' : 'shared',
    holderId: isFund ? memberId(data[9]) : null,
    id: text(data[0], 40),
    name: text(data[1], 60),
    currency: CURRENCIES[integer(data[2], 0, CURRENCIES.length - 1)].code,
    budget: integer(data[3], 0, MAX_AMOUNT),
    createdAt,
    members,
    expenses: list(data[7]).map((item, i) => {
      const e = list(item);
      const split = e[4] === 0 ? members.map((m) => m.id) : [...new Set(list(e[4]).map(memberId))];
      check(split.length > 0);
      return {
        id: createId(),
        description: text(e[0], 80),
        amount: integer(e[1], 1, MAX_AMOUNT),
        category: CATEGORIES[integer(e[2], 0, CATEGORIES.length - 1)].id,
        paidBy: memberId(e[3]),
        splitBetween: split,
        paidBack: [...new Set(list(e[7] ?? []).map(memberId))].filter((m) => split.includes(m)),
        date: shiftDay(firstDay, integer(e[5], 0, 36_500)),
        createdAt: createdAt + integer(e[6] ?? 0, 0, 1e10) * 1000 + i,
      };
    }),
    archived: false,
    isSample: false,
  };
}

/** Accepts a bare code or a whole chat message that contains one. */
export function decodeTrip(input: string): DecodeResult {
  const match = CODE_PATTERN.exec(input) ?? CODE_PATTERN.exec(input.replace(/\s+/g, ''));
  if (!match) {
    return {
      ok: false,
      error: input.includes(`${PREFIX}.`)
        ? 'This code is cut off. Copy the whole message and paste it again.'
        : "That doesn't look like a trip code. Codes start with TS1.",
    };
  }
  const [, body, sum] = match;
  if (checksum(body) !== sum) {
    return { ok: false, error: 'Part of this code is missing or changed. Ask for it again.' };
  }
  try {
    const json = LZString.decompressFromEncodedURIComponent(body);
    return { ok: true, trip: buildTrip(JSON.parse(json ?? '')) };
  } catch {
    return { ok: false, error: "This code can't be read. Ask your friend to export it again." };
  }
}
