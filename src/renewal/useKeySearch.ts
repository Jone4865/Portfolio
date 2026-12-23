import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from 'react';

import type { BlocksSceneHandle } from './stage/blocksScene';
import { compose, dropLast, findProjects, jamoAt } from './stage/keySearch';

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/** 누른 키의 가로 자리(0~1) — 제목의 물결이 같은 자리에서 시작합니다. */
function columnOf(code: string) {
  const ch = code.startsWith('Key') ? code[3].toLowerCase() : '';
  const row = ROWS.find((r) => ch && r.includes(ch));
  return row ? (row.indexOf(ch) + 0.5) / 10 : 0.9;
}

/** 글이 비어 있을 때 이 키들은 페이지를 넘기는 데 씁니다. */
const SCROLL_KEYS = [' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'];
const HANGUL = /^[ㄱ-ㅣ가-힣]/;

const finePointer = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const isTextField = (el: Element | null) =>
  !!el && (el.matches('input, textarea, select') || (el as HTMLElement).isContentEditable);

export type Beat = { n: number; at: number };

type Options = {
  /** 서랍이 열려 있으면 false */
  active: boolean;
  inputRef: RefObject<HTMLInputElement>;
  stageRef: RefObject<HTMLElement>;
  onOpen: (index: number) => void;
};

/**
 * 첫 화면의 키보드 찾기. 글자의 원본은 화면의 진짜 입력 칸 하나이고,
 * 실제 키보드 · 3D 키캡 · 휴대폰 자판이 모두 그 칸을 고칩니다.
 */
