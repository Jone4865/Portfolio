import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';

// GSAP 는 불러오는 순간 matchMedia 를 쓰므로, 모듈을 부르기 전에 가짜를 깔아 둡니다.
let reduce = false;
window.matchMedia = ((query: string) => ({
  matches: query.includes('no-preference') ? !reduce : query.includes('reduce') ? reduce : false,
  media: query,
  onchange: null,
  addListener: jest.fn(),
  removeListener: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
})) as unknown as typeof window.matchMedia;

// jsdom 엔 scrollTo 가 없어요(ScrollTrigger.refresh 가 자리를 되돌릴 때 불러요).
window.scrollTo = jest.fn() as unknown as typeof window.scrollTo;

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { startScrollStory } = require('./scrollStory') as typeof import('./scrollStory');

function buildPage() {
  const root = document.createElement('main');
  root.innerHTML = `
    <div data-story-section="0">
      <span data-story="line">eyebrow</span><h1 data-story="line">headline</h1>
    </div>
    <div data-story-section="1"><div data-story="card"><span>idx</span><p>intro</p></div></div>
    <div data-story-section="2"><div data-story="card"><header>h</header><p>body</p></div></div>`;
  document.body.appendChild(root);
  return root;
}

const storyNodes = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>('[data-story], [data-story] > *'));

describe('스크롤 이야기', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('제자리가 아닌 섹션 카드는 아래 · 옅은 들어오기 처음 모습이고, 멈추면 인라인 스타일이 하나도 남지 않아요', () => {
    reduce = false;
    const root = buildPage();
    const heroP: number[] = [];
    const stop = startScrollStory(root, {
      restTop: (s) => s * window.innerHeight,
      onHero: (p) => heroP.push(p),
    });

    const card1 = root.querySelector<HTMLElement>('[data-story-section="1"] [data-story="card"]')!;
    expect(card1.style.transform).toMatch(/translate\(0px, \d+px\)|translate3d\(0px, \d+px/);
    expect(Number(card1.style.opacity)).toBeCloseTo(0.55, 2);
    expect(Number((card1.firstElementChild as HTMLElement).style.opacity)).toBeCloseTo(0.2, 2);

    // 맨 위(히어로 제자리)에선 히어로 글줄이 그대로예요.
    root.querySelectorAll<HTMLElement>('[data-story="line"]').forEach((el) => {
      expect(el.style.opacity === '' || Number(el.style.opacity) === 1).toBe(true);
    });

    stop();
    storyNodes(root).forEach((el) => expect(el.getAttribute('style') ?? '').toBe(''));
    expect(heroP[heroP.length - 1]).toBe(0);
  });

  it('움직임 줄이기 설정이면 아무 스타일도 걸지 않아요', () => {
    reduce = true;
    const root = buildPage();
    const stop = startScrollStory(root, { restTop: (s) => s * window.innerHeight });
    storyNodes(root).forEach((el) => expect(el.getAttribute('style') ?? '').toBe(''));
    stop();
  });
});

describe('첫 화면 JS 에 GSAP 가 섞이지 않아요', () => {
  const SRC = join(__dirname, '..');
  const files: string[] = [];
  const walk = (dir: string) => {
    readdirSync(dir).forEach((name) => {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) files.push(p);
    });
  };
  walk(SRC);

  it('gsap 은 스크롤 장면 모듈 두 곳에서만 불러요', () => {
    const users = files.filter((f) => /from ['"]gsap/.test(readFileSync(f, 'utf8')));
    expect(users.map((f) => f.slice(SRC.length + 1)).sort()).toEqual([
      'renewal/variantAB/workScrollScene.ts',
      'scroll/scrollStory.ts',
    ]);
  });

  it('무거운 장면 모듈은 동적 import 로만 들어와요', () => {
    files.forEach((f) => {
      const src = readFileSync(f, 'utf8');
      // 타입만 가져오는 import 는 번들에 남지 않습니다.
      expect(src).not.toMatch(
        /import (?!type)[^;]*from ['"][./a-zA-Z]*(scrollStory|workScrollScene|blocksScene)['"]/,
      );
    });
    const read = (p: string) => readFileSync(join(SRC, p), 'utf8');
    expect(read('hooks/useScrollStory.ts')).toMatch(/import\(['"]\.\.\/scroll\/scrollStory['"]\)/);
    expect(read('renewal/variantAB/WorkScroll.tsx')).toMatch(
      /import\(['"]\.\/workScrollScene['"]\)/,
    );
    expect(read('renewal/variantC/BlocksStage.tsx')).toMatch(/import\(['"]\.\/blocksScene['"]\)/);
  });
});
