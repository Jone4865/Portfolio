import styled from 'styled-components';

import { glass, pressable } from './glassRoot.styles';

/** 화면 칸을 가득 채운 풍경 위에 유리 카드를 놓습니다. */
export const Contact = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 40px;
  min-height: 480px;
  margin: calc(var(--inset) * -1);
  padding: clamp(14px, 2.4vw, 32px);
  border-radius: 22px;
  background: #dfe6e8;
  overflow: hidden;
  isolation: isolate;

  > img {
    position: absolute;
    inset: 0;
    z-index: -1;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 100%;
  }

  h3 {
    padding: 10px 8px 0;
    font-size: clamp(1.625rem, 1.1rem + 2.2vw, 3rem);
    text-wrap: balance;
  }

  ul {
    display: grid;
    grid-template-columns: 1.3fr 1fr 1fr;
    gap: 12px;
  }

  li {
    ${glass}
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 20px;
    border-radius: 20px;
    background: linear-gradient(165deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.76));
  }

  .label {
    color: #3d444a;
    font-size: 0.9375rem;
    font-weight: 500;
  }

  .value {
    margin: 2px 0 24px;
    font-size: clamp(1.25rem, 0.95rem + 0.9vw, 1.625rem);
    font-weight: 600;
    line-height: 1.35;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
  }

  .keys {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-top: auto;
  }

  .keys a,
  .keys button {
    ${pressable}
    min-height: 52px;
    padding: 0 8px;
    white-space: nowrap;
  }

  .keys a,
  .keys a:active {
    background: linear-gradient(#2b3035, #14171a);
    color: #ffffff;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.22),
      0 6px 12px -4px rgba(20, 23, 26, 0.45);
  }

  .keys button[data-done] {
    box-shadow:
      inset 0 0 0 2px var(--accent),
      0 1px 2px rgba(20, 23, 26, 0.12);
  }

  .status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  @media (max-width: 1099px) {
    ul {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    li:first-child {
      grid-column: 1 / -1;
    }
  }

  @media (max-width: 699px) {
    gap: 56px;

    ul {
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }

    li {
      padding: 16px;
    }

    .value {
      margin-bottom: 14px;
    }
  }
`;
