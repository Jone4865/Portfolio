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

  /* 글이 더 길면 화면이 따라 내려와 옆에 남습니다. */
  .pic {
    position: sticky;
    top: 88px;
  }

  @media (max-width: 1099px) {
    .pic {
      position: static;
    }

    > li {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;
