import { workItems } from '../content';
import type { WorkItem } from '../content';

/**
 * 첫 화면 키보드로 프로젝트를 찾는 규칙.
 * 한글도 자판에서 누르는 키(두벌식)로 바꿔 비교하므로 한/영 상태와 상관없이 찾습니다.
 * 예: 'ㅂㅂㅅ' = 'qqt' → 방배사, 'ㅍㅕㄷ' = 'vue' → Vue 를 쓴 프로젝트
 */
const CHO = ['r', 'R', 's', 'e', 'E', 'f', 'a', 'q', 'Q', 't', 'T', 'd', 'w', 'W', 'c', 'z', 'x', 'v', 'g']; // prettier-ignore
const JUNG = ['k', 'o', 'i', 'O', 'j', 'p', 'u', 'P', 'h', 'hk', 'ho', 'hl', 'y', 'n', 'nj', 'np', 'nl', 'b', 'm', 'ml', 'l']; // prettier-ignore
const JONG = ['', 'r', 'R', 'rt', 's', 'sw', 'sg', 'e', 'f', 'fr', 'fa', 'fq', 'ft', 'fx', 'fv', 'fg', 'a', 'q', 'qt', 't', 'T', 'd', 'w', 'c', 'z', 'x', 'v', 'g']; // prettier-ignore
/** 호환 자모 ㄱ(0x3131) ~ ㅣ(0x3163) */
const JAMO = ['r', 'R', 'rt', 's', 'sw', 'sg', 'e', 'E', 'f', 'fr', 'fa', 'fq', 'ft', 'fx', 'fv', 'fg', 'a', 'q', 'Q', 'qt', 't', 'T', 'd', 'w', 'W', 'c', 'z', 'x', 'v', 'g', ...JUNG]; // prettier-ignore

/** 글자를 자판 키(영문 소문자 · 숫자)로 바꿉니다. 나머지 기호와 빈칸은 버립니다. */
export function toKeys(text: string) {
  let out = '';
  for (const ch of text.normalize('NFC')) {
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const n = code - 0xac00;
      out += CHO[Math.floor(n / 588)] + JUNG[Math.floor((n % 588) / 28)] + JONG[n % 28];
    } else if (code >= 0x3131 && code <= 0x3163) out += JAMO[code - 0x3131];
    else if (/[a-z0-9]/i.test(ch)) out += ch;
  }
  return out.toLowerCase();
}

/** 한글 글자마다 첫소리만 — '방배사' → 'qqt' */
const initials = (text: string) =>
  toKeys(
    Array.from(text.replace(/\s+/g, ''))
      .map((ch) => {
        const n = ch.charCodeAt(0) - 0xac00;
        return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : ch;
      })
      .join(''),
  );

const words = (text: string) => text.split(/[^0-9A-Za-z가-힣]+/).filter(Boolean);

type Entry = { title: string; near: string[]; far: string[] };

function indexOf({ project }: WorkItem): Entry {
  const near = [project.title, ...words(project.title), project.key, ...project.stack.map((s) => s.name)]; // prettier-ignore
  return {
    title: toKeys(project.title),
    near: [...near.map(toKeys), initials(project.title)],
    far: words([project.subTitle, ...project.experience].join(' ')).map(toKeys),
  };
}

const index = workItems.map(indexOf);
/** 짧은 글자로 한 일의 낱말까지 뒤지면 거의 다 걸려서, 이만큼 쳤을 때부터 봅니다. */
const FAR_FROM = 3;

/** 맞는 프로젝트의 순서 목록 — 이름과 기술이 먼저, 한 일의 낱말이 다음입니다. 빈 글자면 null */
export function findProjects(query: string): number[] | null {
  const q = toKeys(query);
  if (!q) return null;
  const near: number[] = [];
  const far: number[] = [];
  index.forEach((e, i) => {
    if (e.near.some((t) => t.startsWith(q)) || (q.length > 1 && e.title.includes(q))) near.push(i);
    else if (q.length >= FAR_FROM && e.far.some((t) => t.startsWith(q))) far.push(i);
  });
  return [...near, ...far];
}
