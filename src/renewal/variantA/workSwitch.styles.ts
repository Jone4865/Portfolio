import styled, { keyframes } from 'styled-components';

const swap = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
`;

export const WorkGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 4.4fr) minmax(0, 7.6fr);
  gap: 40px clamp(24px, 5vw, 80px);
  align-items: start;

  .side {
    position: sticky;
    top: 32px;
    display: grid;
    justify-items: start;
    gap: clamp(24px, 3vw, 40px);
  }

  .index {
    display: grid;
    width: 100%;
  }

  .index button {
    position: relative;
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    min-height: 52px;
    padding: 8px 0 8px 20px;
    border: 0;
    background: none;
    color: var(--fg-soft);
    text-align: left;
    cursor: pointer;
    transition: color 0.18s ease;
  }

  .index button::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    width: 8px;
    height: 8px;
    margin-top: -4px;
    border-radius: 1px;
    background: var(--accent);
    transform: scale(0);
    transition: transform 0.22s var(--ease);
  }

  .index button[aria-selected='true'] {
    color: var(--fg);
  }

  .index button[aria-selected='true']::before {
    transform: scale(1);
  }

  .index .name {
    font-size: var(--fs-lead);
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -0.03em;
  }

  .index .when {
    flex: none;
    font-size: var(--fs-small);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .toggle,
  .layers {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 0 14px;
    border: 0;
    border-radius: var(--radius);
    background: var(--bg-step);
    font-size: 0.9375rem;
    font-weight: 500;
    cursor: pointer;
    transition:
      background-color 0.18s ease,
      transform 0.18s var(--ease);
  }

  .toggle:hover,
  .layers:hover {
    background: var(--bg-step2);
  }

  .toggle:active,
  .layers:active {
    transform: scale(0.97);
  }

  .note {
    margin-top: 16px;
    color: var(--fg-soft);
    font-size: var(--fs-small);
  }

  .view {
    display: grid;
    gap: clamp(64px, 8vw, 120px);
    min-width: 0;
    outline-offset: 12px;
    scroll-margin-top: 24px;
  }

  .one {
    display: grid;
    gap: clamp(20px, 3vw, 36px);
    scroll-margin-top: 32px;
  }

  .pic {
    display: grid;
    justify-items: start;
    gap: 12px;
  }

  @media (prefers-reduced-motion: no-preference) {
    .swap {
      animation: ${swap} 0.24s var(--ease) both;
    }
  }

  @media (max-width: 899px) {
    grid-template-columns: minmax(0, 1fr);

    .side {
      position: static;
    }

    .index .name {
      font-size: 1.125rem;
    }

    .index button {
      min-height: 48px;
    }
  }
`;
