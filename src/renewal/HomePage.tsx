import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { MOD_KEY } from 'component/palette/CommandPalette';

import { hero, navLinks, profile, SECTION, workItems } from './content';
import AiWorkflow from './shared/AiWorkflow';
import { removeFirstPaint } from './shared/firstPaint';
import Icon from './shared/Icon';
import { Button, Frame } from './shared/layout.styles';
import { About, Contact, Lists } from './shared/Sections';
import WaveTitle from './shared/WaveTitle';
import WorkList from './shared/WorkList';
import type { PageProps } from './types';
import { useKeySearch } from './useKeySearch';

import BlocksStage from './stage/BlocksStage';
import { HudBar, Playground } from './homePage.styles';
import PreviewLine from './shared/PreviewLine';
import ProjectDrawer from './shared/ProjectDrawer';

/** 첫 페이지 — 3D 블록 첫 화면 + 스크롤해도 따라오는 이름 · 연락처 + 평범한 목록 */
export default function HomePage({ onOpenPalette }: PageProps) {
  const [picked, setPicked] = useState<number | null>(null);
  /** 블록에 올린 것과 이름 줄에 올린 것 — 미리보기는 둘 다, 블록 띄우기는 이름 줄만 씁니다. */
  const [onBlock, setOnBlock] = useState<number | null>(null);
  const [onName, setOnName] = useState<number | null>(null);
  const [flat, setFlat] = useState(false);
  const preview = onName ?? onBlock;
  const change = useCallback((i: number | null) => setPicked(i), []);
  const shownItem = preview === null ? null : workItems[preview].project;
  /** 터치 화면에서는 끌면 페이지가 스크롤되므로 '밀기'를 안내하지 않습니다. */
  const touch = useMemo(
    () => typeof window.matchMedia === 'function' && window.matchMedia('(hover: none)').matches,
    [],
  );

  const stageRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const keys = useKeySearch({ active: picked === null, inputRef, stageRef, onOpen: setPicked });
  const first = keys.found?.length ? workItems[keys.found[0]].project.title : null;
  const enter = touch ? 'enter 키로' : 'Enter 로';
  const answer =
    keys.found &&
    (first ? `${keys.found.length}건, ${enter} ${first} 열기` : '맞는 프로젝트가 없습니다.');

  /** 안내 줄에 들어올 수 있는 모든 글 — 높이를 가장 긴 글에 맞춰 두려고 겹쳐 놓습니다. */
  const spare = useMemo(
    () => [
      '이름, 기술, 초성으로 프로젝트를 찾습니다.',
      touch
        ? '키를 눌러 보십시오. 이름, 기술, 초성으로 프로젝트를 찾습니다.'
        : '키보드를 쳐 보십시오. 이름, 기술, 초성으로 프로젝트를 찾습니다.',
      '맞는 프로젝트가 없습니다.',
      ...workItems.flatMap((w) => [
        <>
          <b>{w.project.title}</b> {w.project.subTitle}
        </>,
        `${workItems.length}건, ${enter} ${w.project.title} 열기`,
      ]),
    ],
    [touch, enter],
  );

  useLayoutEffect(removeFirstPaint, []);

  return (
    <>
      <HudBar data-tone="stage">
        <Frame className="in">
          <a className="mark" href={`#${SECTION.top}`}>
            {profile.name}
            <span>프론트엔드 개발자</span>
          </a>
          <nav aria-label="섹션">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <div className="reach">
            <a href={`mailto:${profile.email}`} aria-label={`메일 ${profile.email}`}>
              <Icon name="mail" />
              <span>{profile.email}</span>
            </a>
            <a href={profile.phoneTel} aria-label={`전화 ${profile.phone}`}>
              <Icon name="phone" />
              <span>{profile.phone}</span>
            </a>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label="명령 팔레트 열기 — 프로젝트로 바로 이동"
              onClick={onOpenPalette}
            >
              <Icon name="search" />
              <kbd aria-hidden>{MOD_KEY} K</kbd>
            </button>
          </div>
        </Frame>
      </HudBar>

      <Playground ref={stageRef} data-tone="stage" as="header">
        <BlocksStage
          active={picked === null}
          focus={onName ?? picked}
          text={keys.shownText}
          found={keys.shownFound}
          sceneRef={keys.sceneRef}
          onKey={keys.onKey}
          onDemo={keys.setDemo}
          onHover={setOnBlock}
          onPick={setPicked}
          onStatic={setFlat}
        />
        <Frame className="hud">
          <div className="intro">
            <WaveTitle lines={hero.titleLines} beat={keys.beat} />
            <p>{hero.lead}</p>
            <div className="go">
              <Button href={`#${SECTION.work}`}>
                목록으로 보기
                <Icon name="down" />
              </Button>
              {/* 전역 스타일이 달라 라우터로 넘기지 않고 새로 엽니다. */}
              <Button href="/v2/" data-kind="quiet">
                다른 버전 보기
              </Button>
            </div>
            {/* 위 줄에 주소가 다 안 들어가는 폭에서만 보입니다. */}
            <div className="ways">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <a href={profile.phoneTel}>{profile.phone}</a>
            </div>
          </div>

          <div className="dock">
            <PreviewLine spare={spare}>
              {shownItem ? (
                <>
                  <b>{shownItem.title}</b> {shownItem.subTitle}
                </>
              ) : answer ? (
                answer
              ) : flat ? (
                '이름, 기술, 초성으로 프로젝트를 찾습니다.'
              ) : touch ? (
                '키를 눌러 보십시오. 이름, 기술, 초성으로 프로젝트를 찾습니다.'
              ) : (
                '키보드를 쳐 보십시오. 이름, 기술, 초성으로 프로젝트를 찾습니다.'
              )}
            </PreviewLine>
            <label className="find">
              <Icon name="search" />
              <input
                ref={inputRef}
                type="text"
                inputMode="search"
                enterKeyHint="go"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label="프로젝트 찾기"
                placeholder="프로젝트 찾기"
                value={keys.query}
                onChange={(e) => keys.setQuery(e.target.value)}
                onKeyDown={keys.onInputKeyDown}
              />
            </label>
            <span className="say" role="status">
              {answer}
            </span>
            <ul aria-label="프로젝트 열기">
              {workItems.map((w, i) => (
                <li key={w.id}>
                  <button
                    type="button"
                    data-on={preview === i || keys.shownFound?.includes(i) ? 'true' : undefined}
                    data-dim={keys.shownFound && !keys.shownFound.includes(i) ? 'true' : undefined}
                    onClick={() => setPicked(i)}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setOnName(i)}
                    onPointerLeave={() => setOnName(null)}
                    onFocus={(e) => e.target.matches(':focus-visible') && setOnName(i)}
                    onBlur={() => setOnName(null)}
                  >
                    {w.project.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Frame>
      </Playground>

      <ProjectDrawer index={picked} onChange={change} />
      <WorkList />
      <AiWorkflow />
      <About />
      <Lists />
      <Contact />
    </>
  );
}
