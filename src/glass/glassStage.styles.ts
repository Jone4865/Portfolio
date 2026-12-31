import styled from 'styled-components';

import { BOUNCE, glass, HEADER, pressable } from './glassRoot.styles';

/** 첫 화면의 창 한 장. 풍경 → 글 · 타일 → 김 순서로 겹칩니다. */
export const Pane = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 28px;
  min-height: max(560px, calc(100svh - ${HEADER}px - 12px));
  margin-inline: var(--gutter);
  padding: var(--pad);
  border-radius: 28px;
  overflow: hidden;
  background: #dfe6e8;
  isolation: isolate;
  user-select: none;
  -webkit-user-select: none;

  /* 손으로 닦는 동안에는 손가락이 화면을 밀지 않습니다. 저절로 닦일 때는 스크롤이 됩니다. */
  &[data-hand][data-state='fog'] {
    touch-action: none;
  }

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 5;
    border-radius: inherit;
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.55),
      inset 0 2px 1px rgba(255, 255, 255, 0.9),
      inset 0 0 60px rgba(255, 255, 255, 0.25);
    pointer-events: none;
  }

  > img {
    position: absolute;
    inset: 0;
    z-index: -1;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 100%;
    pointer-events: none;
  }

  > canvas,
  > .veil {
    position: absolute;
    inset: 0;
    z-index: 3;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  > .veil {
    background: linear-gradient(#edf1f2, #c9d5d5);
    transition: opacity 0.5s ease;
  }

  &:not([data-state='wait']) > .veil {
    opacity: 0;
  }

  h1 {
    font-size: clamp(2.625rem, 1.2rem + 5.4vw, 6rem);
    font-weight: 600;
    line-height: 1.08;
    letter-spacing: -0.045em;
  }

  h1 span {
    display: block;
    width: fit-content;
    white-space: nowrap;
  }

  .lead {
    max-width: 23em;
    margin-top: clamp(14px, 2vw, 24px);
    font-size: clamp(1.0625rem, 1rem + 0.35vw, 1.3125rem);
    font-weight: 500;
    line-height: 1.55;
    letter-spacing: -0.015em;
  }

  .work {
    display: grid;
    gap: 12px;
    margin-top: auto;
  }

  .tiles {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 12px;
  }

  @media (max-width: 1099px) {
    .tiles {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (max-width: 559px) {
    border-radius: 24px;
    gap: 20px;

    .tiles {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
  }
`;

export const Tile = styled.button`
  ${glass}
  position: relative;
  display: grid;
  align-content: space-between;
  gap: 14px;
  width: 100%;
  height: 100%;
  min-height: 158px;
  padding: 16px;
  border: 0;
  border-radius: 18px;
  overflow: hidden;
  text-align: left;
  cursor: pointer;
  transform: perspective(700px) rotateX(calc(var(--ry, 0) * -7deg))
    rotateY(calc(var(--rx, 0) * 7deg));
  transition:
    transform 0.5s ${BOUNCE},
    opacity 0.4s ease;

  /* 손이 있는 쪽으로 빛이 따라옵니다. */
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(
      circle at calc(50% + var(--rx, 0) * 50%) calc(50% + var(--ry, 0) * 50%),
      rgba(255, 255, 255, 0.85),
      transparent 60%
    );
    opacity: var(--lit, 0);
    transition: opacity 0.3s ease;
  }

  > * {
    position: relative;
  }

  .date {
    color: #3d444a;
    font-size: 0.8125rem;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.01em;
  }

  .name {
    display: block;
    font-size: 1.1875rem;
    font-weight: 700;
    line-height: 1.25;
    letter-spacing: -0.03em;
  }

  .sub {
    display: block;
    margin-top: 6px;
    color: #3d444a;
    font-size: 0.8125rem;
    line-height: 1.45;
  }

  /* 아직 김 뒤에 있는 타일은 한 걸음 물러나 있습니다. */
  &[data-behind] {
    transform: scale(0.93);
    opacity: 0.75;
  }

  &:active:not([data-behind]) {
    transform: perspective(700px) scale(0.955);
    transition-duration: 0.08s;
  }

  @media (max-width: 1099px) {
    min-height: 128px;
  }

  @media (max-width: 559px) {
    min-height: 84px;
    gap: 6px;
    padding: 12px 14px;
    border-radius: 16px;

    .name {
      font-size: 1.0625rem;
    }

    .sub {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    transform: none;
  }
`;

export const Hint = styled.div`
  position: relative;
  z-index: 4;
  display: flex;
  align-items: center;
  gap: 12px;
  align-self: flex-start;

  button {
    ${pressable}
  }

  span {
    padding: 6px 12px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.72);
    font-size: 0.9375rem;
    font-weight: 500;
    transition: opacity 0.3s ease;
  }

  /* 저절로 닦이는 동안에는 자리만 잡아 둡니다. */
  [data-state='fog']:not([data-hand]) > & {
    visibility: hidden;
  }

  [data-state='clear'] > & span {
    opacity: 0;
  }

  @media (max-width: 559px) {
    span {
      font-size: 0.875rem;
    }
  }
`;
