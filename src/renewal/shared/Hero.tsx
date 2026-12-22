import { MOD_KEY } from 'component/palette/CommandPalette';

import { coreStack, hero, navLinks, profile, RECENT_COUNT, SECTION, workItems } from '../content';
import { goTo } from '../usePaletteItems';

import Icon from './Icon';
import { Button, Frame } from './layout.styles';
import WorkPanel from './WorkPanel';
import { Bar, HeroField, Strip } from './hero.styles';

type TopBarProps = { onOpenPalette: () => void };

/** 위쪽 줄 — 이름, 섹션 링크, 명령 팔레트 단추 */
export function TopBar({ onOpenPalette }: TopBarProps) {
  return (
    <Bar>
      <a className="mark" href={`#${SECTION.top}`}>
        {profile.name}
      </a>
      <nav aria-label="섹션">
        {navLinks.map((l) => (
          <a key={l.href} href={l.href}>
            {l.label}
          </a>
        ))}
      </nav>
      <button
        type="button"
        className="find"
        aria-haspopup="dialog"
        aria-label="명령 팔레트 열기 — 프로젝트로 바로 이동"
        onClick={onOpenPalette}
      >
        <Icon name="search" />
        <span>찾기</span>
        <kbd aria-hidden>{MOD_KEY} K</kbd>
      </button>
    </Bar>
  );
}

/** 판 A · AB 의 첫 화면 — 제목 줄 아래로 작업 패널이 화면 폭을 채웁니다. */
export default function Hero({ onOpenPalette }: TopBarProps) {
  return (
    <HeroField data-tone="stage" as="header">
      <Frame>
        <TopBar onOpenPalette={onOpenPalette} />

        <div className="intro">
          <h1>
            {hero.titleLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h1>
          <div className="side">
            <p>{hero.lead}</p>
            <div className="acts">
              <Button href={`#${SECTION.work}`}>
                프로젝트 보기
                <Icon name="down" />
              </Button>
              <span className="ways">
                <a className="reach" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
                <a className="reach" href={profile.phoneTel}>
                  {profile.phone}
                </a>
              </span>
            </div>
            <p className="recent">
              <span>최근 프로젝트</span>
              {workItems.slice(0, RECENT_COUNT).map((w) => (
                <a
                  key={w.id}
                  href={`#${w.anchor}`}
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(w.anchor);
                  }}
                >
                  {w.project.title}
                </a>
              ))}
            </p>
          </div>
        </div>

        <div className="panel">
          <WorkPanel />
        </div>

        <Strip>
          <p className="note">{hero.panelNote}</p>
          <ul aria-label="주로 쓰는 기술">
            {coreStack.map((t) => (
              <li key={t.name}>
                <span aria-hidden>{t.icon}</span>
                {t.name}
              </li>
            ))}
            <li className="count">실무 프로젝트 {workItems.length}건</li>
          </ul>
        </Strip>
      </Frame>
    </HeroField>
  );
}
