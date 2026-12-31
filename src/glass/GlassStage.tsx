import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';

import lake from 'assets/image/glass/lake.webp';
import { hero, SECTION, workItems } from 'renewal/content';

import { FogPane } from './fog/FogPane';
import { Hint, Pane, Tile } from './glassStage.styles';
import { prefersReducedMotion } from './spring';

type StageState = 'wait' | 'fog' | 'clear';

const TAP_MOVE = 8;
const TAP_MS = 400;
const WAIT_LIMIT_MS = 3000;
const HAND_DELAY_MS = 250;
/** 저절로 닦는 시간 — 뒤이어 걷히는 시간까지 합쳐 2초 남짓입니다. */
const HAND_MS = 1150;

/** 손바닥(누른 채)은 넓게, 지나가는 포인터는 좁게 닦습니다. */
const brushSize = (type: string, pressed: boolean, width: number) => {
  if (type !== 'mouse') return Math.max(38, Math.min(58, width * 0.11));
  return pressed ? 74 : 40;
};

const until = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** 첫 화면 — 김 서린 유리가 저절로 닦이며 이름과 프로젝트가 드러납니다. 손으로도 닦입니다. */
export default function GlassStage({ onOpen }: { onOpen: (index: number) => void }) {
  const [state, setState] = useState<StageState>(() => (prefersReducedMotion() ? 'clear' : 'wait'));
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const [canFog, setCanFog] = useState(false);
  /** 다시 서린 김은 저절로 닦지 않고 손에 맡깁니다. */
  const [byHand, setByHand] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<HTMLImageElement>(null);
  const fog = useRef<FogPane | null>(null);
  /** 누른 자리에 아직 김이 있었는지 — 있었다면 타일을 열지 않고 닦습니다. */
  const wasFogged = useRef(false);

  useEffect(() => {
    const box = host.current;
    const img = scene.current;
    const layer = canvas.current;
    if (!box || !img || !layer || prefersReducedMotion()) return undefined;

    let alive = true;
    let hand = 0;
    let down: { x: number; y: number; t: number; far: boolean } | null = null;
    let last: { x: number; y: number } | null = null;
    const observer =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(() => fog.current?.layout());

    const local = (e: globalThis.PointerEvent) => {
      const r = box.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width };
    };
    /** 이름 → 소개 글 → 타일 순서로 한 번에 닦고, 끝난 자리에서 나머지가 걷힙니다. */
    const wipeAll = () => {
      if (!alive) return;
      const r = box.getBoundingClientRect();
      const row = (selector: string) => {
        const t = box.querySelector(selector)?.getBoundingClientRect();
        return t ? t.top - r.top + t.height / 2 : r.height / 2;
      };
      const size = Math.max(54, Math.min(104, r.width * 0.08));
      const left = r.width * 0.07;
      const right = r.width * 0.93;
      const path = [
        { x: left, y: row('h1 span:first-child') },
        { x: Math.min(right, left + r.height), y: row('h1 span:last-child') },
        { x: left, y: row('.lead') },
        { x: right, y: row('.tiles') },
      ];
      const lengths = path.slice(1).map((p, i) => Math.hypot(p.x - path[i].x, p.y - path[i].y));
      const total = lengths.reduce((a, b) => a + b, 0);
      const at = (t: number) => {
        let rest = total * t;
        const i = lengths.findIndex((len, n) => {
          if (rest <= len || n === lengths.length - 1) return true;
          rest -= len;
          return false;
        });
        const k = Math.min(1, rest / lengths[i]);
        return {
          x: path[i].x + (path[i + 1].x - path[i].x) * k,
          y: path[i].y + (path[i + 1].y - path[i].y) * k,
        };
      };
      const begin = performance.now();
      let prev = at(0);
      const step = (now: number) => {
        const pane = fog.current;
        if (!pane || pane.cleared) return;
        const t = Math.max(0, Math.min(1, (now - begin) / HAND_MS));
        const next = at(t * t * (3 - 2 * t));
        pane.wipe(prev.x, prev.y, next.x, next.y, size);
        prev = next;
        if (t < 1) hand = requestAnimationFrame(step);
        else pane.clearFrom(next.x, next.y);
      };
      hand = requestAnimationFrame(step);
    };

    const start = async () => {
      await Promise.race([
        Promise.all([img.decode?.().catch(() => undefined), document.fonts?.ready]),
        until(WAIT_LIMIT_MS),
      ]);
      if (!alive) return;
      fog.current = FogPane.create({
        canvas: layer,
        host: box,
        scene: img,
        smudges: () => Array.from(box.querySelectorAll<HTMLElement>('[data-smudge]')),
        watch: () => Array.from(box.querySelectorAll<HTMLElement>('[data-tile]')),
        onReveal: (i) =>
          setRevealed((list) => {
            const next = [...list];
            next[i] = true;
            return next;
          }),
        onCleared: () => setState('clear'),
      });
      if (!fog.current) {
        setState('clear');
        return;
      }
      observer?.observe(box);
      setCanFog(true);
      setState('fog');
      await until(HAND_DELAY_MS);
      wipeAll();
    };

    const onDown = (e: globalThis.PointerEvent) => {
      const p = local(e);
      const pane = fog.current;
      wasFogged.current = !!pane && !pane.isClearAt(p.x, p.y);
      if (!pane) return;
      down = { x: p.x, y: p.y, t: performance.now(), far: false };
      last = p;
    };
    const onMove = (e: globalThis.PointerEvent) => {
      const pane = fog.current;
      if (!pane || pane.cleared) return;
      if (e.pointerType !== 'mouse' && !down) return;
      const p = local(e);
      if (down && Math.hypot(p.x - down.x, p.y - down.y) > TAP_MOVE) down.far = true;
      if (last && (!down || down.far)) {
        const pressed = e.buttons > 0;
        pane.wipe(last.x, last.y, p.x, p.y, brushSize(e.pointerType, pressed, p.w));
      }
      if (!down || down.far) last = p;
    };
    const onUp = (e: globalThis.PointerEvent) => {
      // 밀지 않고 톡 누르면 그 자리부터 한 번에 걷힙니다.
      const quick = down && !down.far && performance.now() - down.t < TAP_MS;
      const target = e.target as Element;
      const onTile = !!target.closest?.('[data-tile]');
      const onKey = !!target.closest?.('[data-fog-key]');
      if (down && quick && !onKey && (wasFogged.current || !onTile))
        fog.current?.clearFrom(down.x, down.y);
      down = null;
      if (e.pointerType !== 'mouse') last = null;
    };
    const onLeave = () => {
      last = null;
    };
    /** 키보드로 안에 들어오면 문지르지 않아도 보입니다. */
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest('[data-fog-key]') || !el.matches(':focus-visible')) return;
      const r = box.getBoundingClientRect();
      const t = el.getBoundingClientRect();
      fog.current?.clearFrom(t.left - r.left + t.width / 2, t.top - r.top + t.height / 2);
    };

    start();
    box.addEventListener('pointerdown', onDown);
    box.addEventListener('pointermove', onMove);
    box.addEventListener('pointerleave', onLeave);
    box.addEventListener('focusin', onFocus);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      alive = false;
      cancelAnimationFrame(hand);
      observer?.disconnect();
      fog.current?.destroy();
      fog.current = null;
      box.removeEventListener('pointerdown', onDown);
      box.removeEventListener('pointermove', onMove);
      box.removeEventListener('pointerleave', onLeave);
      box.removeEventListener('focusin', onFocus);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const toggleFog = () => {
    const box = host.current;
    if (!fog.current || !box) return;
    if (state === 'fog') {
      fog.current.clearFrom(0, box.clientHeight * 0.45);
      return;
    }
    fog.current.refog();
    setRevealed([]);
    setByHand(true);
    setState('fog');
  };

  const open = (e: MouseEvent, index: number) => {
    // detail 0 은 키보드로 누른 것이라 김과 상관없이 엽니다.
    if (state === 'fog' && e.detail > 0 && wasFogged.current) return;
    onOpen(index);
  };

  const tilt = useCallback((e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    const { style } = e.currentTarget;
    const r = e.currentTarget.getBoundingClientRect();
    style.setProperty('--rx', String(((e.clientX - r.left) / r.width) * 2 - 1));
    style.setProperty('--ry', String(((e.clientY - r.top) / r.height) * 2 - 1));
    style.setProperty('--lit', '1');
  }, []);
  const untilt = useCallback((e: PointerEvent<HTMLButtonElement>) => {
    ['--rx', '--ry', '--lit'].forEach((name) => e.currentTarget.style.setProperty(name, '0'));
  }, []);

  return (
    <Pane ref={host} id={SECTION.work} data-state={state} data-hand={byHand || undefined}>
      <img ref={scene} src={lake} alt="" draggable={false} {...{ fetchpriority: 'high' }} />
      <div>
        <h1>
          {hero.titleLines.map((line) => (
            <span key={line} data-smudge="title">
              {line}
            </span>
          ))}
        </h1>
        <p className="lead" data-smudge="text">
          {hero.lead}
        </p>
      </div>

      {canFog && (
        <Hint>
          <button type="button" data-fog-key onClick={toggleFog}>
            {state === 'fog' ? '한 번에 걷기' : '김 다시 서리기'}
          </button>
          <span aria-hidden>유리를 문질러 보십시오.</span>
        </Hint>
      )}

      <div className="work">
        <ul className="tiles" aria-label="프로젝트">
          {workItems.map((w, i) => (
            <li key={w.id}>
              <Tile
                type="button"
                aria-haspopup="dialog"
                data-tile
                data-smudge="pane"
                data-behind={state === 'fog' && !revealed[i] ? 'true' : undefined}
                onClick={(e) => open(e, i)}
                onPointerMove={tilt}
                onPointerLeave={untilt}
              >
                <span className="date">{w.project.date}</span>
                <span>
                  <span className="name" data-smudge="title">
                    {w.project.title}
                  </span>
                  <span className="sub">{w.project.subTitle}</span>
                </span>
              </Tile>
            </li>
          ))}
        </ul>
      </div>
      <canvas ref={canvas} aria-hidden />
      <div className="veil" aria-hidden />
    </Pane>
  );
}
