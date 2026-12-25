import { formatDay, formatTime } from '@/lib/dates';
import { explainTrip, holderName } from '@/lib/explain';
import { formatMoney } from '@/lib/money';
import { balancesAfter, byTime, payBacks, summarizePeople, totalSpent } from '@/lib/shares';
import type { Trip } from '@/types';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

type Column = { title: string; money?: boolean };

/** Cells are escaped here, so callers pass plain text. */
function table(columns: Column[], rows: string[][], total?: string[]): string {
  const row = (cells: string[], tag: 'td' | 'th') =>
    `<tr>${cells
      .map((c, i) => `<${tag}${columns[i].money ? ' class="money"' : ''}>${escapeHtml(c)}</${tag}>`)
      .join('')}</tr>`;
  const titles = columns.map((c) => c.title);
  return `<table>
    <thead>${row(titles, 'th')}</thead>
    <tbody>${rows.map((r) => row(r, 'td')).join('')}</tbody>
    ${total ? `<tfoot>${row(total, 'td')}</tfoot>` : ''}
  </table>`;
}

/** A complete, printable copy of a trip. */
export function buildReport(trip: Trip): string {
  const isFund = trip.type === 'fund';
  const spent = totalSpent(trip.expenses);
  const money = (amount: number) => formatMoney(amount, trip.currency);
  const nameOf = (id: string) => trip.members.find((m) => m.id === id)?.name ?? 'Someone';
  const expenses = [...trip.expenses].sort(byTime);
  const balances = balancesAfter(trip);
  const left = trip.budget - spent;

  const figures: [string, string][] = [['Spent', money(spent)]];
  if (trip.budget > 0) {
    figures.unshift([isFund ? 'Collected' : 'Budget', money(trip.budget)]);
    figures.push([left < 0 ? 'Over' : 'Left', money(Math.abs(left))]);
  }

  const rows = expenses.map((e) => {
    const time = formatTime(e.createdAt, e.date);
    const when = time ? `${formatDay(e.date)}, ${time}` : formatDay(e.date);
    if (isFund) {
      return [when, e.description, money(e.amount), money(balances.get(e.id) ?? 0)];
    }
    const split =
      e.splitBetween.length === trip.members.length
        ? 'Everyone'
        : e.splitBetween.map(nameOf).join(', ');
    const people = payBacks(e);
    const back = people.filter((p) => p.paidBack);
    let paidBack = back.map((p) => nameOf(p.memberId)).join(', ') || '-';
    if (people.length > 0 && back.length === people.length) paidBack = 'Everyone';
    return [when, e.description, nameOf(e.paidBy), split, paidBack, money(e.amount)];
  });
  const expenseTable = isFund
    ? table(
        [
          { title: 'When' },
          { title: 'What and where' },
          { title: 'Amount', money: true },
          { title: 'Left after', money: true },
        ],
        rows,
        ['Total', '', money(spent), money(left)],
      )
    : table(
        [
          { title: 'When' },
          { title: 'What and where' },
          { title: 'Paid by' },
          { title: 'Shared by' },
          { title: 'Paid back' },
          { title: 'Amount', money: true },
        ],
        rows,
        ['Total', '', '', '', '', money(spent)],
      );

  const peopleTable = table(
    [
      { title: 'Name' },
      { title: 'Paid', money: true },
      { title: 'Got back', money: true },
      { title: 'Gave', money: true },
      { title: 'Cost so far', money: true },
    ],
    summarizePeople(trip).map((p) => [
      nameOf(p.memberId),
      money(p.paid),
      money(p.gotBack),
      money(p.gave),
      money(p.cost),
    ]),
    ['Total', '', '', '', money(spent)],
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(trip.name)}</title>
<style>
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; color: #16181D; font: 12px/1.45 -apple-system, Roboto, 'Segoe UI', sans-serif; }
  header { padding: 18px 20px; border-radius: 12px; background: #FFC629; }
  h1 { margin: 0 0 4px; font-size: 24px; line-height: 1.2; overflow-wrap: anywhere; }
  h2 { margin: 24px 0 8px; font-size: 16px; break-after: avoid; }
  p { margin: 0; }
  .figures { display: flex; gap: 36px; margin: 18px 0 10px; }
  .figures span { display: block; color: #5F6670; }
  .figures b { font-size: 20px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 7px 8px 7px 0; text-align: left; vertical-align: top; overflow-wrap: anywhere; border-bottom: 1px solid #D5D9D1; }
  th { color: #5F6670; font-weight: 600; }
  tr { break-inside: avoid; }
  tfoot { display: table-row-group; }
  tfoot td { font-weight: 700; border-bottom: 0; }
  .money { padding-right: 0; padding-left: 12px; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
</style>
</head>
<body>
  <header>
    <h1>${escapeHtml(trip.name)}</h1>
    <p>${escapeHtml(trip.members.map((m) => m.name).join(', '))}</p>
    ${isFund ? `<p>${escapeHtml(holderName(trip))} pays for everyone</p>` : ''}
  </header>
  <div class="figures">
    ${figures.map(([label, value]) => `<div><span>${label}</span><b>${escapeHtml(value)}</b></div>`).join('')}
  </div>
  <p>${escapeHtml(explainTrip(trip))}</p>
  <h2>Expenses</h2>
  ${expenses.length > 0 ? expenseTable : '<p>Nothing added yet.</p>'}
  ${!isFund && expenses.length > 0 ? `<h2>Each person’s cost so far</h2>${peopleTable}` : ''}
</body>
</html>`;
}

/** "Ooty weekend.pdf", keeping letters of any language but nothing a file system dislikes. */
export function reportFileName(trip: Trip): string {
  const name = trip.name
    .replace(/[^\p{L}\p{M}\p{N} _-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return `${name || 'Trip'}.pdf`;
}
