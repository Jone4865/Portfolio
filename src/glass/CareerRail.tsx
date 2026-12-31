import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from 'react';

import autumn from 'assets/image/glass/autumn.webp';
import spring4 from 'assets/image/glass/spring.webp';
import summer from 'assets/image/glass/summer.webp';
import winter from 'assets/image/glass/winter.webp';
import { aiWorkflow, earlierProjects, splitExperience, workItems } from 'renewal/content';
import type { WorkItem } from 'renewal/content';
import Icon from 'renewal/shared/Icon';

import { Card, Career, Deck, Rail, RailRow, Years } from './careerRail.styles';
import { createVelocity, prefersReducedMotion, rubber, spring } from './spring';
import {
  careerCards,
  detent,
  firstCardOf,
  LAST_MONTH,
  monthAt,
  monthLabel,
  positionAt,
  YEARS,
} from './timeline';
import type { CareerCard } from './timeline';

/** 해가 바뀌면 창밖의 철도 바뀝니다. */
const SCENES = [spring4, summer, autumn, winter];
const LAST = careerCards.length - 1;
/** 올해 — 가장 최근 프로젝트. 들어오면 여기까지 넘어와 멈춥니다. */
const HOME = LAST - 1;
/** 한 해에서 다음 해로 넘어가는 시간과 그 해에 머무는 시간 */
const YEAR_MS = 480;
const HOLD_MS = 170;
const DRAG_START = 6;
/** 놓은 속도로 더 미끄러져 가는 시간(초) */
const GLIDE = 0.24;

type CareerRailProps = {
  onOpen: (index: number) => void;
  onHow: () => void;
};

const vars = (values: Record<string, number>) =>
  Object.fromEntries(Object.entries(values).map(([k, v]) => [`--${k}`, v])) as CSSProperties;

