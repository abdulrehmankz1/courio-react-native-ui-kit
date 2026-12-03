import { convertMoney, MINUTE_MS, nowIso, zoneOffsetMin, type Currency, type Transaction } from '@/services';

export type StatementPeriod = { id: string; label: string; start: number; end: number };

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Offset in minutes east of UTC at an instant; injectable so tests can check other time zones.
export type ZoneOffset = (at: number) => number;

// First instant of a calendar month on the wall clock of the given zone (months may overflow: -1 is December).
function monthStart(year: number, month: number, offset: ZoneOffset): number {
  const wall = Date.UTC(year, month, 1);
  const first = wall - offset(wall) * MINUTE_MS;
  const second = wall - offset(first) * MINUTE_MS;
  return second;
}

export function buildPeriods(now: string = nowIso(), months = 4, offset: ZoneOffset = zoneOffsetMin): StatementPeriod[] {
  const at = Date.parse(now);
  const anchor = new Date(at + offset(at) * MINUTE_MS);
  return Array.from({ length: months }, (_, i) => {
    const year = anchor.getUTCFullYear();
    const month = anchor.getUTCMonth() - i;
    const first = new Date(Date.UTC(year, month, 1));
    return {
      id: first.getUTCFullYear() + '-' + (first.getUTCMonth() + 1),
      label: MONTHS[first.getUTCMonth()] + ' ' + first.getUTCFullYear(),
      start: monthStart(year, month, offset),
      end: monthStart(year, month + 1, offset),
    };
  });
}

export const inPeriod = (tx: Transaction, p: StatementPeriod) => {
  const t = Date.parse(tx.at);
  return t >= p.start && t < p.end;
};

export function summarize(transactions: readonly Transaction[], currency: Currency = 'USD') {
  let moneyIn = 0;
  let moneyOut = 0;
  for (const tx of transactions) {
    if (tx.status !== 'completed') continue;
    const value = convertMoney(tx.amount, currency).amount;
    if (tx.direction === 'in') moneyIn += value;
    else moneyOut += value;
  }
  return { moneyIn, moneyOut, net: moneyIn - moneyOut, count: transactions.length };
}

export const fileName = (p: StatementPeriod, format: 'pdf' | 'csv' | 'png') => `courio-statement-${p.id}.${format}`;

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function periodRange(p: StatementPeriod, offset: ZoneOffset = zoneOffsetMin) {
  const a = new Date(p.start + offset(p.start) * MINUTE_MS);
  const b = new Date(p.end - 1 + offset(p.end - 1) * MINUTE_MS);
  return `${a.getUTCDate()} ${SHORT[a.getUTCMonth()]} – ${b.getUTCDate()} ${SHORT[b.getUTCMonth()]} ${b.getUTCFullYear()}`;
}
