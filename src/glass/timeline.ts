import { earlierProjects, updatedAt, workItems } from 'renewal/content';
import type { WorkItem } from 'renewal/content';

/** 레일 위의 달 — FIRST_YEAR 1월이 0입니다. */
const FIRST_YEAR = 2023;

export function monthIndex(text: string): number {
  const [year, month] = text.trim().split('.').map(Number);
  return (year - FIRST_YEAR) * 12 + (month - 1);
}

export function monthLabel(index: number): { year: string; month: string } {
  const i = Math.round(index);
  return {
    year: String(FIRST_YEAR + Math.floor(i / 12)),
    month: String((i % 12) + 1).padStart(2, '0'),
  };
}

export const LAST_MONTH = monthIndex(updatedAt);
export const YEARS = Array.from({ length: Math.floor(LAST_MONTH / 12) + 1 }, (_, i) =>
  String(FIRST_YEAR + i),
);

export type Span = { from: number; to: number };

/** "2024.10 - 2025.10", "2025.12 - 현재", "2023.01" */
export function parseSpan(date: string): Span {
  const [a, b] = date.split(' - ');
  const from = monthIndex(a);
  if (!b) return { from, to: from };
  return { from, to: b.trim() === '현재' ? LAST_MONTH : monthIndex(b) };
}

export type CareerCard =
  | { kind: 'earlier'; id: string; at: number; label: string; spans: Span[] }
  | { kind: 'work'; id: string; at: number; label: string; spans: Span[]; item: WorkItem };

const earlierSpans = earlierProjects.map((p) => parseSpan(p.date));

/** 올해부터 과거로 — 왼쪽(0번)이 가장 최근이고 오른쪽으로 갈수록 오래된 것입니다. */
export const careerCards: CareerCard[] = [
  ...workItems
    .map((item) => {
      const span = parseSpan(item.project.date);
      return {
        kind: 'work' as const,
        id: item.id,
        at: span.from,
        label: item.project.title,
        spans: [span],
        item,
      };
    })
    .sort((a, b) => b.at - a.at),
  {
    kind: 'earlier' as const,
    id: 'earlier',
    at: Math.min(...earlierSpans.map((s) => s.from)),
    label: '이전 프로젝트',
    spans: earlierSpans,
  },
];

/** 레일에서 그 달이 시작하는 자리(달 수) — 왼쪽 끝이 지금입니다. */
export const railAt = (month: number) => LAST_MONTH + 1 - month;

/** 카드 번호(소수) → 레일의 달(소수). 끝을 넘으면 같은 기울기로 잇습니다. */
export function monthAt(position: number, cards: { at: number }[] = careerCards): number {
  const i = Math.max(0, Math.min(cards.length - 2, Math.floor(position)));
  return cards[i].at + (cards[i + 1].at - cards[i].at) * (position - i);
}

/** 레일의 달 → 카드 번호. monthAt 의 반대입니다. */
export function positionAt(month: number, cards: { at: number }[] = careerCards): number {
  let i = 0;
  while (i < cards.length - 2 && month <= cards[i + 1].at) i += 1;
  return i + (month - cards[i].at) / (cards[i + 1].at - cards[i].at);
}

/** 두 카드 사이에서는 버티다가 가운데에서 툭 넘어갑니다. */
export function detent(position: number): number {
  const base = Math.floor(position);
  const t = Math.min(1, Math.max(0, (position - base - 0.18) / 0.64));
  return base + t * t * (3 - 2 * t);
}

/** 그 해에 시작한 것 가운데 가장 최근 카드 */
export function firstCardOf(year: string): number {
  return careerCards.findIndex((c) => monthLabel(c.at).year === year);
}