export function useKeySearch({ active, inputRef, stageRef, onOpen }: Options) {
  const [query, setText] = useState('');
  const [demo, setDemo] = useState('');
  const [beat, setBeat] = useState<Beat>({ n: 0, at: 0 });
  const sceneRef = useRef<BlocksSceneHandle | null>(null);

  /** 입력기가 꺼진 채 영문으로 들어온 첫 글자 — 뒤에 한글이 이어지면 그 자리의 낱자로 읽습니다. */
  const [looseHead, setLooseHead] = useState(false);

  const found = useMemo(() => findProjects(query), [query]);
  // 입력 칸 밖에서 치기 시작하면 첫 낱자가 조합에서 빠져 따로 적힐 수 있어, 보여 줄 때 모읍니다.
  const tidy = useMemo(() => {
    const head = looseHead && HANGUL.test(query.slice(1)) ? jamoAt(query[0]) : query.slice(0, 1);
    return compose(head + query.slice(1));
  }, [looseHead, query]);
  const shownText = tidy || demo;
  const shownFound = useMemo(() => findProjects(shownText), [shownText]);

  const setQuery = useCallback((next: string) => {
    sceneRef.current?.stopDemo();
    setText(next.slice(0, 40));
  }, []);
  const wave = useCallback((at: number) => setBeat((b) => ({ n: b.n + 1, at })), []);
  const openFirst = useCallback(() => {
    if (found?.length) onOpen(found[0]);
  }, [found, onOpen]);

  /** 3D 키캡에서 온 입력 */
  const onKey = useCallback(
    (ch: string, code: string) => {
      wave(columnOf(code));
      if (ch === '\n') openFirst();
      else if (ch === 'esc') setText('');
      else if (ch === '\b') setText(dropLast);
      else
        setText((t) =>
          compose(t + ch)
            .trimStart()
            .slice(0, 40),
        );
    },
    [openFirst, wave],
  );

  const latest = useRef({ active, query, openFirst, setQuery, wave });
  latest.current = { active, query, openFirst, setQuery, wave };

  useEffect(() => {
    if (!query) setLooseHead(false);
  }, [query]);

  /*
   * 마우스 · 키보드 기기에서는 첫 화면이 보이는 동안 입력 칸에 초점을 둡니다.
   * 칸 밖에서 치기 시작하면 한글 입력기가 첫 글자를 조합하지 못하기 때문입니다.
   * 다른 곳에 초점이 있으면 건드리지 않고, 첫 화면을 지나가면 초점을 풉니다.
   */
  useEffect(() => {
    const stage = stageRef.current;
    const input = inputRef.current;
    if (!stage || !input || !finePointer() || typeof IntersectionObserver !== 'function') {
      return undefined;
    }
    const idle = () => !document.activeElement || document.activeElement === document.body;
    const take = () => {
      if (latest.current.active && idle()) input.focus({ preventScroll: true });
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.6) take();
        else if (document.activeElement === input) input.blur();
      },
      { threshold: 0.6 },
    );
    io.observe(stage);
    // 3D 키나 빈 곳을 마우스로 누른 뒤에도 이어서 칠 수 있게 합니다. 글을 긁는 중이면 두어 둡니다.
    const up = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && window.getSelection()?.isCollapsed !== false) take();
    };
    stage.addEventListener('pointerup', up);
    return () => {
      io.disconnect();
      stage.removeEventListener('pointerup', up);
    };
  }, [inputRef, stageRef]);

  /* 실제 키보드 — 첫 화면이 보이고 다른 칸을 쓰는 중이 아닐 때만 받습니다. */
  useEffect(() => {
    const canType = () => {
      const stage = stageRef.current;
      if (!latest.current.active || !stage) return false;
      if (document.querySelector('[aria-modal="true"], dialog[open]')) return false;
      const r = stage.getBoundingClientRect();
      return r.bottom > window.innerHeight * 0.35 && r.top < window.innerHeight * 0.65;
    };
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !canType()) return;
      const input = inputRef.current;
      const at = document.activeElement;
      const mine = at === input;
      if (!mine && isTextField(at)) return;
      const letter = /^(Key[A-Z]|Digit\d)$/.test(e.code);
      if (mine || letter || at === document.body) sceneRef.current?.pressKey(e.code, true);
      if (letter && !e.repeat) latest.current.wave(columnOf(e.code));
      // 3D 키를 누르고 나면 초점이 body 에 있습니다. 그때도 Enter · Esc · 지우기가 이어지게 합니다.
      const loose = at === document.body && latest.current.query !== '';
      if (loose && e.key === 'Enter') {
        e.preventDefault();
        latest.current.openFirst();
        return;
      }
      if (loose && e.key === 'Escape') {
        latest.current.setQuery('');
        return;
      }
      // 여기서 초점을 옮기면 지금 누른 글자부터 입력 칸에 적힙니다.
      if (!mine && input && (letter || (loose && e.key === 'Backspace'))) {
        if (latest.current.query === '' && /^[a-z]$/i.test(e.key)) setLooseHead(true);
        input.focus({ preventScroll: true });
        input.setSelectionRange(input.value.length, input.value.length);
      }
    };
    const up = (e: KeyboardEvent) => {
      sceneRef.current?.pressKey(e.code, false);
      // 맥은 ⌘ 를 누르는 동안 뗀 키를 알려 주지 않습니다.
      if (e.key === 'Meta') sceneRef.current?.releaseKeys();
    };
    const blur = () => sceneRef.current?.releaseKeys();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [inputRef, stageRef]);

  const onInputKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLInputElement>) => {
      // 한글을 조합하는 중의 Enter 는 글자를 확정하면서 바로 엽니다. 조합 중인 글자도 이미 칸에 들어 있습니다.
      if (e.nativeEvent.isComposing) {
        if (e.key === 'Enter') {
          e.preventDefault();
          openFirst();
        }
        return;
      }
      // 빈 칸에서는 스페이스 · 화살표가 평소처럼 페이지를 넘기게 초점을 내려놓습니다.
      if (!query && SCROLL_KEYS.includes(e.key)) {
        e.currentTarget.blur();
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        openFirst();
      } else if (e.key === 'Escape' && query) {
        e.preventDefault();
        setQuery('');
      }
    },
    [openFirst, query, setQuery],
  );

  return { query, setQuery, found, shownText, shownFound, beat, sceneRef, onKey, setDemo, onInputKeyDown }; // prettier-ignore
}
