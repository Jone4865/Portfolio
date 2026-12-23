import { readFileSync } from 'fs';
import { join } from 'path';

import { workItems } from '../content';

import { findProjects, toKeys } from './keySearch';

const titles = (q: string) => (findProjects(q) ?? []).map((i) => workItems[i].project.title);

describe('keyboard search', () => {
  it('turns Hangul into the keys that type it', () => {
    expect(toKeys('방배사')).toBe('qkdqotk');
    expect(toKeys('ㅂㅂㅅ')).toBe('qqt');
    expect(toKeys('ㅍㅕㄷ')).toBe('vue');
    expect(toKeys('Next.js')).toBe('nextjs');
  });

  it('finds projects by name, initials and tech in either input mode', () => {
    expect(titles('ㅂㅂㅅ')).toEqual(['방배사', '방배사 CMS']);
    expect(titles('qqt')).toEqual(titles('ㅂㅂㅅ'));
    expect(titles('방배')).toEqual(titles('ㅂㅂㅅ'));
    expect(titles('vue')).toEqual(titles('ㅍㅕㄷ'));
    titles('vue').forEach((t) => {
      const item = workItems.find((w) => w.project.title === t);
      expect(item?.project.stack.some((s) => s.name.startsWith('Vue'))).toBe(true);
    });
  });

  it('tells an empty query from one without a match', () => {
    expect(findProjects('  ')).toBeNull();
    expect(findProjects('zzzz')).toEqual([]);
  });

  // three 는 첫 화면이 그려진 뒤에 받아야 하므로 장면 파일만 정적으로 부릅니다.
  it('keeps three out of the main bundle', () => {
    const stage = readFileSync(join(__dirname, 'BlocksStage.tsx'), 'utf8');
    expect(stage).toContain("import('./blocksScene')");
    expect(stage).not.toMatch(/^import (?!type).*blocksScene'/m);
    expect(stage).not.toMatch(/from 'three'/);
  });
});
