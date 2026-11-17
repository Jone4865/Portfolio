/**
 * 스크롤 이야기 — GSAP ScrollTrigger 로 섹션 사이를 스크롤에 묶어 잇습니다.
 *
 * - 이 모듈은 첫 화면 JS 에 들어가지 않습니다. 페이지가 다 뜬 뒤 쉬는 틈에 useScrollStory 가 동적으로 받습니다.
 *   못 받으면 아무것도 하지 않으므로 화면은 예전 그대로(미리 숨겨 두는 스타일 없음)입니다.
 * - 움직임 줄이기 설정이면 받지 않고, 도중에 켜지면 matchMedia 가 되돌려 인라인 스타일을 다 지웁니다.
 * - GSAP 는 스크롤에 묶인 것만 맡습니다: 히어로 글줄 · 카드 틀 · 카드 안 덩어리의 위치와 투명도, 3D 카메라 · 빛에 넘길 값.
 *   마운트 · 누름 반응(whileHover · whileTap, 사이드바 펼침)은 Motion 이 맡고, 둘이 같은 요소를 움직이지 않습니다.
 *
 * 섹션 i 는 제자리 앞 반 화면 동안 아래에서 올라오며 글이 위에서부터 차례로 짙어지고,
 * 제자리 ±0.1 화면은 그대로 머물고, 뒤 반 화면 동안 위로 물러나며 글이 위에서부터 옅어집니다.
 * 보이는 섹션은 반 화면 지점에서 바뀌므로(sectionAt) 앞 섹션이 물러나는 끝과 다음 섹션이 들어오는 처음이 맞닿습니다.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
// 휴대폰 주소창이 들어가고 나올 때마다 다시 재지 않습니다(섹션 높이는 innerHeight 기준이라 흔들림만 생김).
ScrollTrigger.config({ ignoreMobileResize: true });

export type ScrollStoryOptions = {
  /** 섹션 i 가 제자리에 오는 스크롤 위치(px) */
  restTop: (section: number) => number;
  /** 히어로가 물러난 정도 0..1 — 3D 키보드의 카메라 · 빛에 넘깁니다. */
  onHero?: (p: number) => void;
};

/** 스크롤을 살짝 늦게 따라가 휠 한 칸의 끊김을 메웁니다(초). */
const SCRUB = 0.4;
/** 머무르기 전후로 움직이는 거리 — 화면 높이의 7% */
const shift = () => Math.round(window.innerHeight * 0.07);
const half = () => window.innerHeight * 0.5;
/** 다 물러났을 때 카드 틀 · 글 덩어리의 투명도 */
const CARD_FADE = 0.55;
const PART_FADE = 0.2;

function heroScene(section: HTMLElement, o: ScrollStoryOptions) {
  const lines = gsap.utils.toArray<HTMLElement>('[data-story="line"]', section);
  const look = { p: 0 };
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      start: () => o.restTop(0),
      end: () => o.restTop(0) + half(),
      scrub: SCRUB,
      invalidateOnRefresh: true,
    },
  });
  if (lines.length) {
    tl.fromTo(
      lines,
      { y: 0, opacity: 1 },
      {
        y: () => -Math.round(shift() * 1.3),
        opacity: 0.15,
        ease: 'power1.in',
        duration: 0.7,
        stagger: 0.1,
        immediateRender: false,
      },
      0,
    );
  }
  tl.fromTo(
    look,
    { p: 0 },
    { p: 1, duration: 1, immediateRender: false, onUpdate: () => o.onHero?.(look.p) },
    0,
  );
}

function cardScene(section: HTMLElement, i: number, last: boolean, o: ScrollStoryOptions) {
  const card = section.querySelector<HTMLElement>('[data-story="card"]');
  if (!card) return;
  const parts = Array.from(card.children) as HTMLElement[];
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      start: () => o.restTop(i) - half(),
      end: () => o.restTop(i) + (last ? 0 : half()),
      scrub: SCRUB,
      invalidateOnRefresh: true,
    },
  });

  // 들어오기: 0 → 0.8
  tl.fromTo(
    card,
    { y: () => shift(), opacity: CARD_FADE },
    { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' },
    0,
  );
  if (parts.length) {
    tl.fromTo(
      parts,
      { opacity: PART_FADE },
      { opacity: 1, duration: 0.5, ease: 'power1.out', stagger: { amount: 0.3 } },
      0,
    );
  }

  if (last) {
    // 마지막 섹션은 물러날 곳이 없어 들어온 뒤 그대로 머뭅니다.
    tl.to({}, { duration: 0.2 }, 0.8);
    return;
  }

  // 머무르기 0.8 → 1.2, 물러나기 1.2 → 2.0
  tl.fromTo(
    card,
    { y: 0, opacity: 1 },
    {
      y: () => -shift(),
      opacity: CARD_FADE,
      duration: 0.8,
      ease: 'power2.in',
      immediateRender: false,
    },
    1.2,
  );
  if (parts.length) {
    tl.fromTo(
      parts,
      { opacity: 1 },
      {
        opacity: PART_FADE,
        duration: 0.5,
        ease: 'power1.in',
        stagger: { amount: 0.3 },
        immediateRender: false,
      },
      1.2,
    );
  }
}

/**
 * root 안의 [data-story-section="i"] 섹션마다 스크롤 장면을 겁니다.
 * 돌려준 함수를 부르면 ScrollTrigger 를 다 끄고 인라인 스타일을 처음대로 되돌립니다.
 */
export function startScrollStory(root: HTMLElement, o: ScrollStoryOptions): () => void {
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const sections = gsap.utils
      .toArray<HTMLElement>('[data-story-section]', root)
      .map((el) => ({ el, i: Number(el.dataset.storySection) }))
      .filter((s) => Number.isFinite(s.i))
      .sort((a, b) => a.i - b.i);
    const lastIndex = sections.length ? sections[sections.length - 1].i : 0;

    sections.forEach(({ el, i }) => {
      if (i === 0) heroScene(el, o);
      else cardScene(el, i, i === lastIndex, o);
    });
    ScrollTrigger.refresh();

    return () => o.onHero?.(0);
  });
  return () => mm.revert();
}
