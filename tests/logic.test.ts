import assert from 'node:assert/strict';
import { test } from 'node:test';

import { budgetHealth } from '@/lib/budget';
import { explainTrip } from '@/lib/explain';
import { cleanAmountInput, formatMoney, parseAmount } from '@/lib/money';
import { joinDescription, splitDescription } from '@/lib/picks';
import { buildReport, reportFileName } from '@/lib/report';
import { createSampleTrips } from '@/lib/sample';
import {
  balancesAfter,
  payBacks,
  personExpenses,
  sharesChanged,
  splitEvenly,
  summarizePeople,
  totalSpent,
} from '@/lib/shares';
import { buildSummary, groupByDay } from '@/lib/summary';
import { decodeTrip, encodeTrip } from '@/lib/tripCode';
import type { Trip } from '@/types';

const [fundSample, sharedSample] = createSampleTrips();

test('money formats with Indian grouping and parses keypad input', () => {
  assert.equal(formatMoney(1234567_50, 'INR'), '₹12,34,567.50');
  assert.equal(formatMoney(1234567_00, 'USD'), '$1,234,567');
  assert.equal(formatMoney(-450_00, 'INR'), '-₹450');
  assert.equal(formatMoney(0, 'INR'), '₹0');
  assert.equal(parseAmount('1,200.5'), 1200_50);
  assert.equal(parseAmount('12,34,567'), 1234567_00);
  assert.equal(parseAmount('12,50'), 12_50);
  assert.equal(parseAmount('.5'), 50);
  assert.equal(parseAmount('19.99'), 1999);
  for (const bad of ['', '.', 'abc', '1.2.3', '99999999999']) assert.equal(parseAmount(bad), null);
  assert.equal(cleanAmountInput('₹12.345.6'), '12.34');
});

test('splits never lose a paisa', () => {
  assert.deepEqual(splitEvenly(100_00, 3), [3334, 3333, 3333]);
  for (let amount = 1; amount < 200; amount++) {
    for (let n = 1; n < 9; n++) {
      assert.equal(
        splitEvenly(amount, n).reduce((a, b) => a + b, 0),
        amount,
      );
    }
  }
});

test('trip codes round-trip and reject damage', () => {
  for (const sample of [fundSample, sharedSample]) {
    const trip = { ...sample, name: 'Goa 🌴 "weekend"' };
    const code = encodeTrip(trip);
    const decoded = decodeTrip(`Hey import this:\n${code}\nsee you`);
    assert.ok(decoded.ok);
    assert.equal(decoded.trip.id, trip.id);
    assert.equal(decoded.trip.type, trip.type);
    assert.equal(buildSummary(decoded.trip), buildSummary(trip));
    assert.equal(encodeTrip(decoded.trip), code);
    assert.ok(decodeTrip(code.replace(/(.{60})/g, '$1\n')).ok);
  }

  const code = encodeTrip(sharedSample);
  const swapped = code.slice(0, 30) + (code[30] === 'A' ? 'B' : 'A') + code.slice(31);
  for (const bad of ['', 'hello', code.slice(0, -10), swapped, 'TS1.abc.0000000']) {
    assert.equal(decodeTrip(bad).ok, false);
  }
});

test('budget colours follow the thresholds', () => {
  assert.equal(budgetHealth(7499, 10000).level, 'healthy');
  assert.equal(budgetHealth(7500, 10000).level, 'warning');
  assert.equal(budgetHealth(9500, 10000).level, 'warning');
  assert.equal(budgetHealth(9501, 10000).level, 'danger');
  assert.equal(budgetHealth(10001, 10000).label, 'Over budget');
  assert.equal(budgetHealth(500, 0).level, 'none');
});

test('history is grouped newest day first', () => {
  const days = groupByDay(fundSample.expenses).map((d) => d.date);
  assert.deepEqual(days, [...days].sort().reverse());
  assert.equal(days.length, 3);
});

test('each cost is the money really out of pocket, and follows the ticks', () => {
  const [me, a, b, c, d] = ['Me', 'A', 'B', 'C', 'D'];
  const breakfast = (paidBack: string[]): Trip => ({
    ...sharedSample,
    members: [me, a, b, c, d].map((id) => ({ id, name: id })),
    expenses: [
      {
        ...sharedSample.expenses[0],
        amount: 1000_00,
        paidBy: me,
        splitBetween: [me, a, b, c, d],
        paidBack,
      },
    ],
  });
  const costs = (paidBack: string[]) =>
    summarizePeople(breakfast(paidBack)).map((p) => p.cost / 100);
  assert.deepEqual(costs([]), [1000, 0, 0, 0, 0]);
  assert.deepEqual(costs([a]), [800, 200, 0, 0, 0]);
  assert.deepEqual(costs([a, b, c]), [400, 200, 200, 200, 0]);
  assert.deepEqual(costs([a, b, c, d]), [200, 200, 200, 200, 200]);
});

