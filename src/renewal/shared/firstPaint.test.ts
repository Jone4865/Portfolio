import { readFileSync } from 'fs';
import { join } from 'path';

import { hero, navLinks, profile } from '../content';

const squash = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

/** index.html 의 첫 화면 글은 손으로 적어 둔 것이라, 원본 문구가 바뀌면 여기서 걸립니다. */
describe('first paint markup', () => {
  const html = readFileSync(join(process.cwd(), 'public/index.html'), 'utf8');
  const root = new DOMParser().parseFromString(html, 'text/html').getElementById('first-paint');

  it('has the same copy as the playground hero', () => {
    const lines = Array.from(root?.querySelectorAll('h1 span') ?? []).map((s) => s.textContent);
    expect(lines).toEqual([...hero.titleLines]);
    expect(squash(root?.querySelector('.fp-intro > p')?.textContent)).toBe(hero.lead);
    const links = Array.from(root?.querySelectorAll('nav a') ?? []).map((a) => ({
      href: a.getAttribute('href'),
      label: a.textContent,
    }));
    expect(links).toEqual([...navLinks]);
  });

  it('has the same contact links', () => {
    const ways = Array.from(root?.querySelectorAll('.fp-ways a') ?? []);
    expect(ways.map((a) => a.textContent)).toEqual([profile.email, profile.phone]);
    expect(ways.map((a) => a.getAttribute('href'))).toEqual([
      `mailto:${profile.email}`,
      profile.phoneTel,
    ]);
  });
});
