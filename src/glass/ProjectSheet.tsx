import { useCallback, useEffect, useRef } from 'react';
import type { PointerEvent } from 'react';

import { splitExperience, workItems } from 'renewal/content';
import Icon from 'renewal/shared/Icon';

import { KeyLink } from './glassRoot.styles';
import { Sheet } from './projectSheet.styles';
import { createVelocity, rubber, spring } from './spring';

type ProjectSheetProps = {
  /** 보여 줄 프로젝트 — null 이면 닫혀 있습니다. */
  index: number | null;
  onChange: (index: number | null) => void;
};

const CLOSE_RATIO = 0.3;
const CLOSE_SPEED = 900;

/** 타일을 누르면 올라오는 시트. 손잡이를 끌어내리거나 Esc, 바깥을 눌러 닫습니다. */
export default function ProjectSheet({ index, onChange }: ProjectSheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const y = useRef(0);
  const stop = useRef(() => {});
  const drag = useRef<{ from: number; y0: number } | null>(null);
  const speed = useRef(createVelocity());
  const open = index !== null;

  const place = useCallback((value: number) => {
    y.current = value;
    if (plate.current) plate.current.style.transform = `translate3d(0, ${value}px, 0)`;
    const h = dialog.current?.offsetHeight || 1;
    dialog.current?.style.setProperty('--shade', String(Math.max(0, Math.min(1, 1 - value / h))));
  }, []);

  const close = useCallback(
    (velocity = 0) => {
      stop.current();
      stop.current = spring({
        from: y.current,
        to: (dialog.current?.offsetHeight ?? 800) + 40,
        velocity,
        stiffness: 210,
        damping: 30,
        rest: 4,
        onUpdate: place,
        onDone: () => {
          dialog.current?.close?.();
          onChange(null);
        },
      });
    },
    [onChange, place],
  );

  useEffect(() => {
    const el = dialog.current;
    if (!open || !el || el.open) return;
    if (el.showModal) el.showModal();
    else el.setAttribute('open', '');
    title.current?.focus({ preventScroll: true });
    stop.current();
    stop.current = spring({
      from: el.offsetHeight,
      to: 0,
      stiffness: 230,
      damping: 23,
      onUpdate: place,
    });
  }, [open, place]);

  useEffect(() => {
    if (body.current) body.current.scrollTop = 0;
  }, [index]);

  // 시트 밖에서 굴린 휠이 뒤의 페이지를 움직이지 않게 합니다.
  useEffect(() => {
    const el = dialog.current;
    const onWheel = (e: WheelEvent) => {
      const scroller = body.current;
      const inside = scroller?.contains(e.target as Node);
      if (!inside || (scroller && scroller.scrollHeight <= scroller.clientHeight))
        e.preventDefault();
    };
    el?.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      stop.current();
      el?.removeEventListener('wheel', onWheel);
    };
  }, []);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest('button') || e.button !== 0) return;
    stop.current();
    drag.current = { from: e.clientY, y0: y.current };
    speed.current.reset();
    speed.current.push(e.clientY);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    speed.current.push(e.clientY);
    const next = drag.current.y0 + e.clientY - drag.current.from;
    place(next < 0 ? rubber(next, 120) : next);
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    const v = speed.current.read();
    const h = dialog.current?.offsetHeight ?? 800;
    if (v > CLOSE_SPEED || (v > -200 && y.current > h * CLOSE_RATIO)) {
      close(v);
      return;
    }
    stop.current = spring({
      from: y.current,
      to: 0,
      velocity: v,
      stiffness: 280,
      damping: 22,
      onUpdate: place,
    });
  };

  const item = index === null ? null : workItems[index];
  const project = item?.project;
  const count = workItems.length;
  const prev = index === null ? 0 : (index + count - 1) % count;
  const next = index === null ? 0 : (index + 1) % count;

  return (
    <Sheet
      ref={dialog}
      aria-labelledby="sheet-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      {project && (
        <div className="plate" ref={plate}>
          <div
            className="grip"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <div>
              <h2 id="sheet-title" ref={title} tabIndex={-1}>
                {project.title}
              </h2>
              <p className="purpose">{project.subTitle}</p>
            </div>
            <button type="button" aria-label="닫기" onClick={() => close()}>
              <Icon name="close" />
            </button>
          </div>

          <div className="body" ref={body}>
            <p className="meta">
              <span>{project.key}</span>
              <span>{project.date}</span>
              <span>팀 구성: {project.people}</span>
            </p>
            <div className="rows">
              {project.notes && (
                <dl>
                  {project.notes.map((n) => (
                    <div key={n.label}>
                      <dt>{n.label}</dt>
                      <dd>{n.text}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <section>
                <h3>한 일</h3>
                <ul className="did">
                  {project.experience.map((line) => {
                    const [what, so] = splitExperience(line);
                    return (
                      <li key={line}>
                        {what}
                        {so && <span className="so"> → {so}</span>}
                      </li>
                    );
                  })}
                </ul>
              </section>
              {project.soloNote && (
                <section>
                  <h3>혼자 맡은 일</h3>
                  <p>{project.soloNote}</p>
                </section>
              )}
              <section>
                <h3>기술</h3>
                <ul className="stack">
                  {project.stack.map((s) => (
                    <li key={s.name}>
                      <span aria-hidden>{s.icon}</span>
                      {s.name}
                    </li>
                  ))}
                </ul>
              </section>
              {project.link && (
                <section>
                  <h3>링크</h3>
                  <p className="links">
                    {project.link.map((l) => (
                      <KeyLink
                        key={l.url}
                        href={l.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} ${l.name} (새 탭)`}
                      >
                        {l.name}
                        <Icon name="out" size={14} />
                      </KeyLink>
                    ))}
                  </p>
                </section>
              )}
            </div>
          </div>

          <div className="step">
            <button
              type="button"
              aria-label={`이전 프로젝트 ${workItems[prev].project.title}`}
              onClick={() => onChange(prev)}
            >
              <Icon name="prev" />
              <span>{workItems[prev].project.title}</span>
            </button>
            <button
              type="button"
              aria-label={`다음 프로젝트 ${workItems[next].project.title}`}
              onClick={() => onChange(next)}
            >
              <span>{workItems[next].project.title}</span>
              <Icon name="next" />
            </button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
