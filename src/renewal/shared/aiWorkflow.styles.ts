import styled, { keyframes } from 'styled-components';

const pulse = keyframes`
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
`;

/** 쓰는 방식 세 가지 — 화면 조각이 왼쪽 위에서 오른쪽 아래로 비스듬히 내려갑니다. */
export const AiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  grid-template-areas:
    'f1 f1 f1 f1 . hd hd hd hd hd hd hd'
    'f1 f1 f1 f1 . t1 t1 t1 t1 t1 . .'
    '. . . . f2 f2 f2 f2 t2 t2 t2 t2'
    't3 t3 t3 t3 . . f3 f3 f3 f3 f3 f3';

  /* 작업 패널을 같이 싣는 판에서는 제목 아래 한 줄을 통째로 씁니다. */
  &[data-panel] {
    grid-template-areas:
      'hd hd hd hd hd hd hd hd . . . .'
      'wd wd wd wd wd wd wd wd wd wd wd wd'
      'f1 f1 f1 f1 . t1 t1 t1 t1 t1 . .'
      '. . . . f2 f2 f2 f2 t2 t2 t2 t2'
      't3 t3 t3 t3 . . f3 f3 f3 f3 f3 f3';
  }
  column-gap: clamp(16px, 2vw, 28px);
  row-gap: clamp(40px, 6vw, 96px);
  align-items: start;

  .hd {
    grid-area: hd;
    display: grid;
    gap: 24px;
  }

  .wide {
    grid-area: wd;
    min-width: 0;
  }

  .wide .note {
    padding-top: 16px;
    color: var(--fg-soft);
    font-size: var(--fs-small);
  }

  .f1 {
    grid-area: f1;
  }
  .f2 {
    grid-area: f2;
  }
  .f3 {
    grid-area: f3;
  }
  .t1 {
    grid-area: t1;
    align-self: end;
  }
  .t2 {
    grid-area: t2;
  }
  .t3 {
    grid-area: t3;
    align-self: end;
  }

  > p {
    max-width: 34em;
    font-size: var(--fs-body);
    line-height: 1.6;
  }

  > p b {
    font-weight: 700;
  }

  figure {
    --ui-bg: #ffffff;
    --ui-line: #e3e3e8;
    --ui-fill: #efeff2;
    --ui-ink: #15171c;
    --ui-soft: #636771;

    overflow: hidden;
    border: 1px solid var(--ui-line);
    border-radius: 8px;
    background: var(--ui-bg);
    color: var(--ui-ink);
    font-size: 13px;
    line-height: 1.4;
  }

  figcaption {
    padding: 12px 14px;
    border-bottom: 1px solid var(--ui-line);
    font-weight: 600;
  }

  figcaption small {
    margin-left: 4px;
    color: var(--ui-soft);
    font-size: 12px;
    font-weight: 500;
  }

  code {
    font-family: var(--mono);
    font-size: 12px;
  }

  /* 조각 1 — 참조 추적 */
  .f1 ol {
    display: grid;
    gap: 6px;
    padding: 14px;
  }

  .f1 li {
    padding-left: calc(var(--depth) * 14px);
  }

  .f1 button {
    display: grid;
    gap: 2px;
    width: 100%;
    padding: 9px 10px;
    border: 1px solid var(--ui-line);
    border-radius: 6px;
    background: var(--ui-bg);
    text-align: left;
    cursor: pointer;
    transition:
      border-color 0.18s ease,
      background-color 0.18s ease;
  }

  .f1 button span {
    color: var(--ui-soft);
    font-size: 11.5px;
  }

  .f1 button code {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .f1 button[data-on] {
    border-color: var(--ui-ink);
  }

  .f1 button[aria-pressed='true'] {
    border-color: var(--accent);
    background: #fff3ee;
  }

  .pass {
    min-height: 4.6em;
    padding: 12px 14px;
    border-top: 1px solid var(--ui-line);
    background: #f7f7f8;
  }

  /* 조각 2 — 나눠 맡긴 작업 */
  .f2 {
    display: grid;
  }

  .lane {
    display: grid;
    gap: 6px;
    padding: 14px;
    border-bottom: 1px solid var(--ui-line);
  }

  .lane:last-child {
    border-bottom: 0;
  }

  .lane b {
    font-weight: 600;
  }

  .lane p {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    color: var(--ui-soft);
  }

  .lane span {
    flex: none;
    padding: 1px 7px;
    border-radius: 4px;
    background: var(--ui-fill);
    color: var(--ui-soft);
    font-size: 11.5px;
    font-weight: 600;
  }

  .lane span[data-state='완료'] {
    background: var(--ui-ink);
    color: #fff;
  }

  .lane span[data-state='진행 중'] {
    background: var(--accent);
    color: #0b0b0c;
  }

  /* 조각 3 — 규칙 파일 */
  .rules {
    display: grid;
    gap: 10px;
    padding: 16px 14px;
    font-size: 0.875rem;
    line-height: 1.45;
  }

  .rules li {
    display: grid;
    grid-template-columns: 18px minmax(0, 1fr);
    align-items: start;
    gap: 10px;
  }

  .rules svg {
    width: 18px;
    height: 18px;
    padding: 3px;
    border-radius: 3px;
    background: var(--accent);
    color: var(--accent-ink);
  }

  .hook {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
    padding: 10px 14px;
    border-top: 1px solid var(--ui-line);
    background: #f7f7f8;
    color: var(--ui-soft);
    font-size: 12px;
  }

  .hook span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .hook span:last-child {
    margin-left: auto;
    color: var(--ui-ink);
    font-weight: 600;
  }

  @media (prefers-reduced-motion: no-preference) {
    .lane span[data-state='진행 중'] {
      animation: ${pulse} 1.6s ease-in-out infinite;
    }
  }

  @media (max-width: 999px) {
    grid-template-columns: repeat(6, minmax(0, 1fr));
    &,
    &[data-panel] {
      grid-template-areas:
        'hd hd hd hd hd hd'
        'f1 f1 f1 t1 t1 t1'
        't2 t2 t2 f2 f2 f2'
        'f3 f3 f3 f3 t3 t3';
    }

    &[data-panel] {
      grid-template-areas:
        'hd hd hd hd hd hd'
        'wd wd wd wd wd wd'
        'f1 f1 f1 t1 t1 t1'
        't2 t2 t2 f2 f2 f2'
        'f3 f3 f3 f3 t3 t3';
    }

    .t1,
    .t3 {
      align-self: start;
    }
  }

  @media (max-width: 639px) {
    grid-template-columns: minmax(0, 1fr);
    &,
    &[data-panel] {
      grid-template-areas: 'hd' 'f1' 't1' 'f2' 't2' 'f3' 't3';
    }

    &[data-panel] {
      grid-template-areas: 'hd' 'wd' 'f1' 't1' 'f2' 't2' 'f3' 't3';
    }

    row-gap: 20px;

    .f2,
    .f3 {
      margin-top: 28px;
    }

    .f2 {
      width: 78%;
      justify-self: end;
    }
  }
`;

export const Team = styled.div`
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: clamp(16px, 2vw, 28px);
  row-gap: 20px;
  margin-top: clamp(72px, 9vw, 144px);

  h3 {
    grid-column: 1 / 5;
    font-size: var(--fs-lead);
    font-weight: 600;
    letter-spacing: -0.03em;
  }

  ul {
    grid-column: 6 / -1;
    display: grid;
    gap: clamp(16px, 2vw, 28px);
  }

  li {
    max-width: 30em;
    font-size: var(--fs-lead);
    line-height: 1.45;
    letter-spacing: -0.02em;
  }

  @media (max-width: 999px) {
    h3,
    ul {
      grid-column: 1 / -1;
    }
  }
`;

export const Principles = styled.div`
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: clamp(16px, 2vw, 28px);
  row-gap: 40px;
  align-items: start;

  .lead {
    grid-column: 1 / 5;
    display: grid;
    justify-items: start;
    gap: 20px;
  }

  .lead p {
    max-width: 22em;
    color: var(--fg-soft);
  }

  ol {
    grid-column: 6 / -1;
    display: grid;
    gap: clamp(20px, 3vw, 40px);
  }

  /* 전역의 ol 여백 0(renewalRoot.styles)보다 앞서도록 한 단계 높입니다. */
  && ol {
    padding-top: 0.5em;
  }

  li {
    font-size: clamp(1.5rem, 1.1rem + 1.6vw, 2.25rem);
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.035em;
    text-wrap: balance;
  }

  @media (max-width: 999px) {
    .lead,
    ol {
      grid-column: 1 / -1;
    }
  }
`;
