/**
 * Sheet numbering for the title block. The nav pages come first, in nav order; the case studies
 * follow, in the order of the Projects page. Pages outside both lists (e.g. 404) have no number.
 */
export function sheetNumbering(navPaths: readonly string[], projectIds: readonly string[]) {
  const clean = (path: string) => (path.length > 1 ? path.replace(/\/$/, '') : path);
  const paths = [...navPaths, ...projectIds.map((id) => `/projects/${id}`)].map(clean);
  return {
    total: paths.length,
    /** 1-based sheet number for a path (trailing slash ignored), or undefined. */
    sheetOf(path: string): number | undefined {
      const i = paths.indexOf(clean(path));
      return i >= 0 ? i + 1 : undefined;
    },
  };
}
