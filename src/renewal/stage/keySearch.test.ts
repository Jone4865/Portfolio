import { readFileSync } from 'fs';
import { join } from 'path';

import { workItems } from '../content';

import { compose, dropLast, findProjects, jamoAt, toKeys } from './keySearch';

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

  it('gathers loose jamo into syllables and leaves finished text alone', () => {
    expect(compose('ㅂㅏㅇㅂㅐㅅㅏ')).toBe('방배사');
    expect(compose('ㅂㅏㅇ배사')).toBe('방배사');
    expect(compose('ㄱㅏㅂㅅㅇㅣ')).toBe('값이');
    expect(compose('ㄱㅏㅂㅅㅣ')).toBe('갑시');
    expect(compose('ㅇㅗㅏㄴㄹㅛ')).toBe('완료');
    expect(compose('ㅂㅂㅅ')).toBe('ㅂㅂㅅ');
    expect(compose('방배사 CMS ㅋㅋ')).toBe('방배사 CMS ㅋㅋ');
    expect(compose('vue 3')).toBe('vue 3');
    ['전자결재', '없어', '닭갈비', '의사', '방ㅂ'].forEach((t) => expect(compose(t)).toBe(t));
  });

  it('deletes one jamo at a time', () => {
    expect(dropLast('방')).toBe('바');
    expect(dropLast('바')).toBe('ㅂ');
    expect(dropLast('ㅂ')).toBe('');
    expect(dropLast('값')).toBe('갑');
    expect(dropLast('vue')).toBe('vu');
    expect(dropLast('')).toBe('');
  });

  it('maps a key to the jamo printed on it', () => {
    expect(jamoAt('q')).toBe('ㅂ');
    expect(jamoAt('k')).toBe('ㅏ');
    expect(jamoAt('1')).toBe('1');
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
