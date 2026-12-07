/**
 * Featured projects first, then by `order` (unset sorts last). Equal keys keep collection order.
 * Used by the Projects page and Home, so "Detail 1, Detail 2" is the same list in both places.
 */
export function sortProjects<T extends { data: { featured: boolean; order?: number } }>(
  projects: readonly T[],
): T[] {
  return [...projects].sort(
    (a, b) =>
      Number(b.data.featured) - Number(a.data.featured) ||
      (a.data.order ?? 99) - (b.data.order ?? 99),
  );
}

/**
 * The newest `limit` projects, by `date` (ISO strings, undated last). Ties keep the
 * `sortProjects` order, so the result is stable.
 */
export function newestProjects<
  T extends { data: { featured: boolean; order?: number; date?: string } },
>(projects: readonly T[], limit: number): T[] {
  return sortProjects(projects)
    .sort((a, b) => (b.data.date ?? '').localeCompare(a.data.date ?? ''))
    .slice(0, limit);
}
