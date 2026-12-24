/**
 * 첫 화면 3D 의 배치 — 업무 화면 하나(메뉴 · 검색 칸 · 프로젝트 카드)와 그 앞의 키보드를 위에서 본 자리.
 * 단위는 장면의 길이이고 가운데가 (0, 0) 입니다. three 를 쓰지 않아 정적 판(BlocksFallback)도 같이 읽습니다.
 */
export type BlockTone = 'card' | 'dark' | 'light' | 'accent';

type Rect = { x: number; z: number; w: number; d: number };

export type BlockSpec = Rect & {
  h: number;
  tone: BlockTone;
  label?: string;
  sub?: string;
  center?: boolean;
  /** 프로젝트 카드면 그 순서 */
  card?: number;
  /** 친 글자가 적히는 칸 */
  search?: boolean;
};

export type KeySpec = Rect & {
  /** KeyboardEvent.code */
  code: string;
  label: string;
  /** 한글 자모(글자 키만) */
  sub?: string;
  tone: 'dark' | 'accent' | 'mod';
};

export type BlockCard = { title: string; date: string };
export type BlockPlan = {
  w: number;
  d: number;
  /** 바닥판 — 화면과 키보드 */
  plates: Rect[];
  blocks: BlockSpec[];
  keys: KeySpec[];
};

const NAV = ['인사', '문서', '전자계약', '전자결재', '정산'];
const GAP = 0.26;
const KEY_GAP = 0.1;

const LETTERS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const JAMO = ['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ', 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ', 'ㅋㅌㅊㅍㅠㅜㅡ'];

type Cap = Pick<KeySpec, 'code' | 'label' | 'sub' | 'tone'> & { u: number };

const letters = (row: number): Cap[] =>
  LETTERS[row].split('').map((ch, i) => ({
    code: `Key${ch.toUpperCase()}`,
    label: ch.toUpperCase(),
    sub: JAMO[row][i],
    tone: 'dark',
    u: 1,
  }));
const mod = (label: string, code: string, u: number, tone: Cap['tone'] = 'mod'): Cap => ({
  label,
  code,
  u,
  tone,
});

/** 넓은 화면은 실제 키보드의 아래 네 줄, 휴대폰은 휴대폰 자판 배열입니다. */
function keyRows(portrait: boolean): Cap[][] {
  if (portrait) {
    return [
      letters(0),
      letters(1),
      [mod('지움', 'Escape', 1.5), ...letters(2), mod('⌫', 'Backspace', 1.5)],
      [
        mod('한/영', 'AltRight', 1.6),
        mod('', 'Space', 5, 'dark'),
        mod('enter', 'Enter', 3.4, 'accent'),
      ],
    ];
  }
  return [
    [mod('tab', 'Tab', 1.25), ...letters(0), mod('⌫', 'Backspace', 1.75)],
    [mod('caps', 'CapsLock', 1.5), ...letters(1), mod('enter', 'Enter', 2.5, 'accent')],
    [
      mod('shift', 'ShiftLeft', 2),
      ...letters(2),
      mod(',', 'Comma', 1),
      mod('.', 'Period', 1),
      mod('shift', 'ShiftRight', 2),
    ],
    [
      mod('esc', 'Escape', 1.5),
      mod('ctrl', 'ControlLeft', 1.25),
      mod('alt', 'AltLeft', 1.25),
      mod('', 'Space', 6.5, 'dark'),
      mod('한/영', 'AltRight', 1.25),
      mod('ctrl', 'ControlRight', 1.25),
    ],
  ];
}

type Cell = Omit<BlockSpec, keyof Rect>;

export function blockLayout(cards: BlockCard[], portrait: boolean): BlockPlan {
  const w = portrait ? 7.2 : 13.4;
  const pad = portrait ? 0.3 : 0.5;
  const cols = portrait ? 2 : 3;
  const cd = portrait ? 1.5 : 1.9;
  const head = 0.8;
  const top = pad + head + (portrait ? 0.3 : 0.42);
  const rows = Math.ceil(cards.length / cols);
  const screenD = top + rows * (cd + GAP) - GAP + pad;
  const kd = portrait ? 0.9 : 0.88;
  const kpad = portrait ? 0.24 : 0.34;
  const seam = 0.16;
  const kTop = screenD + seam;
  const keyRowsList = keyRows(portrait);
  const d = kTop + kpad * 2 + keyRowsList.length * kd;

  const blocks: BlockSpec[] = [];
  /** 왼쪽 위 모서리(판의 왼쪽 위가 0, 0)로 놓습니다. */
  const rect = (left: number, t: number, bw: number, bd: number): Rect => ({
    x: left + bw / 2 - w / 2,
    z: t + bd / 2 - d / 2,
    w: bw,
    d: bd,
  });
  const put = (left: number, t: number, bw: number, bd: number, cell: Cell) =>
    blocks.push({ ...rect(left, t, bw, bd), ...cell });

  let left = pad;
  if (!portrait) {
    put(left, pad, 2.3, head, { h: 0.34, tone: 'light', label: '관리자' });
    const nd = (screenD - pad - top - GAP * (NAV.length - 1)) / NAV.length;
    NAV.forEach((label, i) =>
      put(left, top + i * (nd + GAP), 2.3, nd, {
        h: 0.26,
        tone: i === NAV.length - 1 ? 'light' : 'dark',
        label,
      }),
    );
    left += 2.3 + 0.42;
  }
  const inner = w - pad - left;

  // 제목 줄 — 넓은 화면은 제목과 검색 칸, 휴대폰은 검색 칸만
  const titleW = portrait ? 0 : 2.6 + GAP;
  if (!portrait) put(left, pad, 2.6, head, { h: 0.34, tone: 'light', label: '프로젝트' });
  put(left + titleW, pad, inner - titleW, head, {
    h: 0.24,
    tone: 'dark',
    label: '검색',
    search: true,
  });

  const cw = (inner - GAP * (cols - 1)) / cols;
  cards.forEach((c, i) =>
    put(left + (i % cols) * (cw + GAP), top + Math.floor(i / cols) * (cd + GAP), cw, cd, {
      h: 0.5,
      tone: 'card',
      label: c.title,
      sub: c.date,
      card: i,
    }),
  );

  const keys: KeySpec[] = [];
  const kInner = w - kpad * 2;
  const unit = kInner / (portrait ? 10 : 13);
  keyRowsList.forEach((row, r) => {
    const total = row.reduce((n, k) => n + k.u, 0) * unit;
    let at = kpad + (kInner - total) / 2;
    row.forEach(({ u, ...cap }) => {
      keys.push({ ...rect(at + KEY_GAP / 2, kTop + kpad + r * kd + KEY_GAP / 2, u * unit - KEY_GAP, kd - KEY_GAP), ...cap }); // prettier-ignore
      at += u * unit;
    });
  });

  return {
    w,
    d,
    plates: [rect(0, 0, w, screenD), rect(0, kTop, w, d - kTop)],
    blocks,
    keys,
  };
}
