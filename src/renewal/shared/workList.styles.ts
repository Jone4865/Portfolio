import styled from 'styled-components';

export const Rows = styled.ul`
  display: grid;
  gap: clamp(64px, 8vw, 120px);
  && {
    margin-top: clamp(40px, 5vw, 72px);
  }

  > li {
    display: grid;
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    align-items: start;
    gap: 24px clamp(24px, 4vw, 64px);
    scroll-margin-top: 104px;
  }

  > li > * {
    min-width: 0;
  }

  > li.folded {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }

  > li.folded + li.folded {
    margin-top: calc(-1 * clamp(24px, 4vw, 64px));
  }

  summary {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 0 16px;
    border-radius: var(--radius);
    background: var(--bg-step);
    font-size: 0.9375rem;
    font-weight: 600;
    list-style: none;
    cursor: pointer;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  summary:hover {
    background: var(--bg-step2);
  }

  details[open] > summary svg {
    transform: rotate(180deg);
  }

  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .open {
    display: grid;
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    align-items: start;
    gap: 24px clamp(24px, 4vw, 64px);
    padding-top: 28px;
  }

  .open > * {
    min-width: 0;
  }

  /* 글이 더 길면 화면이 따라 내려와 옆에 남습니다. */
  .pic {
    position: sticky;
    top: 88px;
  }

  @media (max-width: 1099px) {
    .pic {
      position: static;
    }

    > li,
    .open {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;
