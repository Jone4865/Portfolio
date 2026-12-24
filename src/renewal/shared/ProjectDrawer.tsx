import { useCallback, useEffect, useRef, useState } from 'react';

import { screenNote, workItems } from '../content';
import Icon from './Icon';
import ProjectDetail from './ProjectDetail';
import ProjectScreen from './ProjectScreen';

import { Drawer } from '../homePage.styles';

type ProjectDrawerProps = {
  /** 보여 줄 프로젝트 — null 이면 닫혀 있습니다. */
  index: number | null;
  onChange: (index: number | null) => void;
};

const CLOSE_MS = 200;
const FOLD_MS = 460;
const FOCUSABLE =
  'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';

/** 서랍 안에서 Tab 으로 닿는 요소(숨겨지거나 막힌 것은 뺍니다). */
function tabStops(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (node) =>
      !(node as HTMLButtonElement).disabled &&
      node.tabIndex >= 0 &&
      !node.closest('[inert]') &&
      node.getClientRects().length > 0 &&
      getComputedStyle(node).visibility !== 'hidden',
  );
}

/** 서랍에서 문서 맨 위까지 올라가며 서랍 길이 아닌 형제를 모두 inert 로 만듭니다. 되돌릴 목록을 돌려줍니다. */
function blockOutside(dialog: HTMLElement): HTMLElement[] {
  const blocked: HTMLElement[] = [];
  let node: HTMLElement | null = dialog;
  while (node?.parentElement) {
    const parent: HTMLElement = node.parentElement;
    for (const sibling of Array.from(parent.children)) {
      if (sibling === node || !(sibling instanceof HTMLElement)) continue;
      if (sibling.hasAttribute('inert') || ['SCRIPT', 'STYLE'].includes(sibling.tagName)) continue;
      sibling.setAttribute('inert', '');
      blocked.push(sibling);
    }
    node = parent === document.body ? null : parent;
  }
  return blocked;
}

const reduced = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * 블록이나 이름을 누르면 옆에서 나오는 프로젝트 서랍. 포커스 가두기 · Esc · 되돌리기는 <dialog> 가 맡습니다.
 * 화면은 층으로 벌어진 채 들어왔다가 납작하게 맞춰지고(그때부터 만질 수 있습니다), 이전 · 다음(← →)은 넘기는 쪽에서 밀려 들어옵니다.
 */
