import type { CSSProperties } from 'react';

import type { WorkItem } from '../content';

import { screenFor } from './projectScreens';
import type { ScreenLayer, ScreenSpec } from './projectScreens';
import { Screen } from './projectScreen.styles';

type ProjectScreenProps = {
  item: WorkItem;
  /** 층으로 벌어진 모습(true) · 납작한 화면(false) — CSS 가 사이를 이어 줍니다. */
  open?: boolean;
  /** 스크롤 장면이 --tilt · --lift 를 직접 움직일 때 — CSS 전환을 끕니다. */
  scrub?: boolean;
  /** 강조할 경험 줄 순서 */
  activeExp?: number | null;
  onPickExp?: (exp: number | null) => void;
};

function Shell({ shell }: { shell: ScreenSpec['shell'] }) {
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
          <em>{shell.title}</em>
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

function Face({ layer }: { layer: ScreenLayer }) {
  switch (layer.kind) {
    case 'doc':
      return (
        <div className="f-doc">
          {layer.tools.length > 0 && (
            <p className="tools">
              {layer.tools.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </p>
          )}
          <b>{layer.title}</b>
          {layer.lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      );
    case 'approval':
      return (
        <div className="f-rows">
          <b>{layer.title}</b>
          {layer.steps.map((s) => (
            <p key={s.role}>
              {s.role}
              <span className="pill" data-on={s.done ? 'true' : undefined}>
                {s.state}
              </span>
            </p>
          ))}
        </div>
      );
    case 'segment':
      return (
        <div className="f-seg">
          <b>{layer.title}</b>
          <p className="seg">
            {layer.options.map((o, i) => (
              <span key={o} data-on={i === layer.on ? 'true' : undefined}>
                {o}
              </span>
            ))}
          </p>
          <p className="note">{layer.note}</p>
        </div>
      );
    case 'toolbar':
      return (
        <div className="f-bar">
          {layer.tabs && (
            <p className="tabs">
              {layer.tabs.map((t, i) => (
                <span key={t} data-on={i === 1 ? 'true' : undefined}>
                  {t}
                </span>
              ))}
            </p>
          )}
          <p className="chips">
            {layer.chips.map((c, i) => (
              <span key={c} data-on={i === layer.on ? 'true' : undefined}>
                {c}
              </span>
            ))}
          </p>
          {layer.action && <span className="btn">{layer.action}</span>}
        </div>
      );
    case 'table':
      return (
        <div className="f-table">
          <p className="tr th">
            {layer.cols.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </p>
          {layer.rows.map((r) => (
            <p className="tr" key={r[0]}>
              {r.map((cell, ci) => (
                <span key={ci}>{ci === layer.pillCol ? <i className="pill">{cell}</i> : cell}</span>
              ))}
            </p>
          ))}
          {layer.pager && (
            <p className="pager">
              {Array.from({ length: layer.pager }, (_, i) => (
                <span key={i} data-on={i === 0 ? 'true' : undefined}>
                  {i + 1}
                </span>
              ))}
            </p>
          )}
        </div>
      );
    case 'map':
      return (
        <div className="f-map">
          <svg viewBox="0 0 220 160" preserveAspectRatio="xMidYMid slice">
            <path
              className="road"
              d="M-10 52 80 70l70-46 80 30M80 70l24 100M150 24l-12-40M-10 118l114 4 126-26"
            />
            <path className="water" d="M-10 150c40-18 70-6 110 0s90-14 130-6v30H-10Z" />
            <circle className="pin" cx="80" cy="70" r="6" />
            <circle className="pin" cx="164" cy="96" r="6" />
          </svg>
          <p className="places">
            {layer.places.map((p) => (
              <span key={p}>{p}</span>
            ))}
          </p>
        </div>
      );
    case 'form':
      return (
        <div className="f-form">
          {layer.fields.map((f) => (
            <p key={f.label} data-error={f.error ? 'true' : undefined}>
              <span className="lbl">{f.label}</span>
              <span className="input">{f.value}</span>
              {f.error && <span className="err">{f.error}</span>}
            </p>
          ))}
          <span className="btn">{layer.submit}</span>
        </div>
      );
    case 'pdf':
      return (
        <div className="f-pdf">
          <div className="sheet">
            <b>{layer.title}</b>
            {layer.lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
          <span className="btn">{layer.action}</span>
        </div>
      );
    case 'banner':
      return (
        <div className="f-banner">
          <b>{layer.title}</b>
          <p>{layer.sub}</p>
          <p className="dots">
            {Array.from({ length: layer.count }, (_, i) => (
              <span key={i} data-on={i === 0 ? 'true' : undefined} />
            ))}
          </p>
        </div>
      );
    case 'chat':
      return (
        <div className="f-chat">
          {layer.messages.map((m) => (
            <p key={m.text} data-mine={m.mine ? 'true' : undefined}>
              {m.text}
            </p>
          ))}
        </div>
      );
    case 'code':
      return (
        <pre className="f-code">
          <code>{layer.lines.join('\n')}</code>
        </pre>
      );
    default:
      return null;
  }
}

function place(i: number, box?: ScreenLayer['box']): CSSProperties {
  const at: CSSProperties = box
    ? { left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%` }
    : { inset: 0 };
  // --i: 아래에서 몇 번째 층인지 — 벌어질 때의 높이에 씁니다.
  const layer = { '--i': i } as CSSProperties;
  return { ...layer, ...at };
}

/**
 * 프로젝트 화면 구성 그림 — 실제 화면을 HTML 로 줄여 다시 만든 것입니다.
 * 납작할 때는 한 화면으로 보이고, 벌어지면 층마다 짝이 되는 한 일의 이름표가 오른쪽 아래에 나타납니다.
 */
export default function ProjectScreen({
  item,
  open = false,
  scrub = false,
  activeExp = null,
  onPickExp,
}: ProjectScreenProps) {
  const { project } = item;
  const spec = screenFor(item.id, project.title, project.experience);

  return (
    <Screen
      data-ui
      data-open={open ? 'true' : undefined}
      data-scrub={scrub ? 'true' : undefined}
      aria-label={`${project.title} 화면 구성 그림`}
      role="img"
    >
      <div className="ps-stack" aria-hidden>
        <div className="ps-layer" style={place(0)}>
          <div className="ps-face">
            <Shell shell={spec.shell} />
          </div>
        </div>
        {spec.layers.map((layer, i) => (
          <div
            key={layer.label}
            className="ps-layer"
            style={place(i + 1, layer.box)}
            data-on={activeExp === layer.exp ? 'true' : undefined}
            data-exp={layer.exp}
            onPointerEnter={onPickExp ? () => onPickExp(layer.exp) : undefined}
            onPointerLeave={onPickExp ? () => onPickExp(null) : undefined}
          >
            <div className="ps-face">
              <Face layer={layer} />
            </div>
          </div>
        ))}
      </div>

      {/* 이름표는 기울어진 층 위에 얹으면 서로 겹쳐서, 비어 있는 오른쪽 아래에 모아 둡니다. */}
      <ul className="ps-legend" aria-hidden>
        {spec.layers.map((layer) => (
          <li
            key={layer.label}
            data-on={activeExp === layer.exp ? 'true' : undefined}
            onPointerEnter={onPickExp ? () => onPickExp(layer.exp) : undefined}
            onPointerLeave={onPickExp ? () => onPickExp(null) : undefined}
          >
            {layer.label}
          </li>
        ))}
      </ul>
    </Screen>
  );
}
