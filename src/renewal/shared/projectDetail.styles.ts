import styled from 'styled-components';

export const Detail = styled.article`
  display: grid;
  gap: 24px;
  min-width: 0;

  .info {
    display: grid;
    gap: 14px;
    min-width: 0;
  }

  h3 {
    font-size: var(--fs-lead);
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -0.03em;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 18px;
    color: var(--fg-soft);
    font-size: var(--fs-small);
    font-variant-numeric: tabular-nums;
  }

  .meta span:first-child {
    color: var(--fg);
    font-weight: 600;
  }

  .purpose {
    font-size: clamp(1.0625rem, 1rem + 0.3vw, 1.25rem);
    font-weight: 500;
    line-height: 1.4;
    letter-spacing: -0.015em;
  }

  .solo {
    font-size: 1rem;
    font-weight: 600;
  }

  .case {
    display: grid;
    gap: 14px;
    font-size: 1rem;
    line-height: 1.6;
  }

  .case dt {
    font-weight: 600;
  }

  .case dd {
    color: var(--fg-soft);
  }

  .tech {
    display: grid;
    gap: 14px;
    min-width: 0;
  }

  h4 {
    margin: 0 0 10px;
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  .exp ul {
    display: grid;
    gap: 8px;
  }

  .exp {
    font-size: 1rem;
    line-height: 1.5;
  }

  .exp li {
    position: relative;
    padding-left: 16px;
    transition: color 0.18s ease;
  }

  .exp li::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0.62em;
    width: 6px;
    height: 6px;
    border-radius: 1px;
    background: var(--bg-step2);
    transition: background-color 0.18s ease;
  }

  .exp li[data-on]::before {
    background: var(--accent);
  }

  .so {
    color: var(--fg-soft);
  }

  .stack {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .stack li {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 10px;
    border-radius: var(--radius);
    background: var(--bg-step);
    font-size: var(--fs-small);
    font-weight: 500;
    white-space: nowrap;
  }

  .stack span {
    display: inline-flex;
    color: var(--fg-soft);
  }

  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 0 20px;
    margin-block: -6px;
  }
`;