export default function ProjectDrawer({ index, onChange }: ProjectDrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [exp, setExp] = useState<number | null>(null);
  const [unfolded, setUnfolded] = useState(false);
  /** 넘긴 방향 — 처음 열 때는 0 */
  const [dir, setDir] = useState(0);
  /** 닫히는 동안에도 내용을 그려 두려고 마지막 프로젝트를 기억합니다. */
  const [kept, setKept] = useState<number | null>(index);
  const open = index !== null;
  const count = workItems.length;
  const shown = index ?? kept;

  useEffect(() => {
    if (index !== null) setKept(index);
  }, [index]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!open) {
      if (!el.open) return undefined;
      if (reduced()) {
        el.close();
        return undefined;
      }
      // 나가는 움직임이 끝난 뒤에 닫습니다.
      el.setAttribute('data-closing', '');
      const timer = window.setTimeout(() => {
        el.removeAttribute('data-closing');
        if (el.open) el.close();
      }, CLOSE_MS);
      return () => {
        window.clearTimeout(timer);
        el.removeAttribute('data-closing');
      };
    }
    if (!el.open) {
      // 닫을 때 초점을 돌려줄 곳 — 서랍을 연 단추입니다.
      const from = document.activeElement;
      opener.current = from instanceof HTMLElement && from !== document.body ? from : null;
      el.showModal();
      // 닫기 단추 대신 제목에 초점을 둡니다(마우스로 열어도 단추에 테두리가 생기지 않게).
      titleRef.current?.focus({ preventScroll: true });
    }
    // 서랍 밖은 눌러지지도 읽히지도 않게 합니다.
    const blocked = blockOutside(el);
    const { style } = document.documentElement;
    const before = style.overflow;
    style.overflow = 'hidden';
    return () => {
      blocked.forEach((node) => node.removeAttribute('inert'));
      style.overflow = before;
    };
  }, [open]);

  /** 서랍이 닫힌 뒤에 초점을 연 단추로 돌려줍니다. */
  const giveBack = useCallback(() => {
    const back = opener.current;
    opener.current = null;
    if (back?.isConnected) back.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    setExp(null);
    ref.current?.scrollTo?.(0, 0);
    if (index === null) return undefined;
    if (reduced()) {
      setUnfolded(false);
      return undefined;
    }
    setUnfolded(true);
    const timer = window.setTimeout(() => setUnfolded(false), FOLD_MS);
    return () => window.clearTimeout(timer);
  }, [index]);

  const close = useCallback(() => {
    setDir(0);
    onChange(null);
  }, [onChange]);

  const go = useCallback(
    (step: 1 | -1) => {
      if (index === null) return;
      setDir(step);
      onChange((index + step + count) % count);
    },
    [index, count, onChange],
  );

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      // Tab · Shift+Tab 은 서랍 안에서만 돕니다.
      if (e.key === 'Tab' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const el = ref.current;
        if (!el) return;
        const stops = tabStops(el);
        if (stops.length === 0) return;
        const first = stops[0];
        const last = stops[stops.length - 1];
        const now = document.activeElement;
        const inside = now instanceof HTMLElement && el.contains(now) && now !== el;
        const lost =
          !inside || (e.shiftKey ? now === first || now === titleRef.current : now === last);
        if (lost) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
        return;
      }
      // 명령 팔레트(⌘K)는 dialog 아래에 깔리므로 서랍을 먼저 닫습니다.
      if ((e.metaKey || e.ctrlKey) && e.code === 'KeyK') close();
      else if (e.metaKey || e.ctrlKey || e.altKey) return;
      // 화면 속 입력 칸에서는 화살표가 글자 사이를 옮깁니다.
      else if ((e.target as Element | null)?.matches?.('input, textarea')) return;
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, close, go]);

  const item = shown === null ? null : workItems[shown];
  const prev = shown === null ? null : workItems[(shown - 1 + count) % count];
  const next = shown === null ? null : workItems[(shown + 1) % count];

  return (
    <Drawer
      ref={ref}
      data-tone="paper"
      aria-labelledby="drawer-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={() => {
        if (index !== null) close();
        giveBack();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      {item && prev && next && shown !== null && (
        <div className="body">
          <div className="top">
            <h2 id="drawer-title" ref={titleRef} tabIndex={-1}>
              {item.project.title}
            </h2>
            <p className="count" aria-label={`${count}건 중 ${shown + 1}번째`}>
              {shown + 1} / {count}
            </p>
            <button type="button" aria-label="닫기" onClick={close}>
              <Icon name="close" />
            </button>
          </div>
          <div
            className="page"
            key={item.id}
            data-dir={dir === 0 ? undefined : dir > 0 ? 'next' : 'prev'}
          >
            <ProjectScreen item={item} open={unfolded || exp !== null} activeExp={exp} />
            <p className="note">{screenNote}</p>
            <ProjectDetail item={item} activeExp={exp} onPickExp={setExp} hideTitle />
          </div>
          <div className="step">
            <button type="button" aria-keyshortcuts="ArrowLeft" onClick={() => go(-1)}>
              <Icon name="prev" />
              <span>
                <small>이전</small>
                {prev.project.title}
              </span>
            </button>
            <button type="button" aria-keyshortcuts="ArrowRight" onClick={() => go(1)}>
              <span>
                <small>다음</small>
                {next.project.title}
              </span>
              <Icon name="next" />
            </button>
          </div>
        </div>
      )}
    </Drawer>
  );
}
