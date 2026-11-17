import { useEffect, useRef } from 'react';

/**
 * 맨 아래 진행 막대 — 스크롤 위치를 그대로 옮기는 표시라 라이브러리 없이 scaleX 만 바꿉니다.
 * (예전엔 framer-motion useScroll. 스크롤에 묶인 움직임은 GSAP 몫인데, 막대는 GSAP 를 받기 전에도 맞아야 해서 따로 둡니다.)
 */
export function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    let raf = 0;
    const paint = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return ref;
}
