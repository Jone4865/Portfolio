import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from 'react';

import type { BlocksSceneHandle } from './stage/blocksScene';
import { findProjects } from './stage/keySearch';

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/** 누른 키의 가로 자리(0~1) — 제목의 물결이 같은 자리에서 시작합니다. */
function columnOf(code: string) {
  const ch = code.startsWith('Key') ? code[3].toLowerCase() : '';
  const row = ROWS.find((r) => ch && r.includes(ch));
  return row ? (row.indexOf(ch) + 0.5) / 10 : 0.9;
}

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

  const found = useMemo(() => findProjects(query), [query]);
  const shownText = query || demo;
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
      else if (ch === '\b') setText((t) => Array.from(t).slice(0, -1).join(''));
      else setText((t) => (t + ch).trimStart().slice(0, 40));
    },
    [openFirst, wave],
  );

  const latest = useRef({ active, query, openFirst, setQuery, wave });
  latest.current = { active, query, openFirst, setQuery, wave };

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
      if (e.nativeEvent.isComposing) return;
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
