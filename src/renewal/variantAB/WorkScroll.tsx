import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';

import { screenNote, SECTION, workItems } from '../content';
import { Field, Frame, Head, Lead } from '../shared/layout.styles';
import ProjectDetail from '../shared/ProjectDetail';
import ProjectScreen from '../shared/ProjectScreen';
import { delay } from '../shared/useReveal';

import type { WorkScrollMode } from './workScrollScene';
import { ScrollWrap } from './workScroll.styles';

/** 무대를 화면에 붙여도 글이 다 들어가는 크기에서만 고정 장면을 씁니다. */
const PIN_QUERY = '(min-width: 1000px) and (min-height: 700px)';

const reducedMotion = () =>
  typeof window.matchMedia !== 'function' ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const indexFromHash = () => workItems.findIndex((w) => `#${w.anchor}` === window.location.hash);

/**
 * 판 AB 의 프로젝트 섹션 — 스크롤 장면.
 * 기본은 여섯 프로젝트가 차례로 놓인 평범한 목록이고(스크립트가 없거나 움직임 줄이기 설정이어도 그대로 읽힘),
 * 장면 모듈을 받은 뒤에야 무대가 화면에 붙고 스크롤이 프로젝트를 넘깁니다.
 */
export default function WorkScroll() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{ mode: WorkScrollMode; topOf: (i: number) => number } | null>(null);
  /** 장면이 붙으면 페이지가 길어지므로 아래 섹션 자리표(#ai 등)는 그 뒤에 한 번 다시 맞춥니다. */
  const landed = useRef(false);
  const [mode, setMode] = useState<WorkScrollMode | null>(null);
  const [live, setLive] = useState(false);
  const [at, setAt] = useState<{ index: number; exp: number | null }>({ index: 0, exp: null });
  const [hoverExp, setHoverExp] = useState<{ index: number; exp: number } | null>(null);

  useEffect(() => {
    if (reducedMotion()) return undefined;
    const mq = window.matchMedia(PIN_QUERY);
    const apply = () => setMode(mq.matches ? 'pin' : 'flow');
    apply();
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, []);

  const jump = useCallback((i: number) => {
    const scene = sceneRef.current;
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (scene?.mode === 'pin') window.scrollTo({ top: scene.topOf(i) });
    else document.getElementById(workItems[i].anchor)?.scrollIntoView({ block: 'start' });
  }, []);

  useEffect(() => {
    if (!mode) return undefined;
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    let cancelled = false;
    let stop: (() => void) | undefined;

    import('./workScrollScene')
      .then(({ startWorkScroll, pinScrollTop }) => {
        if (cancelled) return;
        stop = startWorkScroll(wrap, mode, {
          onStep: (index, exp) =>
            setAt((prev) => (prev.index === index && prev.exp === exp ? prev : { index, exp })),
        });
        sceneRef.current = { mode, topOf: (i) => pinScrollTop(wrap, i) };
        setLive(true);
        // 주소에 프로젝트 자리표가 붙어 들어왔으면 그 프로젝트로 갑니다.
        const i = indexFromHash();
        if (i >= 0) requestAnimationFrame(() => jump(i));
        else if (!landed.current && window.location.hash.length > 1) {
          const id = window.location.hash.slice(1);
          requestAnimationFrame(() =>
            document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' }),
          );
        }
        landed.current = true;
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      stop?.();
      sceneRef.current = null;
      setLive(false);
      setAt({ index: 0, exp: null });
    };
  }, [mode, jump]);

  // 명령 팔레트 · 주소의 #work-… 이동 — 고정 장면에서는 스크롤 위치로 바꿔 줍니다.
  useEffect(() => {
    const onHash = () => {
      const i = indexFromHash();
      if (i >= 0 && sceneRef.current?.mode === 'pin') jump(i);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [jump]);

  const onIndexClick = (e: MouseEvent, i: number) => {
    if (sceneRef.current?.mode !== 'pin') return; // 평범한 목록에서는 자리표 링크 그대로
    e.preventDefault();
    window.history.replaceState(null, '', `#${workItems[i].anchor}`);
    jump(i);
  };

  const pinned = live && mode === 'pin';

  return (
    <Field data-tone="paper" id={SECTION.work} aria-labelledby="work-title">
      <Frame>
        <Head id="work-title" data-reveal>
          프로젝트
        </Head>
        <Lead data-reveal style={{ ...delay(1), marginTop: 24 }}>
          실무에서 맡은 프로젝트 {workItems.length}건입니다. 화면 그림의 층 하나가 그 프로젝트에서
          한 일 한 줄과 짝을 이룹니다. {screenNote}
        </Lead>
      </Frame>

      <ScrollWrap ref={wrapRef}>
        <div className="stage">
          <Frame className="in">
            <nav className="index" aria-label="프로젝트 목록">
              {workItems.map((w, i) => (
                <a
                  key={w.id}
                  href={`#${w.anchor}`}
                  aria-current={pinned && at.index === i ? 'true' : undefined}
                  onClick={(e) => onIndexClick(e, i)}
                >
                  {w.project.title}
                </a>
              ))}
            </nav>

            <div className="items">
              {workItems.map((w, i) => {
                const exp =
                  hoverExp?.index === i ? hoverExp.exp : pinned && at.index === i ? at.exp : null;
                const pick = (e: number | null) =>
                  setHoverExp(e === null ? null : { index: i, exp: e });
                return (
                  <div key={w.id} id={w.anchor} className="item">
                    <div className="pic">
                      <ProjectScreen
                        item={w}
                        scrub={live}
                        open={!live && hoverExp?.index === i}
                        activeExp={exp}
                        onPickExp={pick}
                      />
                    </div>
                    <ProjectDetail item={w} activeExp={exp} onPickExp={pick} />
                  </div>
                );
              })}
            </div>
          </Frame>
        </div>
      </ScrollWrap>
    </Field>
  );
}
