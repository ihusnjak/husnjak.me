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
