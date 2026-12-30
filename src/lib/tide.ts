// Geometry for the experience "tide chart". Each job is one wave bump:
// horizontal extent = its duration on a shared time axis, height = its tenure
// in months (relative to the longest tenure). Pure functions, no DOM.

import { formatPeriod } from "./work";

export const TIDE_WIDTH = 1000;
export const TIDE_HEIGHT = 200;
const PEAK_SAMPLES = 40;

export interface TideEntry {
  id: string;
  role: string;
  company: string;
  start: Date;
  end?: Date | undefined;
}

export interface Bump {
  id: string;
  label: string;
  current: boolean;
  x0: number;
  x1: number;
  /** Stroke path along the wave crest (no baseline). */
  crest: string;
  /** Closed area used as the click/focus target. */
  area: string;
}

export interface YearTick {
  year: number;
  /** Position as a percentage of the plot width. */
  pct: number;
  /** Every fifth year: the only labels shown on narrow screens. */
  major: boolean;
}

export interface Tide {
  bumps: Bump[];
  years: YearTick[];
  /** Months of tenure for the longest role. */
  maxMonths: number;
}

const BASE = TIDE_HEIGHT - 1;

/** Whole calendar months between two UTC dates (work dates are UTC month starts). */
export function monthsBetween(from: Date, to: Date): number {
  return (
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 +
    (to.getUTCMonth() - from.getUTCMonth())
  );
}

const f = (n: number) => n.toFixed(1);

function wave(x0: number, x1: number, height: number): string {
  const pts: string[] = [];
  for (let i = 0; i <= PEAK_SAMPLES; i++) {
    const u = i / PEAK_SAMPLES;
    const x = x0 + (x1 - x0) * u;
    const y = BASE - height * Math.sin(Math.PI * u);
    pts.push(`${i === 0 ? "M" : "L"}${f(x)} ${f(y)}`);
  }
  return pts.join("");
}

export function layoutTide(entries: readonly TideEntry[], now: Date): Tide {
  if (entries.length === 0) return { bumps: [], years: [], maxMonths: 0 };

  const ends = entries.map((e) => e.end ?? now);
  const t0 = Date.UTC(Math.min(...entries.map((e) => e.start.getUTCFullYear())), 0, 1);
  const t1 = now.valueOf();
  const span = t1 - t0;
  const xOf = (t: number) => ((t - t0) / span) * TIDE_WIDTH;

  const tenures = entries.map((e, i) => Math.max(1, monthsBetween(e.start, ends[i]!)));
  const maxMonths = Math.max(...tenures);
  const maxHeight = BASE - 6;

  const bumps: Bump[] = entries.map((e, i) => {
    const x0 = xOf(e.start.valueOf());
    const x1 = xOf(ends[i]!.valueOf());
    const height = (tenures[i]! / maxMonths) * maxHeight;
    const crest = wave(x0, x1, height);
    return {
      id: e.id,
      label: `${e.role}, ${e.company}, ${formatPeriod(e.start, e.end)}`,
      current: e.end === undefined,
      x0,
      x1,
      crest,
      area: `${crest}L${f(x1)} ${BASE}L${f(x0)} ${BASE}Z`,
    };
  });

  const firstYear = new Date(t0).getUTCFullYear();
  const lastYear = now.getUTCFullYear();
  const years: YearTick[] = [];
  for (let year = firstYear; year <= lastYear; year++) {
    years.push({
      year,
      pct: (xOf(Date.UTC(year, 0, 1)) / TIDE_WIDTH) * 100,
      major: year % 5 === 0,
    });
  }

  return { bumps, years, maxMonths };
}