test('costs add up to the trip total', () => {
  const people = summarizePeople(sharedSample);
  assert.deepEqual(
    people.map((p) => p.cost / 100),
    [2640, 100, 1200, 1300, 220],
  );
  const total = totalSpent(sharedSample.expenses);
  assert.equal(
    people.reduce((sum, p) => sum + p.cost, 0),
    total,
  );
  for (const p of people) {
    const rows = personExpenses(sharedSample, p.memberId);
    assert.equal(
      rows.reduce((sum, r) => sum + r.cost, 0),
      p.cost,
    );
    assert.equal(p.paid - p.gotBack + p.gave, p.cost);
  }
  // Amit skipped coffee, so it is not in his list.
  assert.equal(personExpenses(sharedSample, people[2].memberId).length, 4);
  assert.equal(
    explainTrip(sharedSample),
    'The trip has cost about ₹1,092 per person so far, with ₹408 each left.',
  );
});

test('one person pays: the balance runs down like a passbook', () => {
  const balances = [...balancesAfter(fundSample).values()];
  assert.equal(balances[0], 17520_00);
  assert.equal(balances.at(-1), fundSample.budget - totalSpent(fundSample.expenses));
  assert.equal(
    explainTrip(fundSample),
    '4 people gave ₹5,000 each. About ₹1,365 per person is left.',
  );
  const over = { ...fundSample, budget: 10000_00 };
  assert.match(explainTrip(over), /Rahul has spent ₹4,540 more than that/);
});

test('nothing shared says who owes whom', () => {
  for (const trip of [fundSample, sharedSample]) {
    assert.doesNotMatch(buildSummary(trip), /owe|pays whom|gets back/i);
  }
});

test('expense names survive a round trip through the edit form', () => {
  for (const [label, note, saved] of [
    ['Lunch', '', 'Lunch'],
    ['Lunch', ' Hotel Nahar ', 'Lunch: Hotel Nahar'],
    [null, 'Boat ride', 'Boat ride'],
  ] as const) {
    assert.equal(joinDescription(label, note), saved);
    assert.deepEqual(splitDescription(saved), { label, note: note.trim() });
  }
});

test('PDF report holds every expense and treats names as plain text', () => {
  for (const sample of [fundSample, sharedSample]) {
    const html = buildReport(sample);
    for (const e of sample.expenses) assert.ok(html.includes(e.description));
    assert.ok(html.includes(formatMoney(totalSpent(sample.expenses), 'INR')));
  }
  const html = buildReport({ ...sharedSample, name: '<script>x</script> & co' });
  assert.ok(!html.includes('<script>'));
  assert.equal(
    reportFileName({ ...sharedSample, name: 'Ooty / Coorg: day 1?' }),
    'Ooty Coorg day 1.pdf',
  );
  assert.equal(reportFileName({ ...sharedSample, name: 'ಊಟಿ ಪ್ರವಾಸ' }), 'ಊಟಿ ಪ್ರವಾಸ.pdf');
  assert.equal(reportFileName({ ...sharedSample, name: '🌴' }), 'Trip.pdf');
});

test('paying back: ticks per person, never for the payer', () => {
  const [tickets, breakfast, , , coffee] = sharedSample.expenses;
  const [rahul, priya, amit, sneha, kiran] = sharedSample.members.map((m) => m.id);
  assert.deepEqual(
    payBacks(breakfast).map((p) => [p.memberId, p.share, p.paidBack]),
    [rahul, amit, sneha, kiran].map((id) => [id, 100_00, true]),
  );
  assert.ok(payBacks(tickets).every((p) => !p.paidBack && p.share === 500_00));
  assert.deepEqual(
    payBacks(coffee).map((p) => [p.memberId, p.paidBack]),
    [
      [rahul, true],
      [priya, false],
      [sneha, false],
    ],
  );
  // Someone who paid without taking part gets the whole amount back.
  const outside = { ...breakfast, splitBetween: [rahul, amit] };
  assert.equal(
    payBacks(outside).reduce((sum, p) => sum + p.share, 0),
    breakfast.amount,
  );

  assert.equal(sharesChanged(breakfast, { ...breakfast }), false);
  assert.equal(sharesChanged(breakfast, { ...breakfast, amount: 600_00 }), true);

  const decoded = decodeTrip(encodeTrip(sharedSample));
  assert.ok(decoded.ok);
  assert.deepEqual(
    decoded.trip.expenses.map((e) => e.paidBack.length),
    sharedSample.expenses.map((e) => e.paidBack.length),
  );
  assert.match(buildSummary(sharedSample), /Paid back: Rahul, Amit, Sneha, Kiran/);
});
