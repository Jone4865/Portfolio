import styled, { keyframes } from 'styled-components';

const pop = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
`;

/** 어두운 면 · 밝은 면 어디에 떠 있어도 보이도록 흰 바탕 + 그림자를 씁니다. */
export const Switch = styled.div`
  position: fixed;
  left: max(16px, env(safe-area-inset-left));
  bottom: max(16px, env(safe-area-inset-bottom));
  z-index: 800;
  display: grid;
  justify-items: start;
  gap: 8px;
  font-family: var(--font);

  button {
    font: inherit;
    cursor: pointer;
  }

  .trigger {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 44px;
    padding: 0 14px;
    border: 0;
    border-radius: var(--radius);
    background: #ffffff;
    color: #0f1115;
    font-size: 0.875rem;
    font-weight: 600;
    box-shadow:
      0 0 0 1px rgba(15, 17, 21, 0.12),
      0 10px 28px -10px rgba(0, 0, 0, 0.5);
    transition: transform 0.18s var(--ease);
  }

  .trigger:active {
    transform: scale(0.97);
  }

  .trigger span {
    color: #5a5d66;
    font-weight: 500;
  }

  .menu {
    display: grid;
    gap: 2px;
    width: min(288px, calc(100vw - 32px));
    padding: 6px;
    border-radius: 8px;
    background: #ffffff;
    color: #0f1115;
    box-shadow:
      0 0 0 1px rgba(15, 17, 21, 0.12),
      0 18px 40px -12px rgba(0, 0, 0, 0.55);
    animation: ${pop} 0.2s var(--ease) both;
  }

  .menu button {
    position: relative;
    display: grid;
    gap: 2px;
    padding: 10px 12px 10px 30px;
    border: 0;
    border-radius: var(--radius);
    background: none;
    color: inherit;
    text-align: left;
  }

  .menu button:hover {
    background: #f3f3f5;
  }

  .menu button::before {
    content: '';
    position: absolute;
    left: 12px;
    top: 17px;
    width: 8px;
    height: 8px;
    border-radius: 1px;
    background: #d0d1d8;
  }

  .menu button[aria-checked='true']::before {
    background: var(--accent);
  }

  .menu b {
    font-size: 0.9375rem;
    font-weight: 600;
  }

  .menu span {
    color: #5a5d66;
    font-size: 0.8125rem;
  }

  /* 좁은 화면에서는 글을 덜 가리도록 지금 판 이름을 뺍니다(열면 표시가 있습니다). */
  @media (max-width: 719px) {
    .trigger span {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .menu {
      animation: none;
    }
  }
`;
