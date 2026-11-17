import { mobileSectionsTop, sectionAt, sectionRestTop } from './sectionPosition';

const desktop = { isMobile: false, sidebarHeight: 0, vh: 800, maxSection: 9 };
const mobile = { isMobile: true, sidebarHeight: 1200, vh: 800, maxSection: 9 };

describe('섹션 자리 계산', () => {
  it('데스크톱 제자리는 화면 높이의 배수예요', () => {
    expect(sectionRestTop(0, desktop)).toBe(0);
    expect(sectionRestTop(3, desktop)).toBe(2400);
  });

  it('모바일은 사이드바 아래부터 섹션이 시작하고, 사이드바 구간은 0이에요', () => {
    expect(mobileSectionsTop(1200)).toBe(1300);
    expect(sectionRestTop(-1, mobile)).toBe(0);
    expect(sectionRestTop(0, mobile)).toBe(1300);
    expect(sectionRestTop(2, mobile)).toBe(2900);
  });

  it('보이는 섹션은 제자리 사이 가운데에서 바뀌어요', () => {
    expect(sectionAt(0, desktop)).toBe(0);
    expect(sectionAt(399, desktop)).toBe(0);
    expect(sectionAt(400, desktop)).toBe(1);
    expect(sectionAt(1199, desktop)).toBe(1);
    expect(sectionAt(1200, desktop)).toBe(2);
    expect(sectionAt(99999, desktop)).toBe(9);
  });

  it('모바일은 사이드바를 다 지나기 전엔 -1, 지난 뒤엔 같은 규칙이에요', () => {
    expect(sectionAt(1299, mobile)).toBe(-1);
    expect(sectionAt(1300, mobile)).toBe(0);
    expect(sectionAt(1699, mobile)).toBe(0);
    expect(sectionAt(1700, mobile)).toBe(1);
  });

  it('제자리마다 그 섹션이 보여요', () => {
    for (let s = 0; s <= 9; s += 1) {
      expect(sectionAt(sectionRestTop(s, desktop), desktop)).toBe(s);
      expect(sectionAt(sectionRestTop(s, mobile), mobile)).toBe(s);
    }
  });
});
