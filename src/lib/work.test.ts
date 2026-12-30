import { describe, expect, it } from "vitest";
import { formatPeriod, latestWork, sortByNewest } from "./work";

const entry = (id: string, publishDate: string) => ({
  id,
  data: { publishDate: new Date(publishDate) },
});

const ids = (entries: { id: string }[]) => entries.map((e) => e.id);

describe("sortByNewest", () => {
  it("orders entries newest first", () => {
    const entries = [
      entry("oldest", "2019-03-01"),
      entry("newest", "2024-06-15"),
      entry("middle", "2022-01-10"),
    ];

    expect(ids(sortByNewest(entries))).toEqual(["newest", "middle", "oldest"]);
  });

  it("does not mutate the input array", () => {
    const entries = [entry("older", "2020-01-01"), entry("newer", "2023-01-01")];

    const sorted = sortByNewest(entries);

    expect(ids(entries)).toEqual(["older", "newer"]);
    expect(sorted).not.toBe(entries);
  });
});

describe("latestWork", () => {
  const entries = [
    entry("c", "2021-05-01"),
    entry("a", "2024-01-01"),
    entry("d", "2018-09-09"),
    entry("b", "2023-07-07"),
  ];

  it("returns the n most recent entries, newest first", () => {
    expect(ids(latestWork(entries, 2))).toEqual(["a", "b"]);
  });

  it("returns every entry when there are fewer than n", () => {
    expect(ids(latestWork(entries, 10))).toEqual(["a", "b", "c", "d"]);
  });
});

describe("formatPeriod", () => {
  it("formats a closed range as 'start – end'", () => {
    expect(formatPeriod(new Date("2015-07-01"), new Date("2018-01-01"))).toBe(
      "Jul 2015 – Jan 2018",
    );
  });

  it("shows 'Present' when there is no end date", () => {
    expect(formatPeriod(new Date("2018-12-01"))).toBe("Dec 2018 – Present");
  });
});
