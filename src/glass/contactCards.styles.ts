import styled from 'styled-components';

import { pressable } from './glassRoot.styles';

/** 사진 없이 화면 칸을 가득 채운 먹색 유리. 값은 크게, 단추는 오른쪽 한 줄에 맞춥니다. */
export const Contact = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: clamp(32px, 5vw, 64px);
  min-height: 480px;
  margin: calc(var(--inset) * -1);
  padding: clamp(24px, 3.6vw, 48px);
  border-radius: 22px;
  background: linear-gradient(168deg, #2a3035, #171b1e 46%);
  color: #ffffff;
  box-shadow:
    inset 0 1.5px 0 rgba(255, 255, 255, 0.3),
    inset 0 0 0 1px rgba(255, 255, 255, 0.08);

  h3 {
    font-size: clamp(1.625rem, 1.1rem + 2.2vw, 3rem);
    text-wrap: balance;
  }

  li {
    display: grid;
    grid-template-columns: 88px minmax(0, 1fr) 292px;
    align-items: center;
    gap: 6px 20px;
    padding: 20px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.16);
  }

  li:last-child {
    padding-bottom: 0;
  }

  .label {
    color: #b6bec4;
    font-weight: 500;
  }

  .value {
    font-size: clamp(1.3125rem, 0.9rem + 1.5vw, 2.125rem);
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
  }

  .keys {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .keys a,
  .keys button {
    ${pressable}
    min-height: 52px;
    padding: 0 8px;
    white-space: nowrap;
  }

  .keys a {
    box-shadow: 0 6px 14px -6px rgba(0, 0, 0, 0.6);
  }

  .keys button,
  .keys button:active {
    background: linear-gradient(rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.09));
    color: #ffffff;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.28),
      inset 0 0 0 1px rgba(255, 255, 255, 0.1);
  }

  .keys button[data-done] {
    box-shadow: inset 0 0 0 2px var(--accent);
  }

  .status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  @media (max-width: 899px) {
    li {
      grid-template-columns: minmax(0, 1fr) 260px;
    }

    .label {
      grid-column: 1 / -1;
      font-size: 0.9375rem;
    }
  }

  @media (max-width: 699px) {
    li {
      grid-template-columns: minmax(0, 1fr);
      padding: 16px 0;
    }

    .keys {
      margin-top: 8px;
    }
  }
`;
