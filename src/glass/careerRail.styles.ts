import styled from 'styled-components';

import { glass, pressable, Section } from './glassRoot.styles';

export const Career = styled(Section)`
  .top {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 14px 28px;
    margin: 0 8px 16px;
  }

  /* 레일을 끄는 동안 바늘이 가리키는 달 */
  .now {
    font-size: clamp(3rem, 2rem + 4vw, 5.25rem);
    font-weight: 300;
    line-height: 0.9;
    letter-spacing: -0.055em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .now small {
    margin-left: 0.12em;
    font-size: 0.5em;
    letter-spacing: -0.03em;
  }

  .scene {
    position: relative;
    display: grid;
    gap: 16px;
    padding: clamp(14px, 2.2vw, 28px);
    border-radius: 28px;
    background: #cfd9da;
    overflow: clip;
    isolation: isolate;
  }

  .scene > img {
    position: absolute;
    inset: 0;
    z-index: -1;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 0 40%;
    opacity: 0;
    transition: opacity 0.9s ease;
  }

  .scene > img[data-on] {
    opacity: 1;
  }

  @media (max-width: 899px) {
    .scene {
      padding: 108px 14px 14px;
    }

    .scene > img {
      height: 340px;
      object-position: 10% 30%;
      mask-image: linear-gradient(#000 55%, transparent);
    }
  }

  @media (max-width: 559px) {
    .scene {
      border-radius: 24px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .scene > img {
      transition: none;
    }
  }
`;

/** 유리 카드 층. 카드마다 자리는 스크립트가 옮기고, 높이는 가장 긴 카드에 맞춥니다. */
export const Deck = styled.div`
  --step: 40px;
  display: grid;
  width: min(100%, 860px);
  margin-left: auto;
  padding: 26px calc(var(--step) * 2) 0 0;
  touch-action: pan-y;
  cursor: grab;

  &[data-drag] {
    cursor: grabbing;
    user-select: none;
    -webkit-user-select: none;
  }

  @media (max-width: 899px) {
    --step: 11px;
    padding-top: 26px;
  }
`;

export const Card = styled.article`
  ${glass}
  position: relative;
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  padding: clamp(20px, 2.4vw, 30px);
  border-radius: 22px;
  background: linear-gradient(165deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.74));
  overflow: hidden;
  transform-origin: 50% 100%;
  backface-visibility: hidden;

  /* 뒤로 물러날수록 김이 끼어 흐려집니다. */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: rgba(232, 238, 239, 0.94);
    opacity: var(--mist, 0);
    pointer-events: none;
  }

  .when {
    display: flex;
    flex-wrap: wrap;
    gap: 0 14px;
    color: #3d444a;
    font-size: 0.9375rem;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }

  h3 {
    font-size: clamp(1.625rem, 1.3rem + 1.4vw, 2.375rem);
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: -0.035em;
  }

  .purpose {
    margin-top: 6px;
    font-weight: 500;
  }

  dl {
    display: grid;
    gap: 12px;
  }

  dl > div {
    display: grid;
    grid-template-columns: 72px minmax(0, 1fr);
    gap: 2px 14px;
  }

  dt {
    font-size: 0.9375rem;
    font-weight: 700;
  }

  dd,
  .did {
    font-size: 0.9375rem;
    line-height: 1.55;
  }

  .did {
    display: grid;
    gap: 8px;
  }

  .past li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 14px;
    min-height: 48px;
    border-top: 1px solid var(--line);
    font-size: 0.9375rem;
  }

  .past b {
    font-weight: 600;
  }

  .past span {
    color: #3d444a;
    font-variant-numeric: tabular-nums;
  }

  .past a {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-height: 44px;
    margin-left: auto;
    font-weight: 600;
    text-underline-offset: 4px;
  }

  .end {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 16px;
    margin-top: auto;
    padding-top: 4px;
    font-size: 0.875rem;
    font-weight: 500;
  }

  .end button,
  .end a {
    ${pressable}
  }

  @media (max-width: 559px) {
    dl > div {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;

export const RailRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;

  > button {
    ${pressable}
    flex: none;
    width: 48px;
    min-height: 56px;
    padding: 0;
  }

  > button:disabled {
    opacity: 0.45;
    cursor: default;
  }

  /* 좁은 화면은 카드가 길어서 레일을 카드 위에 둡니다. */
  @media (max-width: 899px) {
    order: -1;

    > button {
      width: 44px;
    }
  }
`;

/** 끌어서 돌리는 연도 레일 — 가운데 바늘은 멈춰 있고 자가 움직입니다. */
export const Rail = styled.div`
  ${glass}
  position: relative;
  flex: 1;
  min-width: 0;
  height: 84px;
  border-radius: 20px;
  background: linear-gradient(rgba(214, 222, 223, 0.86), rgba(250, 252, 252, 0.88) 55%);
  box-shadow:
    inset 0 3px 8px rgba(20, 23, 26, 0.18),
    inset 0 0 0 1px rgba(255, 255, 255, 0.6),
    0 1px 0 rgba(255, 255, 255, 0.8);
  overflow: hidden;
  touch-action: pan-y;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;

  &[data-drag] {
    cursor: grabbing;
  }

  &:focus-visible {
    outline-offset: 4px;
  }

  .track {
    --month: 30px;
    position: absolute;
    inset: 0 auto 0 50%;
    width: calc(var(--month) * var(--months));
    will-change: transform;
  }

  /* 달 눈금 */
  .track::before {
    content: '';
    position: absolute;
    inset: 0 0 auto;
    height: 10px;
    background: repeating-linear-gradient(
      90deg,
      rgba(20, 23, 26, 0.5) 0 1.5px,
      transparent 1.5px var(--month)
    );
  }

  .year {
    position: absolute;
    top: 0;
    left: calc(var(--month) * var(--at));
    padding: 16px 0 0 7px;
    border-left: 1.5px solid var(--ink);
    height: 36px;
    font-size: 0.9375rem;
    font-weight: 700;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .bar {
    position: absolute;
    top: calc(42px + var(--lane) * 6.5px);
    left: calc(var(--month) * var(--at));
    width: max(8px, calc(var(--month) * var(--len) - 3px));
    height: 4px;
    border-radius: 2px;
    background: rgba(20, 23, 26, 0.34);
    transition: background-color 0.2s ease;
  }

  .bar[data-on] {
    background: var(--ink);
  }

  .needle {
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(50% - 1.5px);
    width: 3px;
    background: var(--accent);
    pointer-events: none;
  }

  .needle::before {
    content: '';
    position: absolute;
    top: -6px;
    left: -6.5px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--accent);
  }

  @media (max-width: 559px) {
    .track {
      --month: 24px;
    }
  }
`;

export const Years = styled.div`
  display: flex;
  gap: 8px;
  margin-left: auto;

  button {
    ${pressable}
    flex: 1;
    padding: 0 14px;
    min-width: 0;
    font-variant-numeric: tabular-nums;
  }

  /* 좁은 화면에서는 제목과 달 아래 한 줄을 다 씁니다. */
  @media (max-width: 699px) {
    order: 3;
    width: 100%;
  }
`;
