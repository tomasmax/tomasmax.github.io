import { describe, expect, it } from "vitest";
import { layoutTide, monthsBetween, TIDE_HEIGHT, TIDE_WIDTH } from "./tide";

const d = (iso: string) => new Date(iso);
const now = d("2026-11-30");

const entries = [
  { id: "old", role: "Engineer", company: "Acme", start: d("2013-02-01"), end: d("2014-12-01") },
  { id: "new", role: "Lead", company: "Beta", start: d("2018-12-01") },
];

describe("monthsBetween", () => {
  it("counts whole calendar months", () => {
    expect(monthsBetween(d("2013-02-01"), d("2014-12-01"))).toBe(22);
    expect(monthsBetween(d("2018-12-01"), d("2026-11-30"))).toBe(95);
  });
});

describe("layoutTide", () => {
  const tide = layoutTide(entries, now);

  it("makes height proportional to tenure, scaled to the longest role", () => {
    const [old, current] = tide.bumps;
    const peak = (crest: string) => Math.min(...[...crest.matchAll(/ (\d+\.\d) C?|L\d+\.\d (\d+\.\d)/g)].map((m) => Number(m[2] ?? m[1])));
    expect(peak(current!.crest)).toBeLessThan(peak(old!.crest));
    expect(current!.current).toBe(true);
    expect(old!.current).toBe(false);
  });

  it("places bumps on a time axis in order", () => {
    const [old, current] = tide.bumps;
    expect(old!.x0).toBeLessThan(old!.x1);
    expect(old!.x1).toBeLessThan(current!.x0);
    expect(current!.x1).toBeCloseTo(TIDE_WIDTH, 6);
  });

  it("labels each bump with role, company and period", () => {
    expect(tide.bumps[0]!.label).toBe("Engineer, Acme, Feb 2013 – Dec 2014");
    expect(tide.bumps[1]!.label).toBe("Lead, Beta, Dec 2018 – Present");
  });

  it("produces one year tick per calendar year, flagging every fifth", () => {
    expect(tide.years[0]!.year).toBe(2013);
    expect(tide.years.at(-1)!.year).toBe(2026);
    expect(tide.years.find((y) => y.year === 2015)!.major).toBe(true);
    expect(tide.years.find((y) => y.year === 2014)!.major).toBe(false);
  });

  it("keeps all paths inside the viewBox", () => {
    for (const bump of tide.bumps) {
      expect(bump.area).toContain(`${TIDE_HEIGHT - 1}`);
    }
  });

  it("returns an empty chart without entries", () => {
    expect(layoutTide([], now)).toEqual({ bumps: [], years: [], maxMonths: 0 });
  });
});
