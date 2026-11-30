// Ordering for the CV lists. No imports, so Node can run the tests on this file directly.
// Dates are plain strings in the content files ("Feb 2023", "2007", or a TODO(hus) placeholder).

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** "Feb 2023" -> months since year 0, "2007" -> January of that year, anything else -> null. */
export function startKey(value: string): number | null {
  const text = value.trim();
  const year = /^(\d{4})$/.exec(text);
  if (year) return Number(year[1]) * 12;
  const monthYear = /^([A-Za-z]{3})[a-z]*\.? (\d{4})$/.exec(text);
  if (!monthYear) return null;
  const month = MONTHS.indexOf(monthYear[1].toLowerCase());
  return month === -1 ? null : Number(monthYear[2]) * 12 + month;
}

/**
 * Newest start date first, whatever the order in the content file. Equal dates keep file order.
 * A start that is not a date (a TODO placeholder) counts as newest, so unfinished entries stay
 * visible at the top.
 */
export function sortNewestFirst<T extends { start: string }>(items: readonly T[]): T[] {
  const key = (item: T) => startKey(item.start) ?? Number.POSITIVE_INFINITY;
  return [...items].sort((a, b) => key(b) - key(a));
}

/** Drawing convention: the newest sheet carries the highest revision letter (A = oldest). */
export function revisionLetter(index: number, total: number): string {
  if (total > 26) throw new Error('Revision letters only go up to Z');
  return String.fromCharCode(65 + total - 1 - index);
}
