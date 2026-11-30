// Structural type: any work entry with a publishDate, so the helpers stay
// independent of astro:content and are easy to test with plain objects.
export type Dated = { data: { publishDate: Date } };

export function sortByNewest<T extends Dated>(entries: readonly T[]): T[] {
  return [...entries].sort(
    (a, b) => b.data.publishDate.valueOf() - a.data.publishDate.valueOf(),
  );
}

export function latestWork<T extends Dated>(entries: readonly T[], n: number): T[] {
  return sortByNewest(entries).slice(0, n);
}
