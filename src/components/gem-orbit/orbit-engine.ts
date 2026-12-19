import {
  buildRing,
  gridSlot,
  makePose,
  pointAt,
  smoothstep,
  stepSpring,
  type Pose,
  type Ring,
} from "../../lib/orbit-physics";

export type OrbitMode = "orbit" | "grid";

export interface OrbitCallbacks {
  onOpen: (index: number) => void;
  onBackground: () => void;
  onThrow: () => void;
  onHover: (index: number | null) => void;
}

interface Body {
  index: number;
  el: HTMLElement;
  shadow: HTMLElement | null;
  p: Pose;
  v: Pose;
  t: Pose;
  seed: number;
  tilt: number;
  active: boolean;
  rank: number;
}

interface DragState {
  index: number;
  pointerId: number;
  startX: number;
  startY: number;
  offX: number;
  offY: number;
  lastX: number;
  lastY: number;
  vx: number;
  vy: number;
  moved: boolean;
}

interface SpinState {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  moved: boolean;
}

const BASE_TILTS = [-16, 12, -8, 15, -13, 9, -18, 11, -6, 17, -12, 7];
const MOVE_THRESHOLD = 6;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function indexOf(el: Element | null, attr: string): number | null {
  const host = el?.closest(`[${attr}]`);
  if (!(host instanceof HTMLElement)) return null;
  const raw = host.getAttribute(attr);
  const value = raw === null ? Number.NaN : Number(raw);
  return Number.isFinite(value) ? value : null;
}

/** Owns every piece's spring state and the single rAF loop; React only sends it intents. */
export class OrbitEngine {
  private readonly stage: HTMLElement;
  private readonly tip: HTMLElement | null;
  private readonly cb: OrbitCallbacks;
  private readonly bodies: Body[];
  private readonly reduced: boolean;
  private readonly cleanup: Array<() => void> = [];

  private W = 0;
  private H = 0;
  private BW = 0;
  private BH = 0;
  private mobile = false;
  private ring: Ring | null = null;

  private mx = 0.5;
  private my = 0.5;
  private px = -9999;
  private py = -9999;
  private phase = 0;
  private phaseV = 0;
  private mode: OrbitMode = "orbit";
  private focus: number | null = null;
  private focusAt = 0;
  private reading = true;
  private hover: number | null = null;
  private drag: DragState | null = null;
  private spin: SpinState | null = null;

  private raf = 0;
  private last = 0;
  private startAt = -1;
  private now = 0;
  private visible = true;

  constructor(stage: HTMLElement, tip: HTMLElement | null, callbacks: OrbitCallbacks) {
    this.stage = stage;
    this.tip = tip;
    this.cb = callbacks;
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const shadows = new Map<number, HTMLElement>();
    for (const node of stage.querySelectorAll("[data-gem-shadow]")) {
      const i = indexOf(node, "data-gem-shadow");
      if (node instanceof HTMLElement && i !== null) shadows.set(i, node);
    }
    this.bodies = [];
    for (const node of stage.querySelectorAll("[data-gem]")) {
      const i = indexOf(node, "data-gem");
      if (!(node instanceof HTMLElement) || i === null) continue;
      const seed = Math.sin(i * 91.7) * 0.5 + 0.5;
      this.bodies.push({
        index: i,
        el: node,
        shadow: shadows.get(i) ?? null,
        p: makePose({ s: 0.15, o: 0 }),
        v: makePose({ s: 0, o: 0 }),
        t: makePose(),
        seed,
        tilt: BASE_TILTS[i % BASE_TILTS.length] ?? 0,
        active: true,
        rank: i,
      });
    }

    this.measure();
    for (const b of this.bodies) {
      b.p.x = this.W / 2;
      b.p.y = this.H * 0.45;
      b.p.rz = b.tilt;
    }
    this.bind();
    this.raf = requestAnimationFrame(this.frame);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    for (const fn of this.cleanup) fn();
  }

  setActive(active: boolean[]) {
    let rank = 0;
    for (const b of this.bodies) {
      b.active = active[b.index] ?? true;
      if (b.active) b.rank = rank++;
      else b.v.rz += (b.seed - 0.5) * 300;
    }
  }

  setMode(mode: OrbitMode) {
    if (mode === this.mode) return;
    this.mode = mode;
    for (const b of this.bodies) {
      b.v.rz += (b.seed - 0.5) * 420;
      b.v.z += 260 + b.seed * 220;
    }
  }

  setFocus(index: number | null) {
    this.focus = index;
    this.focusAt = this.now;
    this.reading = true;
    this.hover = null;
    this.cb.onHover(null);
  }

