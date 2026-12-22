// 없는 주소에 내보낼 404.html — index.html 에서 첫 화면 글(#first-paint)과 그 스크립트만 뺍니다.
const fs = require('fs');

const html = fs.readFileSync('build/index.html', 'utf8');
const from = html.indexOf('<div id="first-paint"');
const to = html.indexOf('<div id="root"');
if (from < 0 || to < from)
  throw new Error('build/index.html 에서 #first-paint 를 찾지 못했습니다.');

const note = '<noscript><p style="color:#f4f4f5">페이지를 찾을 수 없습니다</p></noscript>';
const page = (html.slice(0, from) + note + html.slice(to)).replace(
  /<title>[^<]*<\/title>/,
  '<title>페이지를 찾을 수 없습니다 | 채종원 포트폴리오</title>',
);
fs.writeFileSync('build/404.html', page);
