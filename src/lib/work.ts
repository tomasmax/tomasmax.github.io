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

/** Anything with a work id and a start/end date range (open role when `end` is missing). */
export type Tenured = { id: string; data: { start: Date; end?: Date | undefined } };

/** Whole calendar months of a role (UTC); an open role runs until `now`. At least one month. */
export function tenureMonths(start: Date, end: Date | undefined, now: Date): number {
  const to = end ?? now;
  const months =
    (to.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (to.getUTCMonth() - start.getUTCMonth());
  return Math.max(months, 1);
}

/** Each role's tenure as a share of the longest one, keyed by entry id (0 < share <= 1). */
export function tenureShares<T extends Tenured>(
  entries: readonly T[],
  now: Date = new Date(),
): Map<string, number> {
  const months = new Map(
    entries.map((e) => [e.id, tenureMonths(e.data.start, e.data.end, now)]),
  );
  const longest = Math.max(1, ...months.values());
  return new Map([...months].map(([id, m]) => [id, m / longest]));
}
