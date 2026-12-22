import { useEffect } from 'react';

/**
 * 주소에 자리표(#work-saleser, #contact …)가 붙어 들어왔을 때 그 자리로 보냅니다.
 * 판을 늦게 받아서(lazy) 브라우저가 찾을 때는 아직 요소가 없으므로, 판이 그려진 뒤 한 번 다시 찾습니다.
 */
export default function HashLanding() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    // 새로 고침으로 되돌아온 스크롤 자리는 건드리지 않습니다.
    if (!id || window.scrollY > 0) return;
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ block: 'start', behavior: 'instant' });
    // 판 A 는 고른 프로젝트만 그리므로 목록이 직접 처리하게 넘깁니다.
    else window.dispatchEvent(new Event('hashchange'));
  }, []);
  return null;
}