function WorkFace({ item, onOpen }: { item: WorkItem; onOpen: () => void }) {
  const { project } = item;
  return (
    <>
      <p className="when">
        <span>{project.date}</span>
        <span>{project.key}</span>
      </p>
      <div>
        <h3>{project.title}</h3>
        <p className="purpose">{project.subTitle}</p>
      </div>
      {project.notes ? (
        <dl>
          {project.notes.map((n) => (
            <div key={n.label}>
              <dt>{n.label}</dt>
              <dd>{n.text}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <ul className="did">
          {project.experience.slice(0, 4).map((line) => {
            const [what, so] = splitExperience(line);
            return <li key={line}>{so ? `${what} → ${so}` : what}</li>;
          })}
        </ul>
      )}
      <div className="end">
        <button type="button" aria-haspopup="dialog" onClick={onOpen}>
          자세히 보기
        </button>
        <span>{project.stack.map((s) => s.name).join(' · ')}</span>
      </div>
    </>
  );
}

const earlierRange = (() => {
  const spans = careerCards[0].spans;
  const text = (m: number) => Object.values(monthLabel(m)).join('.');
  return [Math.min(...spans.map((s) => s.from)), Math.max(...spans.map((s) => s.to))]
    .map(text)
    .join(' - ');
})();

function EarlierFace({ label }: { label: string }) {
  return (
    <>
      <p className="when">
        <span>{earlierRange}</span>
      </p>
      <h3>{label}</h3>
      <ul className="past">
        {earlierProjects.map((p) => (
          <li key={`${p.title}-${p.date}`}>
            <b>{p.title}</b>
            <span>{p.date}</span>
            {p.link?.map((l) => (
              <a
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${p.title} ${l.name} (새 탭)`}
              >
                {l.name.replace(' 링크', '')}
                <Icon name="out" size={14} />
              </a>
            ))}
          </li>
        ))}
      </ul>
    </>
  );
}

function AiFace({ onHow }: { onHow: () => void }) {
  return (
    <>
      <p className="when">
        <span>지금</span>
      </p>
      <h3>{aiWorkflow.title}</h3>
      <p>{aiWorkflow.lead}</p>
      <ul className="did">
        {aiWorkflow.principles.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <div className="end">
        <button type="button" onClick={onHow}>
          자세히 보기
        </button>
        <span>
          {aiWorkflow.usage
            .slice(0, 2)
            .map((u) => u.label)
            .join(' · ')}
        </span>
      </div>
    </>
  );
}

/** 레일의 막대 — 겹치는 기간은 줄을 나눕니다. */
const bars = (() => {
  const ends: number[] = [];
  return careerCards.flatMap((card, i) =>
    card.spans.map((s) => {
      let lane = ends.findIndex((end) => end < s.from);
      if (lane < 0) lane = ends.length;
      ends[lane] = s.to;
      return { card: i, lane, at: s.from, len: s.to - s.from + 1 };
    }),
  );
})();

/** 경력 — 레일이나 카드를 끌면 그 시점의 프로젝트가 앞으로 나옵니다. */
export default function CareerRail({ onOpen, onHow }: CareerRailProps) {
  /** 연도를 넘겨 보일 수 있으면 첫해에서, 아니면 처음부터 올해에서 시작합니다. */
  const [first] = useState(() =>
    prefersReducedMotion() || typeof IntersectionObserver === 'undefined' ? HOME : 0,
  );
  const [front, setFront] = useState(first);
  const scene = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const year = useRef<HTMLSpanElement>(null);
  const month = useRef<HTMLElement>(null);
  const position = useRef(first);
  const shown = useRef(first);
  const stop = useRef(() => {});
  const touched = useRef(false);

  const monthWidth = () => (track.current?.offsetWidth ?? 0) / (LAST_MONTH + 1) || 30;

  const place = useCallback((next: number) => {
    position.current = next;
    const at = monthAt(next);
    if (track.current) track.current.style.transform = `translate3d(${-at * monthWidth()}px, 0, 0)`;
    const label = monthLabel(Math.max(0, Math.min(LAST_MONTH, at)));
    if (year.current) year.current.textContent = label.year;
    if (month.current) month.current.textContent = label.month;

    const v = detent(Math.max(-0.3, Math.min(LAST + 0.3, next)));
    const step = deck.current
      ? parseFloat(getComputedStyle(deck.current).getPropertyValue('--step')) || 46
      : 46;
    Array.from(deck.current?.children ?? []).forEach((child, i) => {
      const { style } = child as HTMLElement;
      const d = i - v;
      style.visibility = d > 2.98 || d < -0.98 ? 'hidden' : 'visible';
      style.zIndex = String(20 - i);
      if (d < 0) {
        style.transform = `perspective(1400px) translate3d(${d * 62}%, ${-d * 12}px, ${-d * 80}px) rotateY(${-d * 34}deg)`;
        style.opacity = String(Math.min(1, Math.max(0, (0.95 + d) / 0.6)));
        style.setProperty('--mist', '0');
      } else {
        style.transform = `translate3d(${d * step}px, ${d * -step * 0.5}px, 0) scale(${1 - d * 0.045})`;
        style.opacity = String(Math.max(0, Math.min(1, 3 - d)));
        style.setProperty('--mist', String(Math.min(0.9, d * 0.7)));
      }
    });

    const now = Math.max(0, Math.min(LAST, Math.round(v)));
    if (now !== shown.current) {
      shown.current = now;
      setFront(now);
    }
  }, []);

  const go = useCallback(
    (target: number, velocity = 0) => {
      stop.current();
      stop.current = spring({
        from: position.current,
        to: Math.max(0, Math.min(LAST, target)),
        velocity,
        stiffness: 150,
        damping: 19,
        rest: 0.002,
        onUpdate: place,
      });
    },
    [place],
  );

  useEffect(() => {
    place(position.current);
    const onResize = () => place(position.current);
    window.addEventListener('resize', onResize);
    return () => {
      stop.current();
      window.removeEventListener('resize', onResize);
    };
  }, [place]);

  /** 첫해부터 한 해씩 넘겨 올해에서 멈춥니다. */
  const playYears = useCallback(() => {
    const stops = [...YEARS.slice(0, -1).map(firstCardOf), HOME];
    const begin = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      const t = Math.max(0, now - begin - HOLD_MS) / (YEAR_MS + HOLD_MS);
      const i = Math.floor(t);
      if (i >= stops.length - 1) {
        place(HOME);
        return;
      }
      const k = Math.min(1, ((t - i) * (YEAR_MS + HOLD_MS)) / YEAR_MS);
      const from = monthAt(stops[i]);
      const to = monthAt(stops[i + 1]);
      place(positionAt(from + (to - from) * k * k * (3 - 2 * k)));
      raf = requestAnimationFrame(tick);
    });
    stop.current();
    stop.current = () => cancelAnimationFrame(raf);
  }, [place]);

  // 카드가 화면에 들어오면 연도를 넘기고, 손대지 않은 채 나갔다 오면 다시 넘깁니다.
  useEffect(() => {
    const el = scene.current;
    if (!el || first === HOME) return undefined;
    let played = false;
    const enter = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || played || touched.current) return;
        played = true;
        playYears();
      },
      { rootMargin: '0px 0px -35% 0px' },
    );
    const leave = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting || !played || touched.current) return;
      played = false;
      stop.current();
      place(first);
    });
    enter.observe(el);
    leave.observe(el);
    return () => {
      enter.disconnect();
      leave.disconnect();
    };
  }, [first, place, playYears]);

  /** 레일과 카드 층이 같이 쓰는 끌기. toPosition 이 끈 거리를 카드 번호로 바꿉니다. */
  const drag = useRef<{
    x: number;
    from: number;
    moved: boolean;
    /** 한 번에 넘길 수 있는 카드 수 */
    reach: number;
    toPosition: (dx: number) => number;
  } | null>(null);
  const speed = useRef(createVelocity());
  const justDragged = useRef(false);

  const limit = (p: number) => {
    if (p < 0) return rubber(p, 0.5);
    if (p > LAST) return LAST + rubber(p - LAST, 0.5);
    return p;
  };

  const start = (
    e: PointerEvent<HTMLElement>,
    toPosition: (dx: number) => number,
    reach = LAST,
  ) => {
    if (e.button !== 0) return;
    touched.current = true;
    justDragged.current = false;
    drag.current = { x: e.clientX, from: position.current, moved: false, reach, toPosition };
    speed.current.reset();
    speed.current.push(e.clientX);
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_START) return;
      d.moved = true;
      stop.current();
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.drag = 'true';
    }
    speed.current.push(e.clientX);
    place(limit(d.toPosition(dx)));
  };
  const end = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    delete e.currentTarget.dataset.drag;
    if (!d.moved) return;
    justDragged.current = true;
    const v = e.type === 'pointercancel' ? 0 : speed.current.read();
    const dx = e.clientX - d.x;
    const ahead = d.toPosition(dx + v * GLIDE);
    const perSecond = (ahead - d.toPosition(dx)) / GLIDE;
    const far = Math.max(d.reach, Math.round(Math.abs(d.toPosition(dx) - d.from)));
    const home = Math.round(d.from);
    const target = Math.max(home - far, Math.min(home + far, Math.round(ahead)));
    go(target, Math.max(-14, Math.min(14, perSecond)));
  };

  const onRailDown = (e: PointerEvent<HTMLDivElement>) => {
    const at = monthAt(position.current);
    const width = monthWidth();
    start(e, (dx) => positionAt(at - dx / width));
  };
  const onRailUp = (e: PointerEvent<HTMLDivElement>) => {
    const tapped = drag.current && !drag.current.moved && e.type === 'pointerup';
    end(e);
    if (!tapped) return;
    // 끌지 않고 누르면 누른 달로 갑니다.
    const r = e.currentTarget.getBoundingClientRect();
    const offset = (e.clientX - r.left - r.width / 2) / monthWidth();
    go(Math.round(positionAt(monthAt(position.current) + offset)));
  };
  const onDeckDown = (e: PointerEvent<HTMLDivElement>) => {
    const from = position.current;
    const width = e.currentTarget.offsetWidth * 0.55;
    start(e, (dx) => from - dx / width, 1);
  };

  const onKey = (e: KeyboardEvent) => {
    const steps: Record<string, number> = {
      ArrowLeft: front - 1,
      ArrowDown: front - 1,
      ArrowRight: front + 1,
      ArrowUp: front + 1,
      Home: 0,
      End: LAST,
    };
    if (!(e.key in steps)) return;
    e.preventDefault();
    touched.current = true;
    go(steps[e.key]);
  };

  const jump = (target: number) => {
    touched.current = true;
    go(target);
  };

  const face = (card: CareerCard): ReactNode => {
    if (card.kind === 'earlier') return <EarlierFace label={card.label} />;
    if (card.kind === 'ai') return <AiFace onHow={onHow} />;
    return <WorkFace item={card.item} onOpen={() => onOpen(workItems.indexOf(card.item))} />;
  };

  const now = monthLabel(careerCards[front].at);

  return (
    <Career id="career" aria-labelledby="career-title">
      <div className="top">
        <h2 id="career-title">경력</h2>
        <Years role="group" aria-label="연도로 가기">
          {YEARS.map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={y === now.year}
              onClick={() => jump(firstCardOf(y))}
            >
              {y}
            </button>
          ))}
        </Years>
        <p className="now" aria-hidden>
          <span ref={year}>{monthLabel(careerCards[first].at).year}</span>
          <small ref={month}>{monthLabel(careerCards[first].at).month}</small>
        </p>
      </div>

      <div className="scene" ref={scene}>
        {SCENES.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            loading="lazy"
            draggable={false}
            data-on={YEARS[i] === now.year ? 'true' : undefined}
          />
        ))}

        <Deck
          ref={deck}
          onPointerDown={onDeckDown}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onClickCapture={(e) => {
            // 카드를 끌다가 놓은 자리의 단추가 눌리지 않게 합니다.
            if (justDragged.current && e.detail > 0) {
              e.preventDefault();
              e.stopPropagation();
            }
            justDragged.current = false;
          }}
        >
          {careerCards.map((card, i) => (
            <Card key={card.id} aria-label={card.label} {...(i === front ? {} : { inert: '' })}>
              {face(card)}
            </Card>
          ))}
        </Deck>

        <RailRow>
          <button
            type="button"
            aria-label="이전 시점"
            disabled={front === 0}
            onClick={() => jump(front - 1)}
          >
            <Icon name="prev" />
          </button>
          <Rail
            ref={rail}
            role="slider"
            tabIndex={0}
            aria-label="경력 시점"
            aria-valuemin={0}
            aria-valuemax={LAST}
            aria-valuenow={front}
            aria-valuetext={`${now.year}년 ${Number(now.month)}월, ${careerCards[front].label}`}
            onKeyDown={onKey}
            onPointerDown={onRailDown}
            onPointerMove={move}
            onPointerUp={onRailUp}
            onPointerCancel={onRailUp}
          >
            <div className="track" ref={track} style={vars({ months: LAST_MONTH + 1 })}>
              {YEARS.map((y, i) => (
                <span key={y} className="year" style={vars({ at: i * 12 })}>
                  {y}
                </span>
              ))}
              {bars.map((b) => (
                <i
                  key={`${b.card}-${b.at}-${b.lane}`}
                  className="bar"
                  data-on={b.card === front ? 'true' : undefined}
                  style={vars({ at: b.at, len: b.len, lane: b.lane })}
                />
              ))}
            </div>
            <i className="needle" />
          </Rail>
          <button
            type="button"
            aria-label="다음 시점"
            disabled={front === LAST}
            onClick={() => jump(front + 1)}
          >
            <Icon name="next" />
          </button>
        </RailRow>
      </div>
    </Career>
  );
}
