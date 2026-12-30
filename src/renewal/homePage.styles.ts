import styled, { keyframes } from 'styled-components';

export const HUD_HEIGHT = 64;

/** 스크롤해도 위에 남는 고정 정보 — 이름 · 섹션 · 메일 · 전화 · 찾기 */
export const HudBar = styled.div`
  position: sticky;
  top: 0;
  z-index: 50;

  .in {
    display: flex;
    align-items: center;
    gap: clamp(16px, 2.4vw, 32px);
    height: ${HUD_HEIGHT}px;
  }

  a,
  button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    font-size: 0.9375rem;
    font-weight: 500;
    white-space: nowrap;
    text-decoration: none;
  }

  .mark {
    gap: 10px;
    font-size: 1.0625rem;
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  .mark span {
    color: var(--fg-soft);
    font-size: 0.875rem;
    font-weight: 500;
  }

  nav {
    display: flex;
    gap: clamp(14px, 2vw, 28px);
    margin-left: auto;
  }

  nav a {
    color: var(--fg-soft);
    transition: color 0.18s ease;
  }

  nav a:hover {
    color: var(--fg);
  }

  .reach {
    display: flex;
    gap: clamp(12px, 1.6vw, 24px);
    font-variant-numeric: tabular-nums;
  }

  .reach a svg {
    color: var(--accent);
  }

  .reach a:hover span {
    text-decoration: underline;
    text-decoration-color: var(--accent);
    text-decoration-thickness: 1.5px;
    text-underline-offset: 5px;
  }

  button {
    min-height: 40px;
    padding: 0 12px;
    border: 0;
    border-radius: var(--radius);
    background: var(--bg-step);
    cursor: pointer;
    transition: background-color 0.18s ease;
  }

  button:hover {
    background: var(--bg-step2);
  }

  kbd {
    padding: 0;
    border: 0;
    background: none;
    color: var(--fg-soft);
    font-family: inherit;
    font-size: 0.8125rem;
  }

  @media (max-width: 1179px) {
    .reach a span,
    .mark span {
      display: none;
    }

    .reach a {
      justify-content: center;
      min-width: 44px;
    }
  }

  @media (max-width: 719px) {
    nav,
    kbd {
      display: none;
    }

    .reach {
      gap: 4px;
      margin-left: auto;
    }

    button {
      justify-content: center;
      min-width: 44px;
      min-height: 44px;
    }
  }
`;

export const Playground = styled.section`
  position: relative;
  height: calc(100svh - ${HUD_HEIGHT}px);
  min-height: 600px;
  max-height: 960px;
  overflow: hidden;

  /* 글은 3D 위에 얹히고, 누를 것만 포인터를 받습니다. */
  .hud {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 100%;
    padding-bottom: 20px;
    pointer-events: none;
  }

  .hud a,
  .hud button,
  .hud .find {
    pointer-events: auto;
  }

  .intro {
    display: grid;
    justify-items: start;
    gap: 24px;
    padding-top: clamp(40px, 11vh, 120px);
  }

  h1 {
    font-size: clamp(2.5rem, 1rem + 4.2vw, 5rem);
    font-weight: 500;
    line-height: 1.08;
    letter-spacing: -0.04em;
  }

  h1 > span {
    display: block;
    white-space: nowrap;
  }

  /* 첫 입력 뒤 글자마다 나눈 조각 */
  h1 i {
    display: inline-block;
    font-style: normal;
    white-space: pre;
  }

  .intro p {
    max-width: 21em;
    font-size: clamp(1.0625rem, 1rem + 0.35vw, 1.25rem);
    line-height: 1.55;
    letter-spacing: -0.01em;
  }

  .go {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .ways {
    display: none;
    flex-wrap: wrap;
    gap: 0 20px;
    margin-top: -12px;
  }

  .ways a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    font-size: 0.9375rem;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    text-decoration: underline;
    text-decoration-color: var(--fg-soft);
    text-decoration-thickness: 1.5px;
    text-underline-offset: 5px;
  }

  @media (max-width: 1179px) {
    .ways {
      display: flex;
    }
  }

  .dock {
    display: grid;
    justify-items: end;
    gap: 4px;
    text-align: right;
  }

  /* 안내 글이 바뀌어도 높이가 같도록, 보이지 않는 다른 글들을 같은 칸에 겹쳐 둡니다. */
  .preview {
    display: grid;
    color: var(--fg-soft);
    font-size: 0.9375rem;
  }

  .preview > span {
    grid-area: 1 / 1;
  }

  .preview .spare {
    visibility: hidden;
    pointer-events: none;
    user-select: none;
  }

  .preview b {
    margin-right: 6px;
    color: var(--fg);
    font-weight: 600;
  }

  .find {
    display: flex;
    align-items: center;
    gap: 10px;
    width: min(100%, 300px);
    margin-top: 6px;
    padding-left: 14px;
    border-radius: var(--radius);
    background: var(--bg-step);
    color: var(--fg-soft);
    cursor: text;
  }

  .find:focus-within {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .find input {
    flex: 1;
    min-width: 0;
    height: 46px;
    padding: 0 14px 0 0;
    border: 0;
    background: none;
    color: var(--fg);
    font: inherit;
    font-size: 1rem;
    font-weight: 500;
  }

  .find input:focus {
    outline: none;
  }

  .find input::placeholder {
    color: var(--fg-soft);
    opacity: 1;
  }

  .say {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .dock button[data-dim] {
    color: var(--fg-soft);
  }

  .dock ul {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0 clamp(14px, 1.8vw, 26px);
  }

  .dock button {
    min-height: 44px;
    padding: 0;
    border: 0;
    background: none;
    font-size: 0.9375rem;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
    text-decoration: underline;
    text-decoration-color: transparent;
    text-decoration-thickness: 3px;
    text-underline-offset: 8px;
    transition: text-decoration-color 0.18s ease;
  }

  .dock button:hover,
  .dock button[data-on] {
    text-decoration-color: var(--accent);
  }

  /* 좁은 화면 — 글, 장면, 이름 줄이 차례로 놓입니다. */
  @media (max-width: 999px) {
    display: grid;
    height: auto;
    min-height: 0;
    max-height: none;
    overflow: visible;

    .hud {
      display: contents;
    }

    .intro,
    .dock {
      padding-inline: var(--gutter);
    }

    .intro {
      order: 0;
      gap: 20px;
      padding-top: 32px;
    }

    /* 좁은 화면은 첫 화면에 프로젝트 이름이 보이도록 찾기 줄을 3D 장면보다 먼저 놓습니다. */
    .dock {
      order: 1;
      justify-items: start;
      gap: 8px;
      padding-block: 24px 16px;
      text-align: left;
    }

    .dock ul {
      justify-content: flex-start;
      gap: 0 22px;
    }
  }
`;

