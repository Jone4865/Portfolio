import { useEffect } from 'react';

/** 접힌 프로젝트로 가는 길이면 펼칩니다. 자리표(li)는 늘 보이므로 스크롤 위치는 그대로 맞습니다. */
export function revealAnchor(id: string) {
  const fold = document.getElementById(id)?.querySelector('details');
  if (fold) fold.open = true;
}

/** 처음 들어올 때, 주소의 자리표가 바뀔 때, 같은 자리표 링크를 다시 누를 때 펼칩니다. */
export function useRevealAnchors() {
  useEffect(() => {
    const fromHash = () => revealAnchor(window.location.hash.slice(1));
    const fromClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href^="#work-"]');
      if (link) revealAnchor((link.getAttribute('href') ?? '').slice(1));
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    document.addEventListener('click', fromClick, true);
    return () => {
      window.removeEventListener('hashchange', fromHash);
      document.removeEventListener('click', fromClick, true);
    };
  }, []);
}
