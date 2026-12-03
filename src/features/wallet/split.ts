export function splitAmount(total: number, people: number): number[] {
  if (people <= 0) return [];
  const cents = Math.round(total * 100);
  const base = Math.floor(cents / people);
  const remainder = cents - base * people;
  return Array.from({ length: people }, (_, i) => (base + (i < remainder ? 1 : 0)) / 100);
}

export { sanitizeAmount } from '@/components';
