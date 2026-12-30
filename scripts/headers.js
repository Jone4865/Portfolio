// 보안 머리말 — 빌드된 HTML 의 인라인 스크립트 해시를 세어 build/_headers 끝에 CSP 를 붙입니다.
// index.html 의 인라인 스크립트나 onload 를 고쳐도 빌드 때마다 다시 세므로 따로 맞출 것이 없습니다. 바깥 주소를 새로 쓰면 아래 목록에 더합니다.
const fs = require('fs');
const crypto = require('crypto');

const sha = (text) => `'sha256-${crypto.createHash('sha256').update(text).digest('base64')}'`;
const hashes = new Set();
let handlers = false;
for (const file of ['build/index.html', 'build/404.html', 'build/v2/index.html']) {
  const html = fs.readFileSync(file, 'utf8');
  for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) hashes.add(sha(code));
  // 글꼴 CSS 를 늦게 켜는 <link onload='…'>
  for (const [, , code] of html.matchAll(/<link[^>]*?\sonload=(["'])(.*?)\1/g)) {
    hashes.add(sha(code));
    handlers = true;
  }
}

const csp = [
  "default-src 'self'",
  `script-src 'self' ${handlers ? "'unsafe-hashes' " : ''}${[...hashes].join(' ')}`,
  "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://fonts.googleapis.com",
  "font-src 'self' data: https://cdn.jsdelivr.net https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://cdn.pixabay.com",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

fs.appendFileSync(
  'build/_headers',
  `\n/*\n  Content-Security-Policy: ${csp}\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff\n`,
);
