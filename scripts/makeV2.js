// 유리 창 버전(/v2/)의 index.html — index.html 에서 첫 화면 글(#first-paint)을 빼고 바탕을 밝게 바꿉니다.
// 제목 · 설명 · canonical · og 는 기본 버전 것을 그대로 둡니다.
const fs = require('fs');

const html = fs.readFileSync('build/index.html', 'utf8');

function swap(text, from, to) {
  if (!text.includes(from))
    throw new Error(`build/index.html 에서 ${from} 을(를) 찾지 못했습니다.`);
  return text.replace(from, to);
}

const from = html.indexOf('<div id="first-paint"');
const to = html.indexOf('<div id="root"');
if (from < 0 || to < from)
  throw new Error('build/index.html 에서 #first-paint 를 찾지 못했습니다.');

const note =
  '<noscript><p>이 버전은 자바스크립트를 켜야 보입니다. <a href="/">기본 버전 보기</a></p></noscript>';
let page = html.slice(0, from) + note + html.slice(to);
page = swap(page, 'html{background:#0b0b0c', 'html{background:#eceff0');
page = swap(page, 'name="theme-color" content="#0a0a0b"', 'name="theme-color" content="#eceff0"');

fs.mkdirSync('build/v2', { recursive: true });
fs.writeFileSync('build/v2/index.html', page);
