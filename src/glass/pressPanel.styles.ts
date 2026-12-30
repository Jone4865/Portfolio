import styled, { keyframes } from 'styled-components';

import { pressable, Section } from './glassRoot.styles';

const appear = keyframes`
  from { opacity: 0; transform: translateY(8px); }
`;

/** 흰 기기 한 대 — 위의 단추를 누르면 화면이 바뀝니다. 화면 길이가 달라도 단추는 제자리에 있습니다. */
export const Device = styled(Section)`
  .case {
    display: grid;
    gap: clamp(14px, 2vw, 22px);
    padding: clamp(12px, 2vw, 26px);
    border-radius: 36px;
    background: linear-gradient(160deg, #ffffff, #e9edee);
    box-shadow:
      inset 0 2px 1px #ffffff,
      inset 0 0 0 1px rgba(255, 255, 255, 0.8),
      0 0 0 1px rgba(20, 23, 26, 0.05),
      0 40px 60px -36px rgba(20, 23, 26, 0.38),
      0 10px 20px -12px rgba(20, 23, 26, 0.2);
  }

  .screen {
    display: grid;
    min-height: 440px;
    padding: clamp(20px, 3.6vw, 52px);
    border-radius: 22px;
    background: #f1f3f2;
    box-shadow:
      inset 0 3px 10px rgba(20, 23, 26, 0.16),
      inset 0 0 0 1px rgba(20, 23, 26, 0.06);
  }

  [role='tabpanel'] {
    display: grid;
    align-content: start;
    gap: 28px;
    min-width: 0;
  }

  [role='tabpanel'][hidden] {
    display: none;
  }

  [role='tabpanel']:focus-visible {
    border-radius: 8px;
  }

  @media (prefers-reduced-motion: no-preference) {
    [role='tabpanel']:not([hidden]) {
      animation: ${appear} 0.36s var(--ease);
    }
  }

  h3 {
    font-size: clamp(1.5rem, 1.2rem + 1.4vw, 2.25rem);
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -0.035em;
  }

  .lead {
    max-width: 36em;
    font-size: clamp(1.0625rem, 1rem + 0.4vw, 1.3125rem);
    line-height: 1.6;
    letter-spacing: -0.012em;
  }

  .pairs {
    display: grid;
  }

  .pairs > div {
    display: grid;
    grid-template-columns: minmax(130px, 210px) minmax(0, 1fr);
    gap: 4px 28px;
    padding: 14px 0;
    border-top: 1px solid var(--line);
  }

  dt {
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  dd {
    max-width: 46em;
  }

  .lines {
    display: grid;
    gap: 8px;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .chips button {
    ${pressable}
    padding: 0 14px;
  }

  .chips button svg,
  .chips span svg {
    flex: none;
  }

  .chips span {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 0 6px;
    font-size: 0.9375rem;
    font-weight: 500;
  }

  .used {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 14px;
    min-height: 44px;
  }

  .used button {
    min-height: 44px;
    padding: 0;
    border: 0;
    background: none;
    font-weight: 600;
    text-decoration: underline;
    text-decoration-color: var(--accent);
    text-decoration-thickness: 2px;
    text-underline-offset: 5px;
    cursor: pointer;
  }

  .about {
    display: grid;
    grid-template-columns: minmax(0, 260px) minmax(0, 1fr);
    gap: 28px clamp(24px, 4vw, 60px);
    align-items: start;
  }

  .about img {
    width: 100%;
    height: auto;
    border-radius: 18px;
  }

  .about > div {
    display: grid;
    gap: 22px;
  }

  .letter {
    max-width: 38em;
  }

  .letter span {
    font-weight: 700;
  }

  .mail {
    font-size: clamp(1.25rem, 0.7rem + 2.6vw, 3rem);
    font-weight: 500;
    line-height: 1.35;
    letter-spacing: -0.04em;
    font-variant-numeric: tabular-nums;
  }

  .mail a {
    display: block;
    width: fit-content;
    min-height: 44px;
    text-decoration-thickness: 1.5px;
    text-underline-offset: 0.18em;
    text-decoration-color: rgba(20, 23, 26, 0.3);
  }

  .mail a:hover {
    text-decoration-color: var(--accent);
  }

  .keys {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .where {
    color: var(--ink-soft);
  }

  [role='tablist'] {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: clamp(8px, 1.2vw, 16px);
  }

  [role='tab'] {
    ${pressable}
    min-height: 60px;
    padding: 0 6px;
    border-radius: 16px;
  }

  /* 켜진 단추의 불 */
  [role='tab']::after {
    content: '';
    flex: none;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: rgba(20, 23, 26, 0.16);
    transition: background-color 0.15s ease;
  }

  [role='tab'][aria-selected='true']::after {
    background: var(--accent);
  }

  @media (max-width: 699px) {
    .case {
      border-radius: 28px;
    }

    .pairs > div,
    .about {
      grid-template-columns: minmax(0, 1fr);
    }

    .about img {
      width: 160px;
    }

    [role='tab'] {
      flex-direction: column-reverse;
      gap: 6px;
      font-size: 0.8125rem;
      line-height: 1.2;
    }
  }
`;
