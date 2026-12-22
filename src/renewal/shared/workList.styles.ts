import styled from 'styled-components';

export const Rows = styled.ul`
  display: grid;
  gap: clamp(64px, 8vw, 120px);
  && {
    margin-top: clamp(40px, 5vw, 72px);
  }

  > li {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    align-items: start;
    gap: 24px clamp(24px, 4vw, 64px);
    scroll-margin-top: 104px;
  }

  > li > * {
    min-width: 0;
  }

  @media (max-width: 899px) {
    > li {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;
