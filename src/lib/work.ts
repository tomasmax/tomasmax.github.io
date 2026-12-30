// Structural type: any work entry with a publishDate, so the helpers stay
// independent of astro:content and are easy to test with plain objects.
export type Dated = { data: { publishDate: Date } };

export function sortByNewest<T extends Dated>(entries: readonly T[]): T[] {
  return entries.toSorted(
    (a, b) => b.data.publishDate.valueOf() - a.data.publishDate.valueOf(),
  );
}

export function latestWork<T extends Dated>(entries: readonly T[], n: number): T[] {
  return sortByNewest(entries).slice(0, n);
}

// Work dates are calendar months stored as UTC midnight, so format in UTC to
// avoid showing the previous month in negative-offset time zones.
const monthYear = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "Dec 2018 – Present" for an open role, "Jul 2015 – Jan 2018" for a closed one. */
export function formatPeriod(start: Date, end?: Date): string {
  return `${monthYear.format(start)} – ${end ? monthYear.format(end) : "Present"}`;
}
