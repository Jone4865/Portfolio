import { useCallback, useLayoutEffect, useMemo, useState } from 'react';

import { MOD_KEY } from 'component/palette/CommandPalette';

import { hero, navLinks, profile, SECTION, workItems } from '../content';
import AiWorkflow from '../shared/AiWorkflow';
import { removeFirstPaint } from '../shared/firstPaint';
import Icon from '../shared/Icon';
import { Button, Frame } from '../shared/layout.styles';
import { About, Contact, Lists } from '../shared/Sections';
import WorkList from '../shared/WorkList';
import type { PageProps } from '../types';

import BlocksStage from './BlocksStage';
import { HudBar, Playground } from './pageC.styles';
import ProjectDrawer from './ProjectDrawer';

/** 판 C — 플레이그라운드. 3D 블록 첫 화면 + 스크롤해도 따라오는 이름 · 연락처 + 평범한 목록 */
export default function PageC({ onOpenPalette }: PageProps) {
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

      <Playground data-tone="stage" as="header">
        <BlocksStage
          active={picked === null}
          focus={onName ?? picked}
          onHover={setOnBlock}
          onPick={setPicked}
          onStatic={setFlat}
        />
        <Frame className="hud">
          <div className="intro">
            <h1>
              {hero.titleLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h1>
            <p>{hero.lead}</p>
            <Button href={`#${SECTION.work}`}>
              목록으로 보기
              <Icon name="down" />
            </Button>
            {/* 위 줄에 주소가 다 안 들어가는 폭에서만 보입니다. */}
            <div className="ways">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <a href={profile.phoneTel}>{profile.phone}</a>
            </div>
          </div>

          <div className="dock">
            <p className="preview">
              {shownItem ? (
                <>
                  <b>{shownItem.title}</b> {shownItem.subTitle}
                </>
              ) : flat ? (
                '이름이 적힌 칸을 누르면 프로젝트가 열립니다.'
              ) : touch ? (
                '빈 곳을 누르면 블록이 튀어 오릅니다. 이름이 적힌 블록을 누르면 프로젝트가 열립니다.'
              ) : (
                '블록을 밀거나 빈 곳을 눌러 보십시오. 이름이 적힌 블록을 누르면 프로젝트가 열립니다.'
              )}
            </p>
            <ul aria-label="프로젝트 열기">
              {workItems.map((w, i) => (
                <li key={w.id}>
                  <button
                    type="button"
                    data-on={preview === i ? 'true' : undefined}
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
      <AiWorkflow withPanel />
      <About />
      <Lists />
      <Contact />
    </>
  );
}
