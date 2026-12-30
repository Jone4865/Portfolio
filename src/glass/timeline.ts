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
  | { kind: 'work'; id: string; at: number; label: string; spans: Span[]; item: WorkItem }
  | { kind: 'ai'; id: string; at: number; label: string; spans: Span[] };

const earlierSpans = earlierProjects.map((p) => parseSpan(p.date));

/** 오래된 것부터 지금까지. 맨 뒤 카드는 AI와 함께 일하는 방식입니다. */
export const careerCards: CareerCard[] = [
  {
    kind: 'earlier' as const,
    id: 'earlier',
    at: Math.min(...earlierSpans.map((s) => s.from)),
    label: '이전 프로젝트',
    spans: earlierSpans,
  },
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
    .sort((a, b) => a.at - b.at),
  {
    kind: 'ai' as const,
    id: 'ai',
    at: LAST_MONTH,
    label: 'AI와 함께 일하는 방식',
    spans: [],
  },
];

/** 카드 번호(소수) → 레일의 달(소수). 끝을 넘으면 같은 기울기로 잇습니다. */
export function monthAt(position: number, cards: { at: number }[] = careerCards): number {
  const i = Math.max(0, Math.min(cards.length - 2, Math.floor(position)));
  return cards[i].at + (cards[i + 1].at - cards[i].at) * (position - i);
}

/** 레일의 달 → 카드 번호. monthAt 의 반대입니다. */
export function positionAt(month: number, cards: { at: number }[] = careerCards): number {
  let i = 0;
  while (i < cards.length - 2 && month >= cards[i + 1].at) i += 1;
  return i + (month - cards[i].at) / (cards[i + 1].at - cards[i].at);
}

/** 두 카드 사이에서는 버티다가 가운데에서 툭 넘어갑니다. */
export function detent(position: number): number {
  const base = Math.floor(position);
  const t = Math.min(1, Math.max(0, (position - base - 0.18) / 0.64));
  return base + t * t * (3 - 2 * t);
}

/** 그 해에 시작한 첫 카드 */
export function firstCardOf(year: string): number {
  return careerCards.findIndex((c) => monthLabel(c.at).year === year);
}
