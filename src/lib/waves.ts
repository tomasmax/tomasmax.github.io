// Swell ridgelines: smooth horizontal lines built from a sum of sines with
// per-line seeded parameters. Pure functions so the server can render the
// first frame and the client loop can keep animating with the same geometry.

export const SWELL_WIDTH = 1600;
export const SWELL_HEIGHT = 1000;
export const RIDGE_COUNT = 40;
/** Length of one full drift cycle. Every drift multiplier is an integer, so the wave loops seamlessly. */
export const CYCLE_MS = 60_000;

const SEED = 20261130;
const STEP = 40;

export interface Ridge {
  base: number;
  amp: number;
  opacity: number;
  f1: number;
  f2: number;
  f3: number;
  p1: number;
  p2: number;
  p3: number;
  m1: number;
  m2: number;
  m3: number;
}

export interface Pointer {
  x: number;
  y: number;
  strength: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lines are ordered top (0) to bottom (1). Lower lines are taller and more opaque. */
export function makeRidges(count = RIDGE_COUNT, seed = SEED): Ridge[] {
  const rnd = mulberry32(seed);
  const pick = (options: number[]) => options[Math.floor(rnd() * options.length)] ?? options[0]!;
  return Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0 : i / (count - 1);
    return {
      base: 90 + t * 900 + (rnd() - 0.5) * 12,
      amp: (10 + 80 * Math.pow(t, 1.5)) * (0.8 + 0.4 * rnd()),
      opacity: 0.35 + 0.35 * t,
      f1: (2 * Math.PI * (1.6 + rnd() * 0.8)) / SWELL_WIDTH,
      f2: (2 * Math.PI * (3.6 + rnd() * 1.6)) / SWELL_WIDTH,
      f3: (2 * Math.PI * (7 + rnd() * 3)) / SWELL_WIDTH,
      p1: rnd() * 2 * Math.PI,
      p2: rnd() * 2 * Math.PI,
      p3: rnd() * 2 * Math.PI,
      m1: pick([1, 2]),
      m2: pick([-1, 1, 2]),
      m3: pick([-2, -1, 1]),
    };
  });
}

/** Vertical position of a ridge at x. `theta` is the drift phase in radians. */
export function ridgeY(r: Ridge, x: number, theta = 0, pointer?: Pointer): number {
  let y =
    r.base +
    r.amp *
      (0.55 * Math.sin(r.f1 * x + r.p1 + r.m1 * theta) +
        0.3 * Math.sin(r.f2 * x + r.p2 + r.m2 * theta) +
        0.15 * Math.sin(r.f3 * x + r.p3 + r.m3 * theta));
  if (pointer && pointer.strength > 0) {
    // Gentle bulge toward the pointer: a Gaussian falloff pushes the line up.
    const dx = x - pointer.x;
    const dy = y - pointer.y;
    y -= pointer.strength * 70 * Math.exp(-(dx * dx + dy * dy) / (2 * 200 * 200));
  }
  return y;
}

const fmt = (n: number) => n.toFixed(1);

/** Catmull-Rom through the points, expressed as cubic Bezier segments. */
export function smoothPath(pts: readonly [number, number][]): string {
  const first = pts[0];
  if (!first) return "";
  let d = `M${fmt(first[0])} ${fmt(first[1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p0 = pts[i - 1] ?? p1;
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${fmt(c1x)} ${fmt(c1y)} ${fmt(c2x)} ${fmt(c2y)} ${fmt(p2[0])} ${fmt(p2[1])}`;
  }
  return d;
}

export function ridgePath(r: Ridge, theta = 0, pointer?: Pointer): string {
  const pts: [number, number][] = [];
  for (let x = 0; x <= SWELL_WIDTH; x += STEP) {
    pts.push([x, ridgeY(r, x, theta, pointer)]);
  }
  return smoothPath(pts);
}
