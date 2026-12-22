import styled, { createGlobalStyle } from 'styled-components';

/**
 * 리뉴얼 판의 색 · 글자 · 간격 값.
 * 예전 전역 스타일(styled/globalStyles)이 같이 실려 있어 선택자를 한 단계 높여 덮습니다.
 */
export const RenewalGlobal = createGlobalStyle`
  html:root {
    --stage: #0b0b0c;
    --stage-2: #161618;
    --stage-3: #232327;
    --stage-ink: #f4f4f5;
    --stage-soft: #a3a3ab;
    --paper: #ffffff;
    --paper-2: #f3f3f5;
    --paper-3: #e6e6ea;
    --pen: #0f1115;
    --pen-soft: #5a5d66;
    --accent: #ff5a2c;
    --accent-ink: #0b0b0c;

    --font: 'Wanted Sans Variable', 'Wanted Sans', -apple-system, 'Apple SD Gothic Neo',
      'Noto Sans KR', system-ui, sans-serif;
    --mono: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;

    --fs-small: 0.875rem;
    --fs-body: clamp(1rem, 0.95rem + 0.2vw, 1.125rem);
    --fs-lead: clamp(1.25rem, 1.05rem + 0.7vw, 1.625rem);
    --fs-head: clamp(2rem, 1.3rem + 3.2vw, 4rem);
    --fs-display: clamp(2.5rem, 1.1rem + 5.4vw, 5.5rem);

    --gutter: clamp(16px, 3vw, 32px);
    --section-gap: clamp(88px, 11vw, 176px);
    --radius: 4px;
    --ease: cubic-bezier(0.16, 1, 0.3, 1);

    color-scheme: dark;
    background-color: var(--stage);
    scroll-padding-top: 24px;
  }

  @media (prefers-reduced-motion: no-preference) {
    html:root {
      scroll-behavior: smooth;
    }
  }

  html:root body {
    overflow-x: visible;
    background-color: var(--stage);
    color: var(--stage-ink);
    font-family: var(--font);
    font-size: var(--fs-body);
    line-height: 1.55;
    transition: none;
  }

  /* 예전 디자인의 필름 그레인은 쓰지 않습니다. */
  html:root body::after {
    display: none;
  }

  html:root ::selection {
    background: var(--accent);
    color: var(--accent-ink);
  }

  html:root :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }

  /* 명령 팔레트의 입력 칸은 창 자체가 초점 표시라 테두리를 겹치지 않습니다. */
  html:root [role='dialog'] input:focus-visible {
    outline: none;
  }
`;

export const Root = styled.div`
  position: relative;
  min-height: 100vh;

  [data-tone='stage'] {
    --bg: var(--stage);
    --bg-step: var(--stage-2);
    --bg-step2: var(--stage-3);
    --fg: var(--stage-ink);
    --fg-soft: var(--stage-soft);
  }

  [data-tone='paper'] {
    --bg: var(--paper);
    --bg-step: var(--paper-2);
    --bg-step2: var(--paper-3);
    --fg: var(--pen);
    --fg-soft: var(--pen-soft);
  }

  [data-tone='paper2'] {
    --bg: var(--paper-2);
    --bg-step: var(--paper);
    --bg-step2: var(--paper-3);
    --fg: var(--pen);
    --fg-soft: var(--pen-soft);
  }

  [data-tone] {
    background: var(--bg);
    color: var(--fg);
  }

  h1,
  h2,
  h3,
  p,
  ul,
  ol,
  dl,
  dd,
  figure {
    margin: 0;
  }

  ul,
  ol {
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

  /* 스크롤로 들어올 때 한 번 올라오는 움직임 — 스크립트가 켜 준 뒤에만 숨깁니다. */
  @media (prefers-reduced-motion: no-preference) {
    &[data-reveal-on] [data-reveal] {
      opacity: 0;
      transform: translateY(22px);
      transition:
        opacity 0.7s var(--ease),
        transform 0.7s var(--ease);
      transition-delay: calc(var(--d, 0) * 75ms);
    }

    &[data-reveal-on] [data-reveal].is-in {
      opacity: 1;
      transform: none;
    }
  }
`;

export const Loading = styled.div`
  min-height: 100vh;
  background: var(--stage);
`;
