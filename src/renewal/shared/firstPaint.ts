/**
 * public/index.html 에 미리 적어 둔 첫 화면 글을 지웁니다.
 * 같은 화면을 React 가 그린 직후(다음 페인트 전)에 부르므로 바뀌는 것이 보이지 않습니다.
 */
export function removeFirstPaint() {
  document.getElementById('first-paint')?.remove();
}
