const HREF =
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap';

/** 명령 팔레트 · 시험 페이지(/test) · 404 만 쓰는 글꼴 — 첫 페이지에서는 받지 않고 쓸 때 한 번 붙입니다. */
export function loadLegacyFonts() {
  if (document.querySelector('link[data-legacy-fonts]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = HREF;
  link.setAttribute('data-legacy-fonts', '');
  document.head.appendChild(link);
}
