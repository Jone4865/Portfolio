import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from 'react';

import autumn from 'assets/image/glass/autumn.webp';
import spring4 from 'assets/image/glass/spring.webp';
import summer from 'assets/image/glass/summer.webp';
import winter from 'assets/image/glass/winter.webp';
import { aiWorkflow, earlierProjects, splitExperience, workItems } from 'renewal/content';
import type { WorkItem } from 'renewal/content';
import Icon from 'renewal/shared/Icon';

import { Card, Career, Deck, Rail, RailRow, Years } from './careerRail.styles';
import { prefersReducedMotion, spring } from './spring';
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
/** 올해 — 가장 최근 프로젝트. 처음에 이 카드가 보입니다. */
const HOME = LAST - 1;
const SHOW_MS = 520;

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

/** 경력 — 올해가 먼저 보이고, 연도 · 화살표 · 레일을 누를 때만 그 시점의 프로젝트로 바뀝니다. */
export default function CareerRail({ onOpen, onHow }: CareerRailProps) {
  const [front, setFront] = useState(HOME);
  const scene = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const year = useRef<HTMLSpanElement>(null);
  const month = useRef<HTMLElement>(null);
  const position = useRef(HOME);
  const shown = useRef(HOME);
  const stop = useRef(() => {});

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

  /** 그 자리에서 부드럽게 한 번 나타납니다. */
  const show = (el: HTMLElement | null) => {
    if (prefersReducedMotion()) return;
    el?.animate?.(
      [
        { opacity: 0, transform: 'translateY(14px)' },
        { opacity: 1, transform: 'none' },
      ],
      {
        duration: SHOW_MS,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    );
  };

  /** 옆 카드는 한 장 넘기고, 먼 시점은 사이의 카드를 거치지 않고 바로 보여 줍니다. */
  const go = (to: number) => {
    const target = Math.max(0, Math.min(LAST, to));
    stop.current();
    if (Math.abs(target - position.current) > 1.01) {
      place(target);
      show(deck.current);
      return;
    }
    stop.current = spring({
      from: position.current,
      to: target,
      stiffness: 150,
      damping: 22,
      rest: 0.002,
      onUpdate: place,
    });
  };

  useEffect(() => {
    place(position.current);
    const onResize = () => place(position.current);
    window.addEventListener('resize', onResize);
    return () => {
      stop.current();
      window.removeEventListener('resize', onResize);
    };
  }, [place]);

  // 처음 보일 때 한 번만 나타나고, 그 뒤로는 스크롤에 반응하지 않습니다.
  useEffect(() => {
    const el = scene.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      show(deck.current);
    });
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);

  /** 레일에서 누른 달의 프로젝트로 갑니다. */
  const onRailClick = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const offset = (e.clientX - r.left - r.width / 2) / monthWidth();
    go(Math.round(positionAt(monthAt(position.current) + offset)));
  };

  // 위아래 화살표와 Home · End 는 페이지 스크롤에 남겨 둡니다.
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    go(front + (e.key === 'ArrowLeft' ? -1 : 1));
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
              onClick={() => go(firstCardOf(y))}
            >
              {y}
            </button>
          ))}
        </Years>
        <p className="now" aria-hidden>
          <span ref={year}>{monthLabel(careerCards[HOME].at).year}</span>
          <small ref={month}>{monthLabel(careerCards[HOME].at).month}</small>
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

        <Deck ref={deck}>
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
            onClick={() => go(front - 1)}
          >
            <Icon name="prev" />
          </button>
          <Rail
            role="slider"
            tabIndex={0}
            aria-label="경력 시점"
            aria-valuemin={0}
            aria-valuemax={LAST}
            aria-valuenow={front}
            aria-valuetext={`${now.year}년 ${Number(now.month)}월, ${careerCards[front].label}`}
            onKeyDown={onKey}
            onClick={onRailClick}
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
            onClick={() => go(front + 1)}
          >
            <Icon name="next" />
          </button>
        </RailRow>
      </div>
    </Career>
  );
}
