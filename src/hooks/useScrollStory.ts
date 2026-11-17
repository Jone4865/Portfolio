import { useEffect } from 'react';

import { MAIN_CONTENT_ID } from 'constants/layout';

import { setHeroScroll } from '../scroll/heroScroll';
import { sectionRestTop } from '../scroll/sectionPosition';
import { useIdleReady } from './useIdleReady';

type ScrollStoryArgs = {
  isMobile: boolean;
  sidebarHeight: number;
  maxSection: number;
};

const reducedMotion = () =>
  typeof window.matchMedia !== 'function' ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * 스크롤 이야기(GSAP ScrollTrigger)를 첫 화면이 다 그려진 뒤 쉬는 틈에 받아 겁니다.
 * - GSAP 는 이 동적 import 로만 들어와 첫 화면 JS 에 섞이지 않습니다.
 * - 움직임 줄이기 설정(또는 matchMedia 가 없는 환경)이면 받지 않습니다.
 * - 못 받으면 조용히 넘어가 화면은 예전처럼 섹션이 바로 바뀝니다.
 */
export function useScrollStory({ isMobile, sidebarHeight, maxSection }: ScrollStoryArgs) {
  const ready = useIdleReady(true, { delay: 600, timeout: 2000 });

  useEffect(() => {
    if (!ready || reducedMotion()) return;
    // 모바일은 사이드바 높이를 잰 뒤에 겁니다(0이면 섹션 자리가 틀려요).
    if (isMobile && sidebarHeight <= 0) return;
    let cancelled = false;
    let stop: (() => void) | undefined;

    import('../scroll/scrollStory')
      .then(({ startScrollStory }) => {
        const root = document.getElementById(MAIN_CONTENT_ID);
        if (cancelled || !root) return;
        stop = startScrollStory(root, {
          restTop: (section) =>
            sectionRestTop(section, {
              isMobile,
              sidebarHeight,
              vh: window.innerHeight,
              maxSection,
            }),
          onHero: setHeroScroll,
        });
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      stop?.();
    };
  }, [ready, isMobile, sidebarHeight, maxSection]);
}