export const StageBox = styled.div`
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.5s ease;
  user-select: none;

  &[data-shown] {
    opacity: 1;
  }

  &[data-static] {
    display: grid;
    align-items: center;
    justify-items: end;
    padding-inline: var(--gutter);
    padding-bottom: 132px;
  }

  @media (max-width: 999px) {
    position: relative;
    order: 2;
    inset: auto;
    height: min(82vw, 640px);

    /* 떨어지는 블록이 캔버스 위쪽 끝에서 반듯하게 잘려 보이지 않게 합니다. */
    &:not([data-static]) {
      mask-image: linear-gradient(to bottom, transparent, #000 40px);
    }

    &[data-static] {
      justify-items: center;
      padding-block: 24px;
    }
  }

  @media (max-width: 599px) {
    height: 124vw;
  }

  @media (max-width: 999px) {
    &[data-static] {
      height: auto;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

/** 3D 를 쓰지 않을 때의 정적 판 — blocksLayout 과 같은 자리 */
export const Fallback = styled.div`
  position: relative;
  width: min(100%, 720px);
  container-type: inline-size;

  @media (min-width: 1000px) {
    width: min(56%, 820px);
  }

  > div {
    position: absolute;
    display: flex;
    flex-direction: column;
    justify-content: center;
    overflow: hidden;
    padding: 0 1.4%;
    border-radius: 4px;
    background: #3a3a42;
    color: #ececf0;
    font-size: clamp(9px, 1.9cqw, 15px);
    line-height: 1.25;
    white-space: nowrap;
  }

  > div b {
    font-weight: 600;
  }

  > div[data-tone-block='light'] {
    background: #c9c9d1;
    color: #0f1115;
  }

  > div[data-tone-block='accent'] {
    background: var(--accent);
    color: #0b0b0c;
  }

  > div[data-center] {
    align-items: center;
  }

  > div[data-card] {
    justify-content: space-between;
    padding: 1.6%;
    background: #f3f3f5;
    color: #0f1115;
    cursor: pointer;
  }

  > div[data-card] b {
    font-size: 1.25em;
    font-weight: 700;
    white-space: normal;
  }

  > div[data-plate] {
    border-radius: 8px;
    background: #1d1d22;
  }

  > div[data-key] {
    flex-direction: row;
    align-items: center;
    gap: 0.25em;
    padding: 0;
    background: #33333b;
    color: #ffffff;
    font-weight: 600;
    cursor: pointer;
  }

  > div[data-key] span {
    color: #b9b9c2;
    font-size: 0.8em;
  }

  > div[data-key='mod'] {
    background: #26262c;
    color: #b9b9c2;
  }

  > div[data-key='accent'],
  > div[data-key][data-on],
  > div[data-key]:active {
    background: var(--accent);
    color: #0b0b0c;
  }

  > div[data-card][data-dim] {
    background: #8a8a92;
  }

  > div[data-card][data-on],
  > div[data-card]:hover {
    background: var(--accent);
  }

  @media (max-width: 599px) {
    > div {
      font-size: 3cqw;
    }
  }
