import styled from 'styled-components';

/** 색 면 하나 — data-tone 으로 바탕과 글자색이 정해집니다(renewalRoot.styles). */
export const Field = styled.section`
  position: relative;
  padding-block: var(--section-gap);
`;

/** 페이지 공통 좌우 여백 */
export const Frame = styled.div`
  width: 100%;
  max-width: 1440px;
  margin-inline: auto;
  padding-inline: var(--gutter);
`;

export const Head = styled.h2`
  font-size: var(--fs-head);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -0.035em;
  text-wrap: balance;
`;

export const Lead = styled.p`
  font-size: var(--fs-lead);
  line-height: 1.45;
  letter-spacing: -0.015em;
  max-width: 34em;
`;

export const Button = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 0 20px;
  border: 0;
  border-radius: var(--radius);
  background: var(--accent);
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition:
    transform 0.18s var(--ease),
    background-color 0.18s ease;

  /* 바깥의 a 글자색(inherit)보다 앞서도록 한 단계 높입니다. */
  && {
    color: var(--accent-ink);
  }

  svg {
    width: 16px;
    height: 16px;
    flex: none;
    transition: transform 0.18s var(--ease);
  }

  &:hover {
    background: #ff7044;
  }

  &:hover svg {
    transform: translateY(2px);
  }

  &:active {
    transform: scale(0.97);
  }

  &&[data-kind='quiet'] {
    background: var(--bg-step);
    color: var(--fg);
  }

  &[data-kind='quiet']:hover {
    background: var(--bg-step2);
  }
`;

/** 밑줄 글 링크 — 새 탭 화살표가 뒤에 붙습니다. */
export const TextLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  font-weight: 500;
  text-decoration: underline;
  text-decoration-thickness: 1.5px;
  text-underline-offset: 5px;
  text-decoration-color: var(--fg-soft);
  transition: text-decoration-color 0.18s ease;

  &:hover {
    text-decoration-color: var(--accent);
  }

  svg {
    width: 14px;
    height: 14px;
    flex: none;
    transition: transform 0.18s var(--ease);
  }

  &:hover svg {
    transform: translate(2px, -2px);
  }
`;
