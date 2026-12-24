import { useEffect } from 'react';

/**
 * 주소에 자리표(#work-saleser, #contact …)가 붙어 들어왔을 때 그 자리로 보냅니다.
 * 브라우저가 찾을 때는 아직 요소가 없으므로, 화면이 그려진 뒤 한 번 다시 찾습니다.
 */
export default function HashLanding() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    // 새로 고침으로 되돌아온 스크롤 자리는 건드리지 않습니다.
    if (!id || window.scrollY > 0) return;
    document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, []);
  return null;
}
