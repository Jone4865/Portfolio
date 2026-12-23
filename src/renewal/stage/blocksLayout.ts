/**
 * 3D 장면의 블록 배치 — 관리자 화면 하나(메뉴 · 제목 줄 · 프로젝트 카드 · 정산 표)를 위에서 본 자리.
 * 단위는 장면의 길이이고 가운데가 (0, 0) 입니다. three 를 쓰지 않아 정적 판(BlocksFallback)도 같이 읽습니다.
 */
export type BlockTone = 'card' | 'dark' | 'light' | 'accent';

export type BlockSpec = {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  tone: BlockTone;
  label?: string;
  sub?: string;
  center?: boolean;
  /** 프로젝트 카드면 그 순서 */
  card?: number;
};

export type BlockCard = { title: string; date: string };
export type BlockPlan = { w: number; d: number; blocks: BlockSpec[] };

const NAV = ['인사', '문서', '전자계약', '전자결재', '정산'];
/** 표에 적는 예시 — 첫 화면 작업 패널의 정산 목록과 같은 줄입니다. */
const ROWS = [
  ['문서 템플릿 추가 개발', '3,300,000', '청구'],
  ['전자결재 연동 개발', '4,400,000', '입금'],
  ['서버 점검 정기 계약', '880,000', '지연'],
];
const GAP = 0.26;

type Cell = Omit<BlockSpec, 'x' | 'z' | 'w' | 'd'>;

export function blockLayout(cards: BlockCard[], portrait: boolean): BlockPlan {
  const w = portrait ? 7.6 : 13.4;
  const d = portrait ? 11.6 : 9.5;
  const blocks: BlockSpec[] = [];
  /** 왼쪽 위 모서리(판의 왼쪽 위가 0, 0)로 놓습니다. */
  const put = (left: number, top: number, bw: number, bd: number, cell: Cell) =>
    blocks.push({ x: left + bw / 2 - w / 2, z: top + bd / 2 - d / 2, w: bw, d: bd, ...cell });

  const pad = 0.5;
  let left = pad;
  if (!portrait) {
    put(left, pad, 2.3, 0.8, { h: 0.34, tone: 'light', label: '관리자' });
    NAV.forEach((label, i) =>
      put(left, pad + 1.3 + i * 0.92, 2.3, 0.68, {
        h: 0.26,
        tone: i === NAV.length - 1 ? 'light' : 'dark',
        label,
      }),
    );
    put(left, d - pad - 0.9, 0.9, 0.9, { h: 0.3, tone: 'dark' });
    put(left + 1.16, d - pad - 0.9, 1.14, 0.9, { h: 0.2, tone: 'dark' });
    left += 2.3 + 0.42;
  }
  const inner = w - pad - left;

  // 제목 줄
  const btn = portrait ? 2.2 : 2.5;
  put(left, pad, portrait ? inner - btn - GAP : 3.1, 0.8, {
    h: 0.34,
    tone: 'light',
    label: '프로젝트',
  });
  if (!portrait)
    put(left + 3.1 + GAP, pad, inner - 3.1 - btn - GAP * 2, 0.8, {
      h: 0.2,
      tone: 'dark',
      label: '검색',
    });
  put(w - pad - btn, pad, btn, 0.8, {
    h: 0.4,
    tone: 'accent',
    label: '엑셀 다운로드',
    center: true,
  });

  // 프로젝트 카드
  const cols = portrait ? 2 : 3;
  const cw = (inner - GAP * (cols - 1)) / cols;
  const cd = portrait ? 1.95 : 1.9;
  const top = pad + 0.8 + 0.42;
  cards.forEach((c, i) =>
    put(left + (i % cols) * (cw + GAP), top + Math.floor(i / cols) * (cd + GAP), cw, cd, {
      h: 0.5,
      tone: 'card',
      label: c.title,
      sub: c.date,
      card: i,
    }),
  );

  // 정산 표
  const tableTop = top + Math.ceil(cards.length / cols) * (cd + GAP) + 0.16;
  const rd = 0.68;
  const [money, state] = portrait ? [1.7, 1.05] : [2.1, 1.3];
  ROWS.forEach(([name, amount, status], i) => {
    const y = tableTop + i * (rd + 0.2);
    if (y + rd > d - 0.3) return;
    put(left, y, inner - money - state - GAP * 2, rd, { h: 0.22, tone: 'dark', label: name });
    put(w - pad - state - GAP - money, y, money, rd, { h: 0.22, tone: 'dark', label: amount });
    put(w - pad - state, y, state, rd, {
      h: 0.28,
      tone: status === '지연' ? 'accent' : 'light',
      label: status,
      center: true,
    });
  });
  return { w, d, blocks };
}