`;

const slide = keyframes`
  from { transform: translateX(56px); opacity: 0; }
  to { transform: none; opacity: 1; }
`;
const slideOut = keyframes`
  from { transform: none; opacity: 1; }
  to { transform: translateX(40px); opacity: 0; }
`;
const fade = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;
const fadeOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;
const rise = keyframes`
  from { transform: translateY(14px); opacity: 0; }
  to { transform: none; opacity: 1; }
`;
const fromRight = keyframes`
  from { transform: translateX(28px); opacity: 0; }
  to { transform: none; opacity: 1; }
`;
const fromLeft = keyframes`
  from { transform: translateX(-28px); opacity: 0; }
  to { transform: none; opacity: 1; }
`;

export const Drawer = styled.dialog`
  position: fixed;
  inset: 0 0 0 auto;
  width: min(100%, 680px);
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;

  &::backdrop {
    background: rgba(5, 5, 6, 0.62);
  }

  .body {
    display: grid;
    gap: 24px;
    padding: 0 clamp(16px, 4vw, 36px) 36px;
  }

  /* 길게 내려 읽어도 제목과 닫기 단추는 위에 남습니다. */
  .top {
    position: sticky;
    top: 0;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: 16px;
    margin-inline: calc(clamp(16px, 4vw, 36px) * -1);
    padding: 14px clamp(16px, 4vw, 36px) 10px;
    background: var(--bg);
  }

  h2 {
    flex: 1;
    min-width: 0;
    font-size: clamp(1.75rem, 1.4rem + 1.4vw, 2.5rem);
    font-weight: 600;
    line-height: 1.15;
    letter-spacing: -0.035em;
  }

  /* 열릴 때 초점을 받는 자리 — 전역 초점 테두리보다 앞서야 해서 한 단계 높입니다. */
  &&& h2:focus {
    outline: none;
  }

  .count {
    flex: none;
    color: var(--fg-soft);
    font-size: 0.9375rem;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  button {
    border: 0;
    border-radius: var(--radius);
    background: var(--bg-step);
    cursor: pointer;
    transition: background-color 0.18s ease;
  }

  button:hover {
    background: var(--bg-step2);
  }

  .top button {
    display: grid;
    place-items: center;
    flex: none;
    width: 44px;
    height: 44px;
  }

  .page {
    display: grid;
    gap: 24px;
    min-width: 0;
  }

  .page .note {
    margin-top: -12px;
    color: var(--fg-soft);
    font-size: var(--fs-small);
  }

  .step {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 8px;
  }

  .step button {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    min-height: 64px;
    padding: 10px 16px;
    font-size: 0.9375rem;
    font-weight: 600;
    line-height: 1.3;
    text-align: left;
  }

  .step button:last-child {
    justify-content: flex-end;
    text-align: right;
  }

  .step span {
    display: grid;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .step small {
    color: var(--fg-soft);
    font-size: 0.8125rem;
    font-weight: 500;
  }

  .step svg {
    flex: none;
    transition: transform 0.18s var(--ease);
  }

  .step button:first-child:hover svg {
    transform: translateX(-3px);
  }

  .step button:last-child:hover svg {
    transform: translateX(3px);
  }

  @media (prefers-reduced-motion: no-preference) {
    &[open] {
      animation: ${slide} 0.42s var(--ease);
    }

    &[open]::backdrop {
      animation: ${fade} 0.25s ease;
    }

    &[data-closing] {
      animation: ${slideOut} 0.2s ease-in forwards;
    }

    &[data-closing]::backdrop {
      animation: ${fadeOut} 0.2s ease forwards;
    }

    /* 처음 열릴 때는 그림과 글이 차례로 올라오고, 넘길 때는 넘기는 쪽에서 들어옵니다. */
    .page > * {
      animation: ${rise} 0.5s var(--ease) both;
      animation-delay: 0.1s;
    }

    .page > * + * {
      animation-delay: 0.17s;
    }

    .page[data-dir='next'] > * {
      animation: ${fromRight} 0.32s var(--ease) both;
    }

    .page[data-dir='prev'] > * {
      animation: ${fromLeft} 0.32s var(--ease) both;
    }

    .page[data-dir] > * + * {
      animation-delay: 0.05s;
    }
  }
`;