  setReading(reading: boolean) {
    this.reading = reading;
  }

  shuffle() {
    for (const b of this.bodies) {
      b.tilt = (Math.random() * 2 - 1) * 18;
      b.v.rz += (Math.random() - 0.5) * 640;
      b.v.z += 180 + Math.random() * 260;
      b.v.ry += (Math.random() - 0.5) * 400;
    }
    this.phaseV += 0.02;
  }

  /** Current screen rect of a piece, for fly-to-shelf animations. */
  rectOf(index: number): DOMRect | null {
    const body = this.bodies.find((b) => b.index === index);
    return body ? body.el.getBoundingClientRect() : null;
  }

  private measure() {
    const rect = this.stage.getBoundingClientRect();
    const vw = window.innerWidth;
    this.W = rect.width;
    this.H = rect.height;
    this.mobile = vw < 760;
    this.BW = this.mobile
      ? Math.min(vw * 0.26, 130, this.H * 0.17)
      : Math.min(clamp(vw * 0.115, 120, 210), this.H * 0.21);
    this.BH = this.BW;
    const depth = this.BW * 0.12;
    this.stage.style.setProperty("--bw", `${this.BW}px`);
    this.stage.style.setProperty("--bh", `${this.BH}px`);
    this.stage.style.setProperty("--d", `${depth}px`);
    this.ring = buildRing(
      this.W / 2,
      this.H * 0.55,
      // On phones the headline spans the full width, so the ring's sides run just off-screen.
      this.W * (this.mobile ? 0.5 + (0.5 * this.BW) / this.W : 0.42),
      this.H * (this.mobile ? 0.4 : 0.35),
    );
  }

