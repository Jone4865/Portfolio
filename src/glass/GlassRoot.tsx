import { useCallback, useLayoutEffect, useState } from 'react';

import { MAIN_CONTENT_ID } from 'constants/layout';
import { aiWorkflow, profile, SECTION, updatedAt } from 'renewal/content';
import Icon from 'renewal/shared/Icon';
import { removeFirstPaint } from 'renewal/shared/firstPaint';

import CareerRail from './CareerRail';
import { Foot, GlassGlobal, Header, Skip } from './glassRoot.styles';
import GlassStage from './GlassStage';
import PressPanel, { PANEL_ID } from './PressPanel';
import type { PanelTab } from './PressPanel';
import ProjectSheet from './ProjectSheet';

/** 유리 창 버전(/v2/). 내용은 기본 버전과 같은 원본(renewal/content)을 읽습니다. */
export default function GlassRoot() {
  const [picked, setPicked] = useState<number | null>(null);
  const [tab, setTab] = useState<PanelTab>('how');
  useLayoutEffect(removeFirstPaint, []);

  const showHow = useCallback(() => {
    setTab('how');
    document.getElementById(PANEL_ID)?.scrollIntoView({ block: 'start' });
  }, []);

  return (
    <>
      <GlassGlobal />
      <Skip href={`#${MAIN_CONTENT_ID}`}>본문 바로가기</Skip>
      <Header>
        <a className="mark" href={`#${MAIN_CONTENT_ID}`}>
          {profile.name}
          <span>프론트엔드 개발자</span>
        </a>
        <nav aria-label="섹션">
          <a href={`#${SECTION.work}`}>프로젝트</a>
          <a href="#career">경력</a>
          <a href={`#${PANEL_ID}`} onClick={() => setTab('how')}>
            일하는 방식
          </a>
          <a href={`#${PANEL_ID}`} onClick={() => setTab('about')}>
            소개
          </a>
          <a href={`#${PANEL_ID}`} onClick={() => setTab('contact')}>
            연락처
          </a>
        </nav>
        <div className="reach">
          <a href={`mailto:${profile.email}`} aria-label={`메일 ${profile.email}`}>
            <Icon name="mail" />
          </a>
          <a href={profile.phoneTel} aria-label={`전화 ${profile.phone}`}>
            <Icon name="phone" />
          </a>
        </div>
        {/* 전역 스타일이 달라 라우터로 넘기지 않고 새로 엽니다. */}
        <a className="version" href="/">
          기본 버전 보기
        </a>
      </Header>

      <main id={MAIN_CONTENT_ID}>
        <GlassStage onOpen={setPicked} />
        <CareerRail onOpen={setPicked} onHow={showHow} />
        <PressPanel tab={tab} onTab={setTab} onOpen={setPicked} />
      </main>

      <Foot>
        <span>{profile.name} 포트폴리오</span>
        <a href={aiWorkflow.link.url} target="_blank" rel="noopener noreferrer">
          Jone Lab
        </a>
        <a href={profile.github} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        <span>{updatedAt} 수정</span>
      </Foot>

      <ProjectSheet index={picked} onChange={setPicked} />
    </>
  );
}
