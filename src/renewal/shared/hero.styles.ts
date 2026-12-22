import styled, { keyframes } from 'styled-components';

const rise = keyframes`
  from { opacity: 0; transform: translateY(28px); }
  to { opacity: 1; transform: none; }
`;

export const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  height: 72px;

  .mark {
    font-size: 1.0625rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    text-decoration: none;
  }

  nav {
    display: flex;
    gap: clamp(16px, 2.4vw, 32px);
    margin-left: auto;
  }

  nav a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--fg-soft);
    font-size: 0.9375rem;
    font-weight: 500;
    text-decoration: none;
    transition: color 0.18s ease;
  }

  nav a:hover {
    color: var(--fg);
  }

  .find {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 40px;
    padding: 0 12px;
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

  .find:hover {
    background: var(--bg-step2);
  }

  .find:active {
    transform: scale(0.97);
  }

  .find kbd {
    padding: 0;
    border: 0;
    background: none;
    color: var(--fg-soft);
    font-family: inherit;
    font-size: 0.8125rem;
  }

  @media (max-width: 719px) {
    height: 60px;
    gap: 12px;

    nav {
      display: none;
    }

    .find {
      margin-left: auto;
    }

    .find kbd {
      display: none;
    }
  }
`;

export const HeroField = styled.section`
  position: relative;
  padding-bottom: clamp(40px, 5vw, 72px);

  .intro {
    display: grid;
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    align-items: end;
    gap: 24px clamp(24px, 4vw, 64px);
    padding-block: clamp(28px, 5vw, 72px) clamp(32px, 4vw, 56px);
  }

  h1 {
    font-size: var(--fs-display);
    font-weight: 500;
    line-height: 1.06;
    letter-spacing: -0.045em;
  }

  h1 span {
    display: block;
    white-space: nowrap;
  }

  .side p {
    max-width: 30em;
    color: var(--fg);
    font-size: clamp(1.0625rem, 1rem + 0.35vw, 1.25rem);
    line-height: 1.55;
    letter-spacing: -0.01em;
  }

  .acts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 20px;
    margin-top: 24px;
  }

  .ways {
    display: flex;
    flex-wrap: wrap;
    gap: 0 20px;
  }

  .reach {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    font-size: 0.9375rem;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    text-decoration: underline;
    text-decoration-color: var(--fg-soft);
    text-decoration-thickness: 1.5px;
    text-underline-offset: 5px;
    transition: text-decoration-color 0.18s ease;
  }

  .reach:hover {
    text-decoration-color: var(--accent);
  }

  .side .recent {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 18px;
    max-width: none;
    font-size: 0.9375rem;
  }

  .recent span {
    color: var(--fg-soft);
  }

  .recent a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    font-weight: 600;
    text-decoration: none;
  }

  .recent a:hover {
    text-decoration: underline;
    text-decoration-color: var(--accent);
    text-decoration-thickness: 3px;
    text-underline-offset: 8px;
  }

  @media (prefers-reduced-motion: no-preference) {
    .panel {
      animation: ${rise} 0.9s var(--ease) 0.08s both;
    }
  }

  @media (max-width: 899px) {
    .intro {
      grid-template-columns: minmax(0, 1fr);
      align-items: start;
    }
  }
`;

export const Strip = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px 32px;
  margin-top: 20px;
  color: var(--fg-soft);
  font-size: var(--fs-small);

  .note {
    max-width: 40em;
  }

  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 20px;
    color: var(--fg);
    font-weight: 500;
  }

  li {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }

  li span {
    display: inline-flex;
    color: var(--fg-soft);
  }

  .count {
    color: var(--fg-soft);
    font-weight: 400;
  }
`;