  private local(event: PointerEvent | MouseEvent) {
    const rect = this.stage.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top, rect };
  }

  private bind() {
    const on = (
      target: EventTarget,
      type: string,
      fn: (event: Event) => void,
      options?: AddEventListenerOptions,
    ) => {
      target.addEventListener(type, fn, options);
      this.cleanup.push(() => target.removeEventListener(type, fn, options));
    };
    const onPointer = (target: EventTarget, type: string, fn: (event: PointerEvent) => void) =>
      on(target, type, (event) => {
        if (event instanceof PointerEvent) fn(event);
      });

    on(window, "resize", () => this.measure());

    onPointer(window, "pointermove", (event) => {
      const { x, y, rect } = this.local(event);
      this.px = x;
      this.py = y;
      this.mx = clamp(x / Math.max(1, rect.width), 0, 1);
      this.my = clamp(y / Math.max(1, rect.height), 0, 1);

      if (this.drag && event.pointerId === this.drag.pointerId) {
        if (Math.hypot(x - this.drag.startX, y - this.drag.startY) > MOVE_THRESHOLD) this.drag.moved = true;
        return;
      }
      if (this.spin && event.pointerId === this.spin.pointerId) {
        const dx = x - this.spin.lastX;
        this.spin.lastX = x;
        if (Math.hypot(x - this.spin.startX, y - this.spin.startY) > MOVE_THRESHOLD) this.spin.moved = true;
        if (this.mode === "orbit" && this.focus === null) this.phaseV += dx * 0.00012;
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      const inside = target !== null && this.stage.contains(target);
      const next = inside && this.focus === null ? indexOf(target, "data-gem") : null;
      const usable = next !== null && this.bodies.some((b) => b.index === next && b.active);
      this.setHover(usable ? next : null);
    });

    onPointer(this.stage, "pointerdown", (event) => {
      if (event.button !== 0) return;
      const { x, y } = this.local(event);
      const target = event.target instanceof Element ? event.target : null;
      const index = indexOf(target, "data-gem");
      const body = index === null ? undefined : this.bodies.find((b) => b.index === index);

      if (body && body.active && (this.focus === null || this.focus === body.index)) {
        this.drag = {
          index: body.index,
          pointerId: event.pointerId,
          startX: x,
          startY: y,
          offX: x - body.p.x,
          offY: y - body.p.y,
          lastX: x,
          lastY: y,
          vx: 0,
          vy: 0,
          moved: false,
        };
        // Pieces never drag while focused; a click there only toggles the lid.
        if (this.focus !== null) this.drag.moved = false;
      } else {
        this.spin = { pointerId: event.pointerId, startX: x, startY: y, lastX: x, moved: false };
      }
      this.stage.setPointerCapture(event.pointerId);
    });

    const release = (event: PointerEvent) => {
      if (this.drag && event.pointerId === this.drag.pointerId) {
        const drag = this.drag;
        this.drag = null;
        const body = this.bodies.find((b) => b.index === drag.index);
        if (!drag.moved || this.focus !== null) {
          if (event.type === "pointerup") this.cb.onOpen(drag.index);
        } else if (body) {
          body.v.x = drag.vx * 60;
          body.v.y = drag.vy * 60;
          body.v.rz += drag.vx * 12;
          this.cb.onThrow();
        }
      }
      if (this.spin && event.pointerId === this.spin.pointerId) {
        const spin = this.spin;
        this.spin = null;
        if (!spin.moved && event.type === "pointerup") this.cb.onBackground();
      }
    };
    onPointer(window, "pointerup", release);
    onPointer(window, "pointercancel", release);

    on(document, "pointerleave", () => this.setHover(null));

    on(
      window,
      "wheel",
      (event) => {
        if (!(event instanceof WheelEvent)) return;
        if (!this.visible || this.focus !== null || this.mode !== "orbit") return;
        const unit = event.deltaMode === 1 ? 33 : event.deltaMode === 2 ? this.H : 1;
        this.phaseV += event.deltaY * unit * 0.00009;
      },
      { passive: true },
    );

    const io = new IntersectionObserver((entries) => {
      const entry = entries[0];
      const wasVisible = this.visible;
      this.visible = entry?.isIntersecting ?? true;
      if (this.visible && !wasVisible) {
        this.last = 0;
        this.raf = requestAnimationFrame(this.frame);
      }
    });
    io.observe(this.stage);
    this.cleanup.push(() => io.disconnect());
  }

  private setHover(index: number | null) {
    if (index === this.hover) return;
    this.hover = index;
    this.cb.onHover(index);
  }

  private frame = (ms: number) => {
    const now = ms / 1000;
    if (this.startAt < 0) this.startAt = now;
    const dt = this.last ? Math.min(0.05, now - this.last) : 1 / 60;
    this.last = now;
    this.now = now;

    if (!this.reduced) this.phase += 0.035 * dt;
    this.phase += this.phaseV;
    this.phaseV *= 0.93;

    const drag = this.drag;
    if (drag) {
      const rawVx = this.px - drag.lastX;
      const rawVy = this.py - drag.lastY;
      drag.vx = drag.vx * 0.5 + rawVx * 0.5;
      drag.vy = drag.vy * 0.5 + rawVy * 0.5;
      drag.lastX = this.px;
      drag.lastY = this.py;
    }

    const count = this.bodies.filter((b) => b.active).length;
    for (const b of this.bodies) {
      this.target(b, now, count);
      if (drag && drag.index === b.index && drag.moved && this.focus === null) {
        b.t.z = 110;
        b.t.s = 1.1;
        b.t.rz = b.tilt + drag.vx * 2.2;
        b.t.ry = drag.vx * 3;
        b.t.rx = -drag.vy * 3;
        b.t.open = 0;
        stepSpring(b.p, b.v, b.t, dt);
        b.p.x = this.px - drag.offX;
        b.p.y = this.py - drag.offY;
        b.v.x = 0;
        b.v.y = 0;
      } else {
        stepSpring(b.p, b.v, b.t, dt);
      }
      this.apply(b);
    }

    if (this.tip) {
      this.tip.style.transform = `translate3d(${this.px + 16}px, ${this.py + 18}px, 0)`;
    }

    if (this.visible) this.raf = requestAnimationFrame(this.frame);
  };

  private target(b: Body, now: number, count: number) {
    const t = b.t;
    const { W, H, BW, BH } = this;
    const cx = W / 2;
    const cy = H * 0.53;
    t.x = b.p.x;
    t.y = b.p.y;
    t.z = 0;
    t.rx = 0;
    t.ry = 0;
    t.rz = b.tilt;
    t.s = 1;
    t.o = 1;
    t.open = 0;

    const releaseAt = this.reduced ? 0 : 0.25 + b.index * 0.07;
    if (now - this.startAt < releaseAt) {
      t.x = cx;
      t.y = H * 0.45;
      t.s = 0.15;
      t.o = 0;
      return;
    }

    const orbitPoint = this.ring ? pointAt(this.ring, this.phase / (Math.PI * 2) + b.rank / Math.max(1, count)) : { x: cx, y: cy };

    if (!b.active) {
      t.x = orbitPoint.x;
      t.y = H + 1.2 * BH;
      t.rz = b.tilt + (b.seed - 0.5) * 160;
      t.s = 0.8;
      t.o = 0;
      return;
    }

    if (this.focus !== null) {
      if (b.index === this.focus) {
        const s = this.mobile ? Math.min(1.3, (0.4 * H) / BH) : Math.min(1.6, (0.56 * H) / BH);
        t.s = s;
        t.x = this.mobile ? cx : Math.max(BW * s * 1.5 + 30, 0.53 * W - (BW * s) / 2 - 24);
        t.y = this.mobile ? 0.34 * H : 0.5 * H;
        t.z = 120;
        t.rz = 0;
        t.ry = -12 + (this.mx - 0.5) * 8;
        t.rx = (this.my - 0.5) * -6;
        const opened = now - this.focusAt > 0.65;
        t.open = opened ? (this.reading ? 0.92 : 0.1) : 0;
      } else {
        const dx = orbitPoint.x - cx;
        const dy = orbitPoint.y - cy;
        const len = Math.hypot(dx / W, dy / H) || 1;
        t.x = cx + (dx / W / len) * 0.62 * W * 1.15;
        t.y = cy + (dy / H / len) * 0.62 * H * 1.15;
        t.rz = b.tilt * 2;
        t.s = 0.85;
        t.o = 0;
      }
      return;
    }

    const depth = 0.6 + b.seed * 0.8;
    const hovered = this.hover === b.index;

    if (this.mode === "grid") {
      const cols = Math.min(count, this.mobile ? 3 : 4);
      const s = Math.min(0.78, (0.24 * H) / BH);
      const slot = gridSlot(b.rank, count, cols, cx, 0.66 * H, BW * s * 1.3, BH * s * 1.28);
      t.x = slot.x + (this.mx - 0.5) * -10 * depth;
      t.y = slot.y + (this.my - 0.5) * -8 * depth;
      t.s = s;
      t.rz = b.tilt * 0.2;
      t.rx = (this.my - 0.5) * -10;
      t.ry = (this.mx - 0.5) * 14;
    } else {
      const dxTop = Math.abs(orbitPoint.x - cx);
      const lift = orbitPoint.y < cy ? smoothstep(0, 1, 1 - dxTop / (0.2 * W)) : 0;
      let x = orbitPoint.x + (this.mx - 0.5) * -38 * depth;
      let y = orbitPoint.y - lift * (0.17 * H + 0.35 * BH) + (this.my - 0.5) * -26 * depth;
      y = Math.max(y, 72 + BH * (1 - 0.25 * lift) * 0.5);
      y += this.reduced ? 0 : Math.sin(now * 0.7 + b.index * 1.7) * 5;

      if (!hovered && this.px > -999) {
        const d = Math.hypot(x - this.px, y - this.py);
        const radius = 1.25 * BW;
        if (d > 0 && d < radius) {
          const push = (1 - d / radius) * 0.35 * BW;
          x += ((x - this.px) / d) * push;
          y += ((y - this.py) / d) * push;
        }
      }
      t.x = x;
      t.y = y;
      t.s = 1 - 0.25 * lift;
      t.rz = b.tilt + (this.reduced ? 0 : Math.sin(now * 0.5 + b.index) * 3);
      t.rx = (this.my - 0.5) * -16;
      t.ry = (this.mx - 0.5) * 22;
    }

    if (hovered) {
      t.z = 70;
      t.s *= 1.07;
      t.rz *= 0.45;
      t.open = 0.06;
    }
  }

  private apply(b: Body) {
    const { p } = b;
    const x = p.x - this.BW / 2;
    const y = p.y - this.BH / 2;
    const o = clamp(p.o, 0, 1);
    b.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${p.z.toFixed(2)}px) rotateZ(${p.rz.toFixed(2)}deg) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) scale(${Math.max(0.01, p.s).toFixed(4)})`;
    b.el.style.opacity = o.toFixed(3);
    b.el.style.zIndex = String(100 + Math.round(p.z));
    b.el.style.pointerEvents = o < 0.25 ? "none" : "";
    b.el.style.setProperty("--open", clamp(p.open, 0, 1).toFixed(4));
    b.el.style.setProperty("--gx", `${((p.ry / 22) * 40).toFixed(1)}%`);

    if (b.shadow) {
      const lift = Math.max(0, p.z) / 120;
      const sx = x + lift * 18;
      const sy = y + this.BH * 0.1 + lift * 42;
      b.shadow.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotateZ(${p.rz.toFixed(1)}deg) scale(${Math.max(0.01, p.s * (1 + lift * 0.2)).toFixed(3)})`;
      b.shadow.style.opacity = (o * clamp(0.85 - lift * 0.45, 0.2, 0.85)).toFixed(3);
    }
  }
}
