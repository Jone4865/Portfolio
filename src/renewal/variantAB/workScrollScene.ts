/**
 * 판 AB 의 프로젝트 스크롤 장면 — GSAP ScrollTrigger.
 *
 * - 이 모듈은 WorkScroll 이 동적으로 받습니다(첫 화면 JS 에 섞이지 않음). 못 받으면 프로젝트는 평범한 긴 목록 그대로입니다.
 * - pin: 무대가 화면에 붙어 있는 동안(position: sticky) 스크롤이 프로젝트를 하나씩 넘깁니다.
 *   한 프로젝트 안에서는 화면 그림이 층으로 벌어지고, 층이 하나씩 짚이면서 짝이 되는 '한 일' 줄이 같이 켜집니다.
 * - flow: 좁거나 낮은 화면. 목록은 그대로 두고, 그림이 화면 가운데로 올 때 층으로 벌어지기만 합니다.
 * - 움직이는 값은 transform · opacity 와, 그림이 transform 에 쓰는 --tilt · --lift 뿐입니다.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
// 휴대폰 주소창이 들어가고 나올 때마다 다시 재지 않습니다.
ScrollTrigger.config({ ignoreMobileResize: true });

export type WorkScrollMode = 'pin' | 'flow';

export type WorkScrollOptions = {
  /** 지금 보이는 프로젝트와 짚인 경험 줄 */
  onStep: (index: number, exp: number | null) => void;
};

/** 프로젝트 하나에 쓰는 스크롤 길이 — 화면 높이의 70% */
export const SEGMENT_VH = 0.7;
/** 스크롤을 살짝 늦게 따라가 휠 한 칸의 끊김을 메웁니다(초). */
const SCRUB = 0.5;

// 한 프로젝트(길이 1) 안의 시간표
const ENTER = [-0.04, 0.08];
const OPEN = [0.12, 0.46];
const POINT = [0.46, 0.82];
const EXIT = [0.84, 0.96];

const expsOf = (item: Element) =>
  Array.from(item.querySelectorAll<HTMLElement>('.ps-layer[data-exp]')).map((l) =>
    Number(l.dataset.exp),
  );

function pinScene(wrap: HTMLElement, o: WorkScrollOptions) {
  const items = gsap.utils.toArray<HTMLElement>('.item', wrap);
  const n = items.length;
  const exps = items.map(expsOf);
  wrap.style.setProperty('--n', String(n));
  wrap.setAttribute('data-mode', 'pin');

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: wrap,
      start: 'top top',
      end: 'bottom bottom',
      scrub: SCRUB,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const t = Math.min(n - 0.0001, Math.max(0, self.progress * n));
        const i = Math.floor(t);
        const local = t - i;
        let exp: number | null = null;
        const list = exps[i];
        if (list.length && local >= POINT[0] && local < POINT[1]) {
          const k = Math.floor(((local - POINT[0]) / (POINT[1] - POINT[0])) * list.length);
          exp = list[Math.min(list.length - 1, k)];
        }
        o.onStep(i, exp);
      },
    },
  });

  items.forEach((item, i) => {
    const text = item.querySelectorAll('.info, .tech, .exp');
    const pic = item.querySelector('.pic');
    const screen = item.querySelector('[data-ui]');
    const parts = [pic, ...Array.from(text)];

    if (i > 0) {
      tl.fromTo(
        item,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: ENTER[1] - ENTER[0] },
        i + ENTER[0],
      );
      tl.fromTo(
        parts,
        { y: 36 },
        { y: 0, duration: ENTER[1] - ENTER[0], ease: 'power2.out', stagger: 0.012 },
        i + ENTER[0],
      );
    }
    if (screen) {
      tl.fromTo(
        screen,
        { '--tilt': 0, '--lift': 0 },
        { '--tilt': 1, '--lift': 1, duration: OPEN[1] - OPEN[0], ease: 'power2.inOut' },
        i + OPEN[0],
      );
    }
    if (i < n - 1) {
      tl.to(item, { autoAlpha: 0, duration: EXIT[1] - EXIT[0] }, i + EXIT[0]);
      tl.to(
        parts,
        { y: -36, duration: EXIT[1] - EXIT[0], ease: 'power2.in', stagger: 0.012 },
        i + EXIT[0],
      );
    }
  });
  // 마지막 프로젝트 뒤로도 시간표 길이를 프로젝트 수에 맞춥니다.
  tl.set({}, {}, n);

  return () => {
    tl.scrollTrigger?.kill();
    tl.kill();
    gsap.set(wrap.querySelectorAll('.item, .pic, .info, .tech, .exp, [data-ui]'), {
      clearProps: 'all',
    });
    wrap.removeAttribute('data-mode');
    wrap.style.removeProperty('--n');
  };
}

function flowScene(wrap: HTMLElement) {
  const screens = gsap.utils.toArray<HTMLElement>('.item [data-ui]', wrap);
  const tweens = screens.map((screen) =>
    gsap.fromTo(
      screen,
      { '--tilt': 0, '--lift': 0 },
      {
        '--tilt': 1,
        '--lift': 1,
        ease: 'power1.inOut',
        scrollTrigger: {
          trigger: screen,
          start: 'top 82%',
          end: 'center 46%',
          scrub: SCRUB,
        },
      },
    ),
  );
  return () => {
    tweens.forEach((t) => {
      t.scrollTrigger?.kill();
      t.kill();
    });
    gsap.set(screens, { clearProps: 'all' });
  };
}

/** 장면을 겁니다. 돌려준 함수는 장면을 걷고 넣었던 인라인 값을 다 지웁니다. */
export function startWorkScroll(wrap: HTMLElement, mode: WorkScrollMode, o: WorkScrollOptions) {
  const stop = mode === 'pin' ? pinScene(wrap, o) : flowScene(wrap);
  ScrollTrigger.refresh();
  return stop;
}

/** pin 장면에서 i 번째 프로젝트가 벌어져 보이는 스크롤 위치(px) */
export function pinScrollTop(wrap: HTMLElement, index: number) {
  const top = wrap.getBoundingClientRect().top + window.scrollY;
  return Math.round(top + (index + 0.5) * SEGMENT_VH * window.innerHeight);
}
