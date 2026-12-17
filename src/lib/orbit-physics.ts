export const CHANNELS = ["x", "y", "z", "rx", "ry", "rz", "s", "o", "open"] as const;
export type Channel = (typeof CHANNELS)[number];
export type Pose = Record<Channel, number>;

export const STIFFNESS: Pose = { x: 120, y: 120, z: 140, rx: 160, ry: 160, rz: 120, s: 170, o: 90, open: 110 };
export const DAMPING: Pose = { x: 17, y: 17, z: 20, rx: 18, ry: 18, rz: 15, s: 21, o: 19, open: 20 };

export function makePose(values: Partial<Pose> = {}): Pose {
  return { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 1, open: 0, ...values };
}

/** Semi-implicit Euler springs; mutates `p` and `v`. dt is capped so a background tab cannot explode. */
export function stepSpring(p: Pose, v: Pose, target: Pose, dt: number, substeps = 4): void {
  const h = Math.min(Math.max(dt, 0), 0.033) / substeps;
  for (let step = 0; step < substeps; step++) {
    for (const ch of CHANNELS) {
      const a = STIFFNESS[ch] * (target[ch] - p[ch]) - DAMPING[ch] * v[ch];
      v[ch] += a * h;
      p[ch] += v[ch] * h;
    }
  }
}

export interface Point {
  x: number;
  y: number;
}

export interface Ring {
  points: Point[];
  cum: number[];
  total: number;
  cx: number;
  cy: number;
}

/**
 * Superellipse (rounded rectangle for exponent .5) sampled densely, then indexed by
 * cumulative arc length so items placed at equal `u` steps are evenly spaced on screen.
 */
export function buildRing(cx: number, cy: number, rx: number, ry: number, samples = 720, exponent = 0.5): Ring {
  const points: Point[] = [];
  for (let i = 0; i < samples; i++) {
    const t = (i / samples) * Math.PI * 2 - Math.PI / 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    points.push({
      x: cx + rx * Math.sign(c) * Math.abs(c) ** exponent,
      y: cy + ry * Math.sign(s) * Math.abs(s) ** exponent,
    });
  }
  const cum = [0];
  let total = 0;
  for (let i = 1; i <= samples; i++) {
    const a = points[i - 1];
    const b = points[i % samples];
    if (a && b) total += Math.hypot(b.x - a.x, b.y - a.y);
    cum.push(total);
  }
  return { points, cum, total, cx, cy };
}

/** Point at normalised arc length `u` (wraps any real number into [0, 1)). */
export function pointAt(ring: Ring, u: number): Point {
  const wrapped = ((u % 1) + 1) % 1;
  const target = wrapped * ring.total;
  let lo = 0;
  let hi = ring.cum.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((ring.cum[mid] ?? 0) < target) lo = mid + 1;
    else hi = mid;
  }
  const i = Math.max(1, lo);
  const n = ring.points.length;
  const a = ring.points[(i - 1) % n];
  const b = ring.points[i % n];
  const c0 = ring.cum[i - 1] ?? 0;
  const c1 = ring.cum[i] ?? c0;
  if (!a || !b) return { x: ring.cx, y: ring.cy };
  const f = c1 > c0 ? (target - c0) / (c1 - c0) : 0;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}

/** Centre of cell `index` in a grid of `count` items, centred on (cx, cy); the last row is centred too. */
export function gridSlot(
  index: number,
  count: number,
  cols: number,
  cx: number,
  cy: number,
  cellW: number,
  cellH: number,
): Point {
  const rows = Math.ceil(count / cols);
  const row = Math.floor(index / cols);
  const col = index % cols;
  const inRow = row === rows - 1 ? count - row * cols : cols;
  return {
    x: cx + (col - (inRow - 1) / 2) * cellW,
    y: cy + (row - (rows - 1) / 2) * cellH,
  };
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
