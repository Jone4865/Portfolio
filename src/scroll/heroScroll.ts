/**
 * 히어로가 스크롤로 물러난 정도(0 제자리 … 1 다 물러남)를 3D 키보드에 넘기는 작은 통로.
 * 값은 늦게 받는 스크롤 이야기(GSAP)가 쓰고, 키보드 무대가 듣습니다. 이 파일엔 GSAP 가 없습니다.
 */
type Listener = (p: number) => void;

const listeners = new Set<Listener>();
let current = 0;

export function setHeroScroll(p: number) {
  const next = Math.min(1, Math.max(0, p));
  if (next === current) return;
  current = next;
  listeners.forEach((l) => l(next));
}

export const getHeroScroll = () => current;

export function onHeroScroll(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
