export const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type SpringOptions = {
  from: number;
  to: number;
  /** 손을 놓을 때의 속도(단위/초) */
  velocity?: number;
  stiffness?: number;
  damping?: number;
  /** 이보다 가까우면 멈춘 것으로 봅니다. */
  rest?: number;
  onUpdate: (value: number) => void;
  onDone?: () => void;
};

/** 놓은 속도를 이어받는 용수철. 멈추는 함수를 돌려줍니다. */
export function spring({
  from,
  to,
  velocity = 0,
  stiffness = 260,
  damping = 26,
  rest = 0.3,
  onUpdate,
  onDone,
}: SpringOptions): () => void {
  if (prefersReducedMotion()) {
    onUpdate(to);
    onDone?.();
    return () => {};
  }
  let x = from;
  let v = velocity;
  let last = performance.now();
  let raf = requestAnimationFrame(function tick(now) {
    let left = Math.min(now - last, 48) / 1000;
    last = now;
    while (left > 0) {
      const dt = Math.min(left, 1 / 240);
      v += (-stiffness * (x - to) - damping * v) * dt;
      x += v * dt;
      left -= dt;
    }
    if (Math.abs(x - to) < rest && Math.abs(v) < rest * 12) {
      onUpdate(to);
      onDone?.();
      return;
    }
    onUpdate(x);
    raf = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(raf);
}

/** 끝을 넘겨 끌 때 점점 뻑뻑해지는 거리 */
export function rubber(over: number, size: number): number {
  const sign = Math.sign(over);
  const d = Math.abs(over);
  return sign * (1 - 1 / ((d * 0.55) / size + 1)) * size;
}

/** 마지막 80ms 의 움직임으로 놓는 속도(단위/초)를 셉니다. */
export function createVelocity() {
  let points: { t: number; v: number }[] = [];
  return {
    reset: () => {
      points = [];
    },
    push: (v: number) => {
      const t = performance.now();
      points.push({ t, v });
      points = points.filter((p) => t - p.t < 80);
    },
    read: () => {
      if (points.length < 2) return 0;
      const a = points[0];
      const b = points[points.length - 1];
      // 멈췄다가 놓으면 던진 것이 아닙니다.
      if (performance.now() - b.t > 60 || b.t === a.t) return 0;
      return ((b.v - a.v) / (b.t - a.t)) * 1000;
    },
  };
}
