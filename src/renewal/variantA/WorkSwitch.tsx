import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';

import { screenNote, SECTION, workItems } from '../content';
import Icon from '../shared/Icon';
import { Field, Frame, Head } from '../shared/layout.styles';
import ProjectDetail from '../shared/ProjectDetail';
import ProjectScreen from '../shared/ProjectScreen';
import { delay } from '../shared/useReveal';

import { WorkGrid } from './workSwitch.styles';

/** 마우스가 목록 위를 지나가기만 할 때 바뀌지 않도록 잠깐 기다립니다(ms). */
const HOVER_WAIT = 110;

const indexFromHash = () => workItems.findIndex((w) => `#${w.anchor}` === window.location.hash);

/**
 * 판 A 의 프로젝트 섹션 — 왼쪽 목록에서 고르면 오른쪽 화면 그림과 글이 바뀝니다.
 * 마우스를 올리면 미리 보이고, 누르면 고정되고, 목록에서 ↑ ↓ 로도 넘깁니다.
 * '모두 펼치기'를 누르면 여섯 개가 평범한 긴 목록으로 풀립니다.
 */
export default function WorkSwitch() {
  const sectionRef = useRef<HTMLElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>();
  const [index, setIndex] = useState(() => Math.max(0, indexFromHash()));
  const [all, setAll] = useState(false);
  const [layers, setLayers] = useState(false);
  const [activeExp, setActiveExp] = useState<number | null>(null);
  const current = workItems[index];

  const pick = useCallback((i: number) => {
    setIndex(i);
    setActiveExp(null);
  }, []);

  // 주소의 #work-… 로 들어오거나 명령 팔레트가 보내면 그 프로젝트를 고릅니다.
  useEffect(() => {
    const onHash = () => {
      const i = indexFromHash();
      if (i < 0) return;
      pick(i);
      if (!document.getElementById(workItems[i].anchor)) {
        // 한 줄로 쌓이는 폭에서는 목록이 화면을 다 차지하므로 고른 프로젝트로 바로 내려갑니다.
        const stacked = window.matchMedia('(max-width: 899px)').matches;
        const target = stacked ? document.getElementById('work-panel') : sectionRef.current;
        target?.scrollIntoView({ block: 'start' });
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [pick]);

  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  const onHover = (e: PointerEvent, i: number) => {
    // 스크롤로 목록이 마우스 밑에 들어온 것만으로는 바꾸지 않습니다 — 실제로 움직였을 때만.
    if (e.pointerType !== 'mouse' || (e.movementX === 0 && e.movementY === 0)) return;
    clearTimeout(hoverTimer.current);
    if (i === index) return;
    hoverTimer.current = setTimeout(() => pick(i), HOVER_WAIT);
  };

  const onKey = (e: KeyboardEvent) => {
    const last = workItems.length - 1;
    let next = index;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = index === last ? 0 : index + 1;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;
    else return;
    e.preventDefault();
    pick(next);
    tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  const open = layers || activeExp !== null;

  return (
    <Field data-tone="paper" id={SECTION.work} ref={sectionRef} aria-labelledby="work-title">
      <Frame>
        <WorkGrid data-all={all ? 'true' : undefined}>
          <div className="side">
            <Head id="work-title" data-reveal>
              프로젝트
            </Head>

            {!all && (
              <div
                className="index"
                role="tablist"
                aria-label="프로젝트 목록"
                aria-orientation="vertical"
                ref={tabsRef}
                onKeyDown={onKey}
                onPointerLeave={() => clearTimeout(hoverTimer.current)}
                data-reveal
                style={delay(1)}
              >
                {workItems.map((w, i) => (
                  <button
                    key={w.id}
                    type="button"
                    role="tab"
                    id={`tab-${w.id}`}
                    aria-selected={i === index}
                    aria-controls="work-panel"
                    tabIndex={i === index ? 0 : -1}
                    onClick={() => pick(i)}
                    onPointerMove={(e) => onHover(e, i)}
                  >
                    <span className="name">{w.project.title}</span>
                    <span className="when">{w.project.date}</span>
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              className="toggle"
              aria-pressed={all}
              onClick={() => setAll((v) => !v)}
            >
              {all ? '목록에서 골라 보기' : `${workItems.length}개 모두 펼치기`}
            </button>
            <p className="note">{screenNote}</p>
          </div>

          {all ? (
            <div className="view">
              {workItems.map((w) => (
                <div key={w.id} id={w.anchor} className="one">
                  <ProjectScreen item={w} />
                  <ProjectDetail item={w} />
                </div>
              ))}
            </div>
          ) : (
            <div
              className="view"
              id="work-panel"
              role="tabpanel"
              aria-labelledby={`tab-${current.id}`}
              tabIndex={0}
            >
              <div key={current.id} className="one swap">
                <div className="pic">
                  <ProjectScreen
                    item={current}
                    open={open}
                    activeExp={activeExp}
                    onPickExp={setActiveExp}
                  />
                  <button
                    type="button"
                    className="layers"
                    aria-pressed={layers}
                    onClick={() => setLayers((v) => !v)}
                  >
                    <Icon name="layers" />
                    {layers ? '한 화면으로 보기' : '층으로 나눠 보기'}
                  </button>
                </div>
                <ProjectDetail item={current} activeExp={activeExp} onPickExp={setActiveExp} />
              </div>
            </div>
          )}
        </WorkGrid>
      </Frame>
    </Field>
  );
}
