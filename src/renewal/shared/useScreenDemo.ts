import { useState } from 'react';

import type { DocTool } from './projectScreens';

export type SettleRow = {
  side: '영업' | '유지보수';
  name: string;
  on: string;
  amount: number;
  state: '청구' | '입금' | '지연';
};

/** 정산 화면의 예시 데이터 */
export const SETTLE: SettleRow[] = [
  { side: '유지보수', name: '그룹웨어 유지보수', on: '03.25', amount: 1650000, state: '입금' },
  { side: '유지보수', name: '인사 시스템 유지보수', on: '03.20', amount: 2200000, state: '청구' },
  { side: '유지보수', name: '서버 정기 점검', on: '03.05', amount: 880000, state: '지연' },
  { side: '영업', name: '그룹웨어 구축 1차', on: '03.18', amount: 12000000, state: '입금' },
  { side: '영업', name: '전자결재 추가 개발', on: '03.11', amount: 4400000, state: '청구' },
];

export type Product = { name: string; stock: number };

const START = {
  // 전자결재
  approved: false,
  tools: [] as DocTool[],
  theme: '시스템' as '라이트' | '다크' | '시스템',
  // 정산
  side: '유지보수',
  state: '전체',
  oldest: false,
  // 다국어 · 폼 · 지도
  en: false,
  email: 'name@company',
  sent: false,
  pin: 0,
  // 목록 · PDF
  filter: '전체',
  person: '',
  // 배너 · 페이지 · 채팅
  slide: 0,
  page: 0,
  chat: [] as { mine: boolean; text: string }[],
  // 상품
  products: [
    { name: '상품권 1만 원', stock: 120 },
    { name: '상품권 3만 원', stock: 2 },
    { name: '상품권 5만 원', stock: 0 },
  ] as Product[],
  picked: 2,
  draft: '상품권 5만 원',
  saved: null as string | null,
};

export type DemoState = typeof START;

export function settleRows(d: DemoState) {
  return SETTLE.filter(
    (r) => r.side === d.side && (d.state === '전체' || r.state === d.state),
  ).sort((a, b) => (d.oldest ? 1 : -1) * a.on.localeCompare(b.on));
}

export const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** 프로젝트 화면 하나의 상태 — 층끼리 같은 값을 읽으므로 한 곳을 만지면 다른 층도 바뀝니다. */
export function useScreenDemo() {
  const [d, setD] = useState(START);
  const set = (patch: Partial<DemoState> | ((d: DemoState) => Partial<DemoState>)) =>
    setD((now) => ({ ...now, ...(typeof patch === 'function' ? patch(now) : patch) }));
  return { d, set };
}

export type Demo = ReturnType<typeof useScreenDemo>;
