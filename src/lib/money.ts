import type { CurrencyCode } from '@/types';

export const CURRENCIES: { code: CurrencyCode; symbol: string }[] = [
  { code: 'INR', symbol: '₹' },
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'AED', symbol: 'AED ' },
  { code: 'SGD', symbol: 'S$' },
  { code: 'THB', symbol: '฿' },
];

/** Largest amount accepted for one expense or budget: 99,99,99,999.99 */
export const MAX_AMOUNT = 99_99_99_999_99;

export function currencySymbol(code: CurrencyCode): string {
  return CURRENCIES.find((c) => c.code === code)?.symbol ?? '₹';
}

function groupDigits(digits: string, indian: boolean): string {
  if (digits.length <= 3) return digits;
  if (!indian) return digits.replace(/\B(?=(\d{3})+$)/g, ',');
  const head = digits.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ',');
  return `${head},${digits.slice(-3)}`;
}

/** 1234550 → "₹12,345.50". Whole amounts drop the decimals. */
export function formatMoney(minor: number, code: CurrencyCode): string {
  const abs = Math.abs(Math.round(minor));
  const fraction = abs % 100;
  const whole = groupDigits(String(Math.floor(abs / 100)), code === 'INR');
  const decimals = fraction === 0 ? '' : `.${String(fraction).padStart(2, '0')}`;
  return `${minor < 0 ? '-' : ''}${currencySymbol(code)}${whole}${decimals}`;
}

/** Parses keypad text into paise. Returns null when it isn't a usable amount. */
export function parseAmount(text: string): number | null {
  let value = text.replace(/\s/g, '');
  // Some keyboards only offer a comma as the decimal key: "12,5" or "12,50".
  if (!value.includes('.') && /^\d+,\d{1,2}$/.test(value)) value = value.replace(',', '.');
  value = value.replace(/,/g, '');
  if (!/^(\d+\.?\d{0,2}|\.\d{1,2})$/.test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  const minor = Number(whole || '0') * 100 + Number(fraction.padEnd(2, '0'));
  return minor <= MAX_AMOUNT ? minor : null;
}

/** Keeps an amount field to digits, separators and two decimals while typing. */
export function cleanAmountInput(text: string): string {
  const cleaned = text.replace(/[^\d.,]/g, '');
  const dot = cleaned.indexOf('.');
  if (dot === -1) return cleaned;
  return (
    cleaned.slice(0, dot + 1) +
    cleaned
      .slice(dot + 1)
      .replace(/[.,]/g, '')
      .slice(0, 2)
  );
}

/** Paise → text for an editable field ("450" or "450.50"). */
export function amountToInput(minor: number): string {
  if (minor === 0) return '';
  return minor % 100 === 0 ? String(minor / 100) : (minor / 100).toFixed(2);
}
