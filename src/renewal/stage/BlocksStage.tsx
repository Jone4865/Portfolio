import { useEffect, useRef, useState } from 'react';

import { useIdleReady } from 'hooks';

import { workItems } from '../content';

import { blockLayout } from './blocksLayout';
import type { BlockCard } from './blocksLayout';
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
  const text = blockLayout(CARDS, portrait)
    .blocks.map((b) => `${b.label ?? ''}${b.sub ?? ''}`)
    .join('');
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
  const { focus, onHover, onPick, onStatic } = props;
  const isStatic = reduced || failed;
  useEffect(() => onStatic?.(isStatic), [isStatic, onStatic]);

  if (isStatic) {
    return <BlocksFallback portrait={portrait} focus={focus} onHover={onHover} onPick={onPick} />;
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
  onHover,
  onPick,
  portrait,
  onFail,
}: BlocksStageProps & { portrait: boolean; onFail: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<BlocksSceneHandle | null>(null);
  const latest = useRef({ active, focus, onHover, onPick, onFail });
  latest.current = { active, focus, onHover, onPick, onFail };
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
          onReady: () => setShown(true),
        });
        scene.setActive(latest.current.active);
        scene.setFocus(latest.current.focus);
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
  }, [ready, portrait]);

  useEffect(() => sceneRef.current?.setActive(active), [active]);
  useEffect(() => sceneRef.current?.setFocus(focus), [focus]);

  return <StageBox ref={hostRef} data-shown={shown ? 'true' : undefined} aria-hidden="true" />;
}

/** 같은 배치를 위에서 내려다본 정적 판. 프로젝트 단추는 옆의 목록에도 있어 화면 읽기에서는 감춥니다. */
function BlocksFallback({
  portrait,
  focus,
  onHover,
  onPick,
}: Omit<BlocksStageProps, 'active'> & { portrait: boolean }) {
  const plan = blockLayout(CARDS, portrait);
  return (
    <StageBox data-shown="true" data-static="true" aria-hidden="true">
      <Fallback style={{ aspectRatio: `${plan.w} / ${plan.d}` }}>
        {plan.blocks.map((b, i) => (
          <div
            key={`${b.label ?? 'b'}-${i}`}
            data-tone-block={b.tone}
            data-card={b.card === undefined ? undefined : 'true'}
            data-center={b.center ? 'true' : undefined}
            data-on={b.card !== undefined && b.card === focus ? 'true' : undefined}
            style={{
              left: `${((b.x - b.w / 2) / plan.w + 0.5) * 100}%`,
              top: `${((b.z - b.d / 2) / plan.d + 0.5) * 100}%`,
              width: `${(b.w / plan.w) * 100}%`,
              height: `${(b.d / plan.d) * 100}%`,
            }}
            onClick={b.card === undefined ? undefined : () => onPick(b.card as number)}
            onPointerEnter={b.card === undefined ? undefined : () => onHover(b.card as number)}
            onPointerLeave={b.card === undefined ? undefined : () => onHover(null)}
          >
            {b.label && <b>{b.label}</b>}
            {b.sub && <span>{b.sub}</span>}
          </div>
        ))}
      </Fallback>
    </StageBox>
  );
}
