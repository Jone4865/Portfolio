import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';

import type { WorkItem } from '../content';

import { screenFor } from './projectScreens';
import type { ScreenLayer, ScreenSpec } from './projectScreens';
import { Screen } from './projectScreen.styles';
import Face from './ScreenFaces';
import { useScreenDemo } from './useScreenDemo';

type ProjectScreenProps = {
  item: WorkItem;
  /** 층으로 벌어진 모습(true) · 납작한 화면(false) — CSS 가 사이를 이어 줍니다. */
  open?: boolean;
  /** 목록에서 — 스크롤에 맞춰 떨어져 있던 층이 한 화면으로 맞춰집니다. */
  assemble?: boolean;
  /** 강조할 경험 줄 순서 */
  activeExp?: number | null;
};

function Shell({ shell, en }: { shell: ScreenSpec['shell']; en: boolean }) {
  const nav = shell.nav.map((n, i) => (
    <span key={n} data-on={i === shell.on ? 'true' : undefined}>
      {n}
    </span>
  ));
  if (shell.layout === 'top') {
    return (
      <div className="sh sh-top">
        <header>
          <b>{shell.product}</b>
          <nav>{nav}</nav>
          <em>{shell.title === 'KR' && en ? 'EN' : shell.title}</em>
        </header>
      </div>
    );
  }
  return (
    <div className="sh sh-side">
      <aside>
        <b>{shell.product}</b>
        <nav>{nav}</nav>
      </aside>
      <header>{shell.title}</header>
    </div>
  );
}

function place(i: number, box?: ScreenLayer['box']): CSSProperties {
  const at: CSSProperties = box
    ? { left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%` }
    : { inset: 0 };
  // --i: 아래에서 몇 번째 층인지 — 벌어질 때의 높이에 씁니다.
  const layer = { '--i': i } as CSSProperties;
  return { ...layer, ...at };
}

const DARK = '(prefers-color-scheme: dark)';

/** '시스템' 테마는 방문자 기기의 설정을 그대로 따릅니다. */
function useSystemDark() {
  const [dark, setDark] = useState(() => !!window.matchMedia?.(DARK)?.matches);
  useEffect(() => {
    const mq = window.matchMedia?.(DARK);
    const apply = () => setDark(mq.matches);
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, []);
  return dark;
}

/**
 * 프로젝트 화면 — 실제 화면을 HTML 로 줄여 다시 만든 것이고, 안의 단추와 입력 칸은 바로 만질 수 있습니다.
 * 옆의 한 일에 올리면 층으로 벌어져 짝이 되는 층이 드러납니다. 만지는 동안에는 늘 납작합니다.
 */
export default function ProjectScreen({
  item,
  open = false,
  assemble = false,
  activeExp = null,
}: ProjectScreenProps) {
  const { project } = item;
  const spec = screenFor(item.id, project.title, project.experience);
  const demo = useScreenDemo();
  const systemDark = useSystemDark();
  const { theme } = demo.d;
  const themed = spec.layers.some((l) => l.kind === 'segment');
  const dark = themed && (theme === '다크' || (theme === '시스템' && systemDark));

  return (
    <Screen
      data-ui
      data-open={open ? 'true' : undefined}
      data-assemble={assemble ? 'true' : undefined}
      data-theme={dark ? 'dark' : undefined}
      aria-label={`${project.title} 예시 화면`}
    >
      <div className="ps-stack">
        <div className="ps-layer ps-base" style={place(0)} aria-hidden>
          <div className="ps-face">
            <Shell shell={spec.shell} en={demo.d.en} />
          </div>
        </div>
        {spec.layers.map((layer, i) => (
          <div
            key={layer.label}
            className="ps-layer"
            style={place(i + 1, layer.box)}
            data-main={layer.main ? 'true' : undefined}
            data-kind={layer.kind}
            data-on={activeExp === layer.exp ? 'true' : undefined}
          >
            <div className="ps-face">
              <Face layer={layer} demo={demo} />
            </div>
          </div>
        ))}
      </div>

      {/* 이름표는 기울어진 층 위에 얹으면 서로 겹쳐서, 비어 있는 오른쪽 아래에 모아 둡니다. */}
      <ul className="ps-legend" aria-hidden>
        {spec.layers.map((layer) => (
          <li key={layer.label} data-on={activeExp === layer.exp ? 'true' : undefined}>
            {layer.label}
          </li>
        ))}
      </ul>
    </Screen>
  );
}
