/**
 * 첫 화면 작업 패널의 예시 데이터.
 * 정산 목록의 행 · 금액 · 파일 이름은 화면을 보여 주려고 만든 값이며 실제 고객 · 계약 정보가 아닙니다.
 */
export type SettleStatus = 'billed' | 'paid' | 'late';

export type SettleRow = {
  id: string;
  contract: string;
  kind: '영업' | '유지보수';
  billedOn: string;
  billed: number;
  paid: number;
  status: SettleStatus;
};

export const STATUS_LABEL: Record<SettleStatus, string> = {
  billed: '청구',
  paid: '입금',
  late: '지연',
};

export const settleRows: SettleRow[] = [
  {
    id: 's1',
    contract: '그룹웨어 유지보수 3월분',
    kind: '유지보수',
    billedOn: '03.05',
    billed: 1650000,
    paid: 1650000,
    status: 'paid',
  },
  {
    id: 's2',
    contract: 'ERP 구축 2차 중도금',
    kind: '영업',
    billedOn: '03.08',
    billed: 12000000,
    paid: 0,
    status: 'billed',
  },
  {
    id: 's3',
    contract: '전자결재 연동 개발',
    kind: '영업',
    billedOn: '03.11',
    billed: 4400000,
    paid: 4400000,
    status: 'paid',
  },
  {
    id: 's4',
    contract: '서버 점검 정기 계약',
    kind: '유지보수',
    billedOn: '02.20',
    billed: 880000,
    paid: 0,
    status: 'late',
  },
  {
    id: 's5',
    contract: '인사 시스템 유지보수 3월분',
    kind: '유지보수',
    billedOn: '03.05',
    billed: 2200000,
    paid: 2200000,
    status: 'paid',
  },
  {
    id: 's6',
    contract: '문서 템플릿 추가 개발',
    kind: '영업',
    billedOn: '03.14',
    billed: 3300000,
    paid: 0,
    status: 'billed',
  },
];

export type SortKey = 'contract' | 'billedOn' | 'billed' | 'paid';

export function sortRows(rows: SettleRow[], key: SortKey, dir: 1 | -1): SettleRow[] {
  return [...rows].sort((a, b) => {
    const x = a[key];
    const y = b[key];
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * dir;
    return String(x).localeCompare(String(y), 'ko') * dir;
  });
}

export const won = (n: number) => n.toLocaleString('ko-KR');

/** 컴포넌트를 나눌 자리 — 방문자가 범위를 고릅니다. */
export type ZoneId = 'filter' | 'table' | 'summary';

export const ZONES: { id: ZoneId; name: string; file: string; test: string; code: string }[] = [
  {
    id: 'filter',
    name: '필터 바',
    file: 'SettlementFilter.vue',
    test: '필터를 바꾸면 목록이 다시 걸러진다',
    code: '<SettlementFilter v-model="filter" />',
  },
  {
    id: 'table',
    name: '표',
    file: 'SettlementTable.vue',
    test: '금액 열은 숫자 크기대로 정렬된다',
    code: '<SettlementTable :rows="rows" @sort="onSort" />',
  },
  {
    id: 'summary',
    name: '합계',
    file: 'SettlementSummary.vue',
    test: '합계는 보이는 행만 더한다',
    code: '<SettlementSummary :rows="rows" />',
  },
];

export const TASK = {
  title: '정산 목록 컴포넌트 분리',
  source: 'SettlementList.vue',
  rules: ['테스트 먼저 작성', '기존 문구·스타일·동작 변경 금지', '빌드 통과 후 커밋'],
};

export const STEPS = [
  { id: 'analyze', name: '분석', tool: 'Cursor' },
  { id: 'build', name: '구현', tool: 'Claude Code · Codex' },
  { id: 'review', name: '리뷰', tool: '근거 확인' },
] as const;

export type Who = 'ai' | 'me';

/** 단계 안에서 시간 순서로 일어나는 일 하나 */
export type Beat =
  | { t: 'log'; who: Who; text: string }
  | { t: 'trace' }
  | { t: 'tests'; passed: number }
  | { t: 'split' }
  | { t: 'rule'; index: number }
  | { t: 'diff' };

export function beatsFor(step: number, zones: ZoneId[]): Beat[] {
  const n = zones.length;
  if (step === 0) {
    return [
      {
        t: 'log',
        who: 'ai',
        text: `${TASK.source} 에서 컴포넌트 · 스토어 · 컴포저블로 이어지는 데이터 흐름을 따라갑니다.`,
      },
      { t: 'trace' },
      {
        t: 'log',
        who: 'ai',
        text: '한 파일 안에 필터 · 표 · 합계가 같이 있습니다. 나눌 자리 세 곳을 화면에 표시했습니다.',
      },
    ];
  }
  if (step === 1) {
    const beats: Beat[] = [
      { t: 'log', who: 'me', text: `범위를 정했습니다. ${n}곳만 나눕니다.` },
      { t: 'log', who: 'ai', text: `테스트를 먼저 씁니다. ${n}개 모두 지금은 실패해야 맞습니다.` },
      { t: 'tests', passed: 0 },
      { t: 'rule', index: 0 },
      { t: 'split' },
    ];
    for (let i = 1; i <= n; i += 1) beats.push({ t: 'tests', passed: i });
    beats.push(
      {
        t: 'log',
        who: 'ai',
        text: '나누기 전 화면과 비교했습니다. 문구 · 스타일 · 동작은 그대로입니다.',
      },
      { t: 'rule', index: 1 },
      { t: 'log', who: 'ai', text: '빌드가 통과했습니다. 커밋 전에 리뷰로 넘깁니다.' },
    );
    return beats;
  }
  return [
    { t: 'log', who: 'ai', text: '왜 이렇게 나눴는지 코드로 설명합니다.' },
    { t: 'diff' },
    {
      t: 'log',
      who: 'ai',
      text: '필터 상태는 컴포저블로 옮겼고, 표와 합계는 같은 rows 를 받습니다. 화면에 보이는 값은 바뀌지 않습니다.',
    },
  ];
}
