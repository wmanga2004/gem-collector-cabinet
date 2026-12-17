import { describe, expect, it } from "vitest";
import { buildRing, gridSlot, makePose, pointAt, stepSpring } from "../lib/orbit-physics";

describe("orbit physics", () => {
  it("springs settle on their target", () => {
    const p = makePose();
    const v = makePose({ s: 0, o: 0 });
    const target = makePose({ x: 300, y: -120, rz: 45, open: 0.92 });
    for (let i = 0; i < 400; i++) stepSpring(p, v, target, 1 / 60);
    expect(p.x).toBeCloseTo(300, 1);
    expect(p.y).toBeCloseTo(-120, 1);
    expect(p.open).toBeCloseTo(0.92, 2);
  });

  it("caps huge frame gaps so springs stay stable", () => {
    const p = makePose();
    const v = makePose({ s: 0, o: 0 });
    stepSpring(p, v, makePose({ x: 100 }), 10);
    expect(Number.isFinite(p.x)).toBe(true);
    expect(Math.abs(p.x)).toBeLessThan(100);
  });

  it("spaces ring points evenly by arc length", () => {
    const ring = buildRing(500, 400, 420, 300);
    const steps = 12;
    const gaps: number[] = [];
    for (let k = 0; k < steps; k++) {
      const a = pointAt(ring, k / steps);
      const b = pointAt(ring, (k + 1) / steps);
      gaps.push(Math.hypot(b.x - a.x, b.y - a.y));
    }
    const min = Math.min(...gaps);
    const max = Math.max(...gaps);
    expect(max / min).toBeLessThan(1.25);
  });

  it("wraps arc positions outside [0, 1)", () => {
    const ring = buildRing(0, 0, 100, 100);
    const a = pointAt(ring, 0.3);
    const b = pointAt(ring, 2.3);
    const c = pointAt(ring, -0.7);
    expect(b.x).toBeCloseTo(a.x, 5);
    expect(c.y).toBeCloseTo(a.y, 5);
  });

  it("centres grid rows, including a short last row", () => {
    expect(gridSlot(0, 4, 4, 0, 0, 10, 10).x).toBe(-15);
    expect(gridSlot(3, 4, 4, 0, 0, 10, 10).x).toBe(15);
    const lone = gridSlot(4, 5, 4, 0, 0, 10, 10);
    expect(lone.x).toBe(0);
    expect(lone.y).toBe(5);
  });
});
