import { useEffect } from 'react';
import type { CSSProperties, RefObject } from 'react';

/** 같은 묶음 안에서 n 번째로 들어오게 하는 지연 값 */
export const delay = (n: number) => ({ '--d': n }) as CSSProperties;

/**
 * [data-reveal] 요소가 화면에 들어올 때 한 번 올라오게 합니다.
 * 숨기는 스타일은 이 훅이 data-reveal-on 을 붙인 뒤에만 적용되므로,
 * 스크립트가 돌지 않거나 움직임 줄이기 설정이면 처음부터 다 보입니다.
 */
export function useReveal(rootRef: RefObject<HTMLElement>, key: string) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    root.setAttribute('data-reveal-on', '');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );

    // 판마다 섹션이 늦게 붙으므로(lazy) 새로 생긴 요소도 지켜봅니다.
    const seen = new WeakSet<Element>();
    const scan = () => {
      Array.from(root.querySelectorAll('[data-reveal]')).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
      root.removeAttribute('data-reveal-on');
    };
  }, [rootRef, key]);
}
