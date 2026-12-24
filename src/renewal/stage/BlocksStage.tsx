import { useEffect, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';

import { useIdleReady } from 'hooks';

import { workItems } from '../content';

import { blockLayout } from './blocksLayout';
import type { BlockCard, KeySpec } from './blocksLayout';
import type { BlocksSceneHandle } from './blocksScene';
import { Fallback, StageBox } from '../homePage.styles';

const PORTRAIT = '(max-width: 599px)';
const REDUCED = '(prefers-reduced-motion: reduce)';

const CARDS: BlockCard[] = workItems.map((w) => ({ title: w.project.title, date: w.project.date }));

const media = (query: string) =>
  typeof window.matchMedia === 'function' && window.matchMedia(query).matches;

function useMedia(query: string) {
  const [on, setOn] = useState(() => media(query));
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return undefined;
    const apply = () => setOn(mq.matches);
    apply();
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, [query]);
  return on;
}

/** three 를 내려받기 전에 먼저 확인합니다. */
function webglSupported() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/** 블록 윗면 글자가 대체 글꼴로 구워지지 않게, 쓰는 글자를 넘겨 글꼴을 잠깐(최대 1.5초) 기다립니다. */
function waitForFonts(portrait: boolean) {
  if (!document.fonts?.load) return Promise.resolve();
  const { blocks, keys } = blockLayout(CARDS, portrait);
  const text = [...blocks, ...keys].map((b) => `${b.label ?? ''}${b.sub ?? ''}`).join('');
  const loads = Promise.all(
    [500, 600, 700].map((w) => document.fonts.load(`${w} 40px "Wanted Sans Variable"`, text)),
  )
    .then(() => undefined)
    .catch(() => undefined);
  return Promise.race([loads, new Promise<void>((r) => setTimeout(r, 1500))]);
}

type BlocksStageProps = {
  /** 서랍이 열려 있으면 false — 포인터를 받지 않습니다. */
  active: boolean;
  focus: number | null;
  /** 검색 칸에 보일 글자와 찾은 프로젝트(null 이면 찾지 않는 중) */
  text: string;
  found: number[] | null;
  /** 실제 키보드의 눌림을 전하는 통로 */
  sceneRef: MutableRefObject<BlocksSceneHandle | null>;
  onKey: (ch: string, code: string) => void;
  onDemo: (text: string) => void;
  onHover: (card: number | null) => void;
  onPick: (card: number) => void;
  /** 3D 대신 정적 판을 보여 줄 때 알립니다(안내 문구를 바꾸려고). */
  onStatic?: (isStatic: boolean) => void;
};

/**
 * 첫 화면의 3D 블록 무대. 글이 먼저 그려진 뒤(idle) three 를 받습니다.
 * 움직임 줄이기 설정이거나 WebGL 이 없으면 같은 배치를 CSS 로 그린 정적 판을 보여 줍니다.
 */
export default function BlocksStage(props: BlocksStageProps) {
  const portrait = useMedia(PORTRAIT);
  const reduced = useMedia(REDUCED);
  const [failed, setFailed] = useState(false);
  const { onStatic } = props;
  const isStatic = reduced || failed;
  useEffect(() => onStatic?.(isStatic), [isStatic, onStatic]);

  if (isStatic) {
    return <BlocksFallback {...props} portrait={portrait} />;
  }
  // 세로 · 가로 배치가 바뀌면 장면을 새로 만듭니다.
  return (
    <LiveStage
      key={String(portrait)}
      {...props}
      portrait={portrait}
      onFail={() => setFailed(true)}
    />
  );
}

