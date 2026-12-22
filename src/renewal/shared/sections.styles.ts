import styled from 'styled-components';

const GRID = `
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: clamp(16px, 2vw, 28px);
`;

export const AboutGrid = styled.div`
  ${GRID}
  row-gap: 40px;
  align-items: start;

  .who {
    grid-column: 1 / 5;
    display: grid;
    gap: clamp(24px, 3vw, 40px);
  }

  .who img {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 4 / 5;
    object-fit: cover;
    border-radius: var(--radius);
  }

  .letter {
    grid-column: 6 / 12;
    display: grid;
    gap: 28px;
    max-width: 36em;
    padding-top: 0.6em;
  }

  .hello {
    font-size: var(--fs-lead);
    font-weight: 500;
    line-height: 1.4;
    letter-spacing: -0.025em;
  }

  .body {
    font-size: var(--fs-body);
    line-height: 1.75;
  }

  /* 원본 글(data/introContent)의 강조는 굵기로만 보여 줍니다. */
  .body span {
    font-weight: 700;
  }

  .sign {
    display: grid;
    gap: 2px;
  }

  .sign b {
    font-size: 1.375rem;
    font-weight: 600;
    letter-spacing: -0.03em;
  }

  .sign span {
    color: var(--fg-soft);
    font-size: var(--fs-small);
  }

  .facts {
    display: grid;
    gap: 10px;
    margin-top: 12px;
    padding-top: 28px;
    font-size: var(--fs-small);
    font-variant-numeric: tabular-nums;
  }

  .facts div {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 2px 24px;
  }

  .facts dt {
    font-weight: 600;
  }

  .facts dd {
    color: var(--fg-soft);
  }

  @media (max-width: 899px) {
    .who,
    .letter {
      grid-column: 1 / -1;
    }

    .who img {
      max-width: 320px;
      aspect-ratio: 1;
    }
  }
`;

export const ListGrid = styled.div`
  ${GRID}
  row-gap: 28px;
  align-items: start;

  > h2 {
    grid-column: 1 / 5;
  }

  > h2.second {
    margin-top: clamp(56px, 8vw, 120px);
  }

  .rows,
  .stacks {
    grid-column: 6 / -1;
  }

  .stacks {
    margin-top: clamp(56px, 8vw, 120px);
    padding-top: 0.6em;
  }

  .rows {
    display: grid;
    gap: 22px;
    padding-top: 0.6em;
  }

  .rows li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: baseline;
    gap: 0 24px;
  }

  .name {
    font-size: var(--fs-body);
    font-weight: 600;
    letter-spacing: -0.015em;
  }

  .value {
    color: var(--fg-soft);
    font-size: var(--fs-small);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .sub {
    color: var(--fg-soft);
    font-size: var(--fs-small);
  }

  .more {
    justify-self: end;
    margin-block: -10px;
    font-size: var(--fs-small);
  }

  .stacks {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 40px clamp(24px, 4vw, 64px);
  }

  .set h3 {
    margin-bottom: 18px;
    font-size: var(--fs-body);
    font-weight: 600;
  }

  .set dl {
    display: grid;
    gap: 16px;
  }

  .set dt {
    margin-bottom: 6px;
    color: var(--fg-soft);
    font-size: var(--fs-small);
  }

  .set dd {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
    font-size: 0.9375rem;
    font-weight: 500;
  }

  .set dd span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }

  .set dd i {
    display: inline-flex;
    color: var(--fg-soft);
  }

  @media (max-width: 899px) {
    > h2,
    .rows,
    .stacks {
      grid-column: 1 / -1;
    }

    .stacks {
      margin-top: 0;
    }
  }

  @media (max-width: 559px) {
    .stacks {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;

export const ContactGrid = styled.div`
  ${GRID}
  row-gap: 40px;
  align-items: start;

  .say {
    grid-column: 1 / 6;
    font-size: clamp(1.5rem, 1.1rem + 1.6vw, 2.25rem);
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.035em;
    text-wrap: balance;
  }

  img {
    grid-column: 7 / 9;
    display: block;
    width: 100%;
    max-width: 170px;
    height: auto;
    aspect-ratio: 1;
    object-fit: cover;
    border-radius: var(--radius);
  }

  .reach {
    grid-column: 9 / -1;
    display: grid;
    justify-items: start;
    gap: 4px;
  }

  .reach h2 {
    margin-bottom: 12px;
    font-size: 1.125rem;
    font-weight: 600;
  }

  .reach p {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 12px;
    font-size: 1.125rem;
    font-variant-numeric: tabular-nums;
  }

  .copy {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 0 10px;
    border: 0;
    border-radius: var(--radius);
    background: var(--bg-step);
    font-size: var(--fs-small);
    cursor: pointer;
    transition:
      background-color 0.18s ease,
      transform 0.18s var(--ease);
  }

  .copy:hover {
    background: var(--bg-step2);
  }

  .copy:active {
    transform: scale(0.96);
  }

  .reach .where {
    margin-top: 12px;
    color: var(--fg-soft);
    font-size: var(--fs-small);
  }

  @media (max-width: 899px) {
    .say {
      grid-column: 1 / -1;
    }

    img {
      grid-column: 1 / 4;
      max-width: 120px;
    }

    .reach {
      grid-column: 4 / -1;
    }
  }

  @media (max-width: 559px) {
    img {
      display: none;
    }

    .reach {
      grid-column: 1 / -1;
    }
  }
`;

export const FootLine = styled.div`
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 8px 24px;
  margin-top: var(--section-gap);
  color: var(--fg-soft);
  font-size: var(--fs-small);

  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0 24px;
  }

  nav a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--fg);
    text-decoration: none;
  }

  nav a:hover {
    text-decoration: underline;
    text-underline-offset: 5px;
  }

  .year {
    justify-self: end;
    font-variant-numeric: tabular-nums;
  }

  @media (max-width: 719px) {
    grid-template-columns: minmax(0, 1fr);

    .year {
      justify-self: start;
    }
  }
`;
