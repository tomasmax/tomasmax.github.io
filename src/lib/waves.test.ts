import { describe, expect, it } from "vitest";
import { CYCLE_MS, makeRidges, ridgePath, ridgeY, SWELL_HEIGHT, SWELL_WIDTH } from "./waves";

describe("makeRidges", () => {
  it("is deterministic for the same seed", () => {
    expect(makeRidges()).toEqual(makeRidges());
  });

  it("makes lower lines taller and more opaque than upper ones", () => {
    const ridges = makeRidges();
    const top = ridges[0]!;
    const bottom = ridges[ridges.length - 1]!;
    expect(bottom.amp).toBeGreaterThan(top.amp);
    expect(bottom.opacity).toBeGreaterThan(top.opacity);
    expect(bottom.base).toBeLessThanOrEqual(SWELL_HEIGHT);
  });
});

describe("ridgeY", () => {
  const [ridge] = makeRidges();

  it("loops seamlessly after one drift cycle", () => {
    for (const x of [0, 310, 800, SWELL_WIDTH]) {
      expect(ridgeY(ridge!, x, 0)).toBeCloseTo(ridgeY(ridge!, x, 2 * Math.PI), 6);
    }
    expect(CYCLE_MS).toBe(60_000);
  });

  it("bulges toward a nearby pointer", () => {
    const flat = ridgeY(ridge!, 800, 0);
    const pushed = ridgeY(ridge!, 800, 0, { x: 800, y: flat, strength: 1 });
    expect(pushed).toBeLessThan(flat);
  });
});

describe("ridgePath", () => {
  it("returns a closed-form path starting with a move command", () => {
    const d = ridgePath(makeRidges()[0]!, 0);
    expect(d.startsWith("M0.0 ")).toBe(true);
    expect(d).toContain("C");
  });
});
