// Revision table for the home page, built from the case studies' dates. No imports, so Node can
// run the tests on this file directly.

export interface RevisionSource {
  title: string;
  /** Only an ISO date (YYYY-MM-DD) counts; a TODO placeholder or a missing date is skipped. */
  date?: string;
  order?: number;
}

export interface Revision {
  rev: string;
  date: string;
  description: string;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** 0 -> A, 25 -> Z, 26 -> AA, like drawing revision letters. */
export function revisionLetter(index: number): string {
  const letter = (n: number) => String.fromCharCode(65 + n);
  return index < 26 ? letter(index) : letter(Math.floor(index / 26) - 1) + letter(index % 26);
}

/**
 * The fixed first issue plus one entry per dated case study, lettered oldest first (A, B, ...),
 * then the newest `limit` entries, newest first. Equal dates fall back to the project's `order`.
 */
export function buildRevisions(
  projects: readonly RevisionSource[],
  first: { date: string; description: string },
  limit = 3,
): Revision[] {
  const entries = [
    { date: first.date, description: first.description, order: -1 },
    ...projects
      .filter((p) => p.date !== undefined && ISO_DATE.test(p.date))
      .map((p) => ({ date: p.date as string, description: p.title, order: p.order ?? 99 })),
  ];
  entries.sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order);
  return entries
    .map((e, i) => ({ rev: revisionLetter(i), date: e.date, description: e.description }))
    .reverse()
    .slice(0, limit);
}
