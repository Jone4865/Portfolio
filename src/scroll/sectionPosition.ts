/**
 * 풀페이지 섹션의 스크롤 자리 계산 — 섹션 이동 훅과 스크롤 이야기(GSAP)가 같이 씁니다.
 *
 * 섹션은 모두 position: fixed 로 겹쳐 있고, 스크롤 높이만 섹션 수만큼 깔려 있습니다.
 * 섹션 i 의 '제자리'는 i 번째 화면 높이 지점이고(모바일은 문서 흐름 안의 사이드바 아래부터),
 * 보이는 섹션은 제자리와 제자리 사이의 가운데에서 바뀝니다. 그래서 스크롤 이야기는
 * 제자리 앞 반 화면 동안 들어오고, 뒤 반 화면 동안 물러납니다.
 */
export type SectionGeometry = {
  isMobile: boolean;
  /** 모바일에서 문서 흐름 안에 있는 사이드바 높이 */
  sidebarHeight: number;
  /** 한 섹션 높이(= window.innerHeight) */
  vh: number;
  maxSection: number;
};

/** 모바일: 사이드바가 다 지나간 뒤 첫 섹션(히어로)이 시작하는 스크롤 위치 */
export const mobileSectionsTop = (sidebarHeight: number) => sidebarHeight + 100;

/** 섹션이 제자리에 오는 스크롤 위치(px) */
export function sectionRestTop(section: number, g: SectionGeometry): number {
  if (g.isMobile) {
    if (section < 0) return 0;
    return mobileSectionsTop(g.sidebarHeight) + section * g.vh;
  }
  return Math.max(0, section) * g.vh;
}

/** 스크롤 위치에서 보이는 섹션(모바일 사이드바 구간은 -1) */
export function sectionAt(scrollY: number, g: SectionGeometry): number {
  const vh = Math.max(1, g.vh);
  let from = scrollY;
  if (g.isMobile) {
    const top = mobileSectionsTop(g.sidebarHeight);
    if (scrollY < top) return -1;
    from = scrollY - top;
  }
  return Math.min(Math.max(Math.round(from / vh), 0), g.maxSection);
}
