import styled, { keyframes } from 'styled-components';

import { pressable } from './glassRoot.styles';

const fade = keyframes`
  from { opacity: 0; }
`;

/** 아래에서 올라오는 유리 시트. 자리는 스크립트가 transform 으로 옮깁니다. */
export const Sheet = styled.dialog`
  position: fixed;
  inset: auto 0 0;
  width: min(100%, 920px);
  max-width: none;
  height: min(88svh, 860px);
  max-height: none;
  margin: 0 auto;
  padding: 0;
  border: 0;
  background: none;
  color: var(--ink);
  overflow: visible;
  touch-action: none;

  &::backdrop {
    background: rgba(18, 26, 28, 0.4);
    -webkit-backdrop-filter: blur(5px);
    backdrop-filter: blur(5px);
    animation: ${fade} 0.3s ease;
    touch-action: none;
    opacity: var(--shade, 1);
  }

  .plate {
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    border-radius: 28px 28px 0 0;
    background: rgba(248, 250, 250, 0.93);
    -webkit-backdrop-filter: blur(24px) saturate(1.5);
    backdrop-filter: blur(24px) saturate(1.5);
    box-shadow:
      inset 0 1.5px 0 #ffffff,
      0 -20px 60px -20px rgba(12, 30, 32, 0.5);
    will-change: transform;
  }

  /* 되튀며 떠오를 때 아래가 비지 않게 이어 둡니다. */
  .plate::after {
    content: '';
    position: absolute;
    inset: 100% 0 auto;
    height: 160px;
    background: rgb(248, 250, 250);
  }

  .grip {
    flex: none;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: start;
    gap: 8px 16px;
    padding: 0 clamp(20px, 4vw, 44px) 16px;
    cursor: grab;
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
  }

  .grip:active {
    cursor: grabbing;
  }

  .grip::before {
    content: '';
    grid-column: 1 / -1;
    justify-self: center;
    width: 44px;
    height: 5px;
    margin: 10px 0 8px;
    border-radius: 3px;
    background: rgba(20, 23, 26, 0.24);
  }

  h2 {
    font-size: clamp(1.625rem, 1.3rem + 1.6vw, 2.5rem);
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: -0.035em;
  }

  h2:focus {
    outline: none;
  }

  .purpose {
    margin-top: 6px;
    color: var(--ink-soft);
  }

  .grip button {
    ${pressable}
    width: 44px;
    padding: 0;
  }

  .body {
    flex: 1;
    min-height: 0;
    padding: 4px clamp(20px, 4vw, 44px) 28px;
    overflow-y: auto;
    touch-action: pan-y;
    overscroll-behavior: contain;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 18px;
    padding-bottom: 20px;
    font-size: 0.9375rem;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }

  h3,
  dt {
    font-size: 0.9375rem;
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  .rows dl > div,
  .rows > section {
    display: grid;
    grid-template-columns: 96px minmax(0, 1fr);
    gap: 6px 20px;
    padding: 18px 0;
    border-top: 1px solid var(--line);
  }

  .rows dl {
    display: contents;
  }

  .so {
    color: var(--ink-soft);
  }

  .did {
    display: grid;
    gap: 10px;
  }

  .stack {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .stack li > span {
    display: inline-flex;
  }

  .stack li {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 5px 12px;
    border-radius: 10px;
    background: #ffffff;
    box-shadow: 0 0 0 1px var(--line);
    font-size: 0.9375rem;
    font-weight: 500;
  }

  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .step {
    flex: none;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    padding: 12px clamp(20px, 4vw, 44px) calc(14px + env(safe-area-inset-bottom));
    border-top: 1px solid var(--line);
  }

  .step button {
    ${pressable}
    min-height: 48px;
    min-width: 0;
  }

  .step span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .step svg {
    flex: none;
  }

  @media (max-width: 599px) {
    .rows dl > div,
    .rows > section {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;