function LiveStage({
  active,
  focus,
  text,
  found,
  sceneRef,
  onKey,
  onDemo,
  onHover,
  onPick,
  portrait,
  onFail,
}: BlocksStageProps & { portrait: boolean; onFail: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const latest = useRef({ active, focus, text, found, onKey, onDemo, onHover, onPick, onFail });
  latest.current = { active, focus, text, found, onKey, onDemo, onHover, onPick, onFail };
  const [shown, setShown] = useState(false);
  const ready = useIdleReady(true, { delay: 120, timeout: 900 });

  useEffect(() => {
    if (!ready) return undefined;
    const host = hostRef.current;
    if (!host) return undefined;
    if (!webglSupported()) {
      latest.current.onFail();
      return undefined;
    }
    let cancelled = false;
    Promise.all([import('./blocksScene'), waitForFonts(portrait)])
      .then(([{ createBlocksScene }]) => {
        if (cancelled) return;
        const scene = createBlocksScene(host, {
          mobile: portrait,
          cards: CARDS,
          onHover: (i) => latest.current.onHover(i),
          onPick: (i) => latest.current.onPick(i),
          onKey: (ch, code) => latest.current.onKey(ch, code),
          onDemo: (t) => latest.current.onDemo(t),
          onReady: () => setShown(true),
        });
        scene.setActive(latest.current.active);
        scene.setFocus(latest.current.focus);
        if (latest.current.text) scene.setQuery(latest.current.text, latest.current.found);
        sceneRef.current = scene;
      })
      .catch(() => {
        if (!cancelled) latest.current.onFail();
      });
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [ready, portrait, sceneRef]);

  useEffect(() => sceneRef.current?.setActive(active), [active, sceneRef]);
  useEffect(() => sceneRef.current?.setFocus(focus), [focus, sceneRef]);
  useEffect(() => sceneRef.current?.setQuery(text, found), [text, found, sceneRef]);

  return <StageBox ref={hostRef} data-shown={shown ? 'true' : undefined} aria-hidden="true" />;
}

/** 같은 배치를 위에서 내려다본 정적 판. 프로젝트 단추는 옆의 목록에도 있어 화면 읽기에서는 감춥니다. */
function BlocksFallback({
  portrait,
  focus,
  text,
  found,
  onKey,
  onHover,
  onPick,
}: BlocksStageProps & { portrait: boolean }) {
  const plan = blockLayout(CARDS, portrait);
  const [hangul, setHangul] = useState(false);
  const box = (b: { x: number; z: number; w: number; d: number }) => ({
    left: `${((b.x - b.w / 2) / plan.w + 0.5) * 100}%`,
    top: `${((b.z - b.d / 2) / plan.d + 0.5) * 100}%`,
    width: `${(b.w / plan.w) * 100}%`,
    height: `${(b.d / plan.d) * 100}%`,
  });
  const press = (k: KeySpec) => {
    if (k.code === 'AltRight') setHangul((v) => !v);
    const letter = k.code.startsWith('Key') ? (hangul ? k.sub : k.label.toLowerCase()) : undefined;
    const ch = letter ?? { Backspace: '\b', Enter: '\n', Escape: 'esc', Space: ' ' }[k.code];
    if (ch) onKey(ch, k.code);
  };
  return (
    <StageBox data-shown="true" data-static="true" aria-hidden="true">
      <Fallback style={{ aspectRatio: `${plan.w} / ${plan.d}` }}>
        {plan.plates.map((p) => (
          <div key={`plate-${p.z}`} data-plate style={box(p)} />
        ))}
        {plan.blocks.map((b, i) => (
          <div
            key={`${b.label ?? 'b'}-${i}`}
            data-tone-block={b.tone}
            data-card={b.card === undefined ? undefined : 'true'}
            data-center={b.center ? 'true' : undefined}
            data-on={
              b.card !== undefined && (b.card === focus || found?.includes(b.card))
                ? 'true'
                : undefined
            }
            data-dim={b.card !== undefined && found && !found.includes(b.card) ? 'true' : undefined}
            style={box(b)}
            onClick={b.card === undefined ? undefined : () => onPick(b.card as number)}
            onPointerEnter={b.card === undefined ? undefined : () => onHover(b.card as number)}
            onPointerLeave={b.card === undefined ? undefined : () => onHover(null)}
          >
            {b.label && <b>{b.search ? text || b.label : b.label}</b>}
            {b.sub && <span>{b.sub}</span>}
          </div>
        ))}
        {plan.keys.map((k) => (
          <div
            key={k.code}
            data-key={k.tone}
            data-on={k.code === 'AltRight' && hangul ? 'true' : undefined}
            style={box(k)}
            onClick={() => press(k)}
          >
            {k.label}
            {k.sub && <span>{k.sub}</span>}
          </div>
        ))}
      </Fallback>
    </StageBox>
  );
}
