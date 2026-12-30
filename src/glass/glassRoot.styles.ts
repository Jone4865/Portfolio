import styled, { createGlobalStyle, css } from 'styled-components';

/** 살짝 넘어갔다 돌아오는 움직임 — 단추와 타일이 같이 씁니다. */
export const BOUNCE = 'cubic-bezier(0.34, 1.7, 0.5, 1)';

/** 유리 창 버전의 전역 값. 흰색 · 먹색에 강조 하나, 색은 풍경 그림에만 둡니다. */
export const GlassGlobal = createGlobalStyle`
  :root {
    --ground: #eceff0;
    --panel: #f7f9f9;
    --ink: #14171a;
    --ink-soft: #545b62;
    --line: rgba(20, 23, 26, 0.13);
    --accent: #ff5a2c;
    --gutter: clamp(12px, 2vw, 24px);
    --pad: clamp(20px, 3.6vw, 52px);
    --ease: cubic-bezier(0.16, 1, 0.3, 1);
    color-scheme: light;
    background: var(--ground);
    scroll-padding-top: 84px;
  }

  @media (prefers-reduced-motion: no-preference) {
    :root {
      scroll-behavior: smooth;
    }
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    background: var(--ground);
    color: var(--ink);
    font-family: 'Wanted Sans Variable', 'Wanted Sans', -apple-system, 'Apple SD Gothic Neo',
      'Noto Sans KR', system-ui, sans-serif;
    font-size: 1rem;
    line-height: 1.6;
    word-break: keep-all;
    overflow-wrap: anywhere;
    -webkit-font-smoothing: antialiased;
    -webkit-text-size-adjust: 100%;
    -webkit-tap-highlight-color: transparent;
  }

  h1, h2, h3, h4, p, ul, ol, dl, dd, figure {
    margin: 0;
  }

  ul, ol {
    padding: 0;
    list-style: none;
  }

  a {
    color: inherit;
  }

  button {
    font: inherit;
    color: inherit;
  }

  ::selection {
    background: var(--accent);
    color: var(--ink);
  }

  :focus-visible {
    outline: 2.5px solid var(--accent);
    outline-offset: 3px;
  }
`;

/** 눌리는 단추 — 놓으면 살짝 튀어 올라옵니다. */
export const pressable = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 18px;
  border: 0;
  border-radius: 14px;
  background: linear-gradient(#ffffff, #eef1f2);
  color: var(--ink);
  font-size: 0.9375rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  text-decoration: none;
  cursor: pointer;
  user-select: none;
  touch-action: manipulation;
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 0 0 1px rgba(20, 23, 26, 0.07),
    0 1px 2px rgba(20, 23, 26, 0.12),
    0 6px 12px -4px rgba(20, 23, 26, 0.2);
  transition:
    transform 0.32s ${BOUNCE},
    box-shadow 0.2s ease;

  @media (hover: hover) {
    &:hover {
      transform: translateY(-1px);
    }
  }

  &:active,
  &[aria-selected='true'],
  &[aria-pressed='true'] {
    transform: translateY(2px);
    background: linear-gradient(#e2e6e8, #edf0f1);
    box-shadow:
      inset 0 2px 5px rgba(20, 23, 26, 0.2),
      inset 0 0 0 1px rgba(20, 23, 26, 0.06),
      0 1px 0 #ffffff;
    transition-duration: 0.06s;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const Key = styled.button`
  ${pressable}
`;

export const KeyLink = styled.a`
  ${pressable}
`;

/** 풍경 위에 얹는 유리 */
export const glass = css`
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.62));
  -webkit-backdrop-filter: blur(16px) saturate(1.5);
  backdrop-filter: blur(16px) saturate(1.5);
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.6),
    inset 0 1.5px 0 rgba(255, 255, 255, 0.95),
    0 14px 30px -14px rgba(12, 30, 32, 0.45);
`;

export const Skip = styled.a`
  position: fixed;
  top: 10px;
  left: 10px;
  z-index: 100;
  padding: 10px 16px;
  border-radius: 12px;
  background: var(--ink);
  color: #ffffff;
  font-weight: 600;
  text-decoration: none;
  transform: translateY(-200%);

  &:focus {
    transform: none;
  }
`;

export const HEADER = 68;

export const Header = styled.header`
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: clamp(12px, 2vw, 28px);
  height: ${HEADER}px;
  padding-inline: calc(var(--gutter) + 8px) var(--gutter);
  background: rgba(236, 239, 240, 0.86);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);

  a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    font-size: 0.9375rem;
    font-weight: 500;
    text-decoration: none;
    white-space: nowrap;
  }

  .mark {
    gap: 10px;
    font-size: 1.0625rem;
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  .mark span {
    color: var(--ink-soft);
    font-size: 0.875rem;
    font-weight: 500;
  }

  nav {
    display: flex;
    gap: clamp(14px, 2vw, 26px);
    margin-left: auto;
  }

  nav a {
    color: var(--ink-soft);
    transition: color 0.18s ease;
  }

  nav a:hover {
    color: var(--ink);
  }

  .reach {
    display: flex;
    gap: 4px;
  }

  .reach a {
    justify-content: center;
    width: 44px;
  }

  .version {
    ${pressable}
    min-height: 42px;
    border-radius: 21px;
    background: linear-gradient(rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.6));
  }

  @media (max-width: 819px) {
    nav,
    .mark span {
      display: none;
    }

    .reach {
      margin-left: auto;
    }
  }
`;

export const Section = styled.section`
  width: 100%;
  --lead-in: clamp(72px, 9vw, 132px);
  max-width: 1480px;
  margin-inline: auto;
  padding: var(--lead-in) var(--gutter) 0;
  /* 메뉴로 오면 위 여백을 건너뛰고 제목부터 보입니다. */
  scroll-margin-top: calc(var(--lead-in) * -1);

  > h2,
  .top h2 {
    font-size: clamp(2rem, 1.4rem + 2.6vw, 3.5rem);
    font-weight: 500;
    line-height: 1.1;
    letter-spacing: -0.035em;
  }

  > h2 {
    margin: 0 8px 24px;
  }
`;

export const Foot = styled.footer`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 24px;
  max-width: 1480px;
  margin: clamp(48px, 7vw, 96px) auto 0;
  padding: 16px calc(var(--gutter) + 8px) 32px;
  color: var(--ink-soft);
  font-size: 0.875rem;

  a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }

  span:last-child {
    margin-left: auto;
    font-variant-numeric: tabular-nums;
  }
`;
