import styled from 'styled-components';

/**
 * 기본(평범한 목록)과 data-mode='pin'(장면 모듈이 붙인 고정 무대) 두 가지 모습.
 * 고정 무대의 높이 계산은 workScrollScene 의 SEGMENT_VH(70vh)와 맞춰 둡니다.
 */
export const ScrollWrap = styled.div`
  position: relative;
  margin-top: clamp(32px, 5vw, 64px);

  .index {
    display: flex;
    flex-wrap: wrap;
    gap: 0 clamp(16px, 2.4vw, 32px);
  }

  .index a {
    position: relative;
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--fg-soft);
    font-size: 0.9375rem;
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;
    transition: color 0.18s ease;
  }

  .index a:hover,
  .index a[aria-current] {
    color: var(--fg);
  }

  .index a::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 6px;
    height: 3px;
    background: var(--accent);
    transform: scaleX(0);
    transform-origin: 0 50%;
    transition: transform 0.3s var(--ease);
  }

  .index a[aria-current]::after {
    transform: scaleX(1);
  }

  .items {
    display: grid;
    gap: clamp(72px, 9vw, 136px);
    margin-top: clamp(24px, 4vw, 48px);
  }

  .item {
    display: grid;
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    grid-template-areas:
      'pic info'
      'pic tech'
      'exp exp';
    grid-template-rows: 1fr 1fr auto;
    align-items: center;
    gap: clamp(20px, 3vw, 32px) clamp(24px, 4vw, 64px);
    scroll-margin-top: 32px;
  }

  .item > article {
    display: contents;
  }

  .pic {
    grid-area: pic;
    min-width: 0;
  }

  .info {
    grid-area: info;
    align-self: end;
  }

  .tech {
    grid-area: tech;
    align-self: start;
  }

  .exp {
    grid-area: exp;
  }

  .exp ul {
    display: block;
    columns: 2;
    column-gap: clamp(24px, 4vw, 64px);
  }

  .exp li {
    margin-bottom: 8px;
    break-inside: avoid;
  }

  /* ── 고정 무대 */
  &[data-mode='pin'] {
    height: calc(100svh + var(--n, 6) * 70vh);
    margin-top: 0;
  }

  &[data-mode='pin'] .stage {
    position: sticky;
    top: 0;
    height: 100svh;
    overflow: hidden;
  }

  &[data-mode='pin'] .in {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    height: 100%;
    /* 아래는 왼쪽 아래에 떠 있는 '디자인 판' 단추가 글을 가리지 않을 만큼 비웁니다. */
    padding-block: 16px 76px;
  }

  &[data-mode='pin'] .items {
    position: relative;
    display: block;
    margin-top: 12px;
  }

  &[data-mode='pin'] .item {
    position: absolute;
    inset: 0;
    grid-template-rows: minmax(0, 1fr) minmax(0, 1fr) auto;
    row-gap: 20px;
    will-change: opacity;
  }

  &[data-mode='pin'] .pic {
    display: grid;
    align-items: center;
    height: 100%;
  }

  /* 화면이 낮으면 그림을 높이에 맞춰 줄여 글 자리를 남깁니다. */
  &[data-mode='pin'] .pic figure {
    width: min(100%, calc((100svh - 370px) * 1.6));
  }

  &[data-mode='pin'] .exp {
    font-size: 0.9375rem;
  }

  @media (max-width: 899px) {
    .item {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: 'pic' 'info' 'exp' 'tech';
      grid-template-rows: none;
    }

    .exp ul {
      columns: 1;
    }
  }
`;
