import { projects } from 'data/projects';

import {
  careerCards,
  detent,
  firstCardOf,
  LAST_MONTH,
  monthAt,
  monthLabel,
  parseSpan,
  positionAt,
  YEARS,
} from './timeline';

describe('career timeline', () => {
  it('reads the three date shapes used in the project data', () => {
    expect(parseSpan('2023.01')).toEqual({ from: 0, to: 0 });
    expect(parseSpan('2024.10 - 2025.10')).toEqual({ from: 21, to: 33 });
    expect(parseSpan('2025.12 - 현재')).toEqual({ from: 35, to: LAST_MONTH });
  });

  it('puts this year on the left and older work to the right', () => {
    const work = careerCards.filter((c) => c.kind === 'work');
    expect(work).toHaveLength(projects.length);
    const at = careerCards.map((c) => c.at);
    // 같은 달에 두 카드가 놓이면 레일에서 고를 수 없습니다.
    at.slice(1).forEach((m, i) => expect(m).toBeLessThan(at[i]));
    expect(monthLabel(at[0]).year).toBe(YEARS[YEARS.length - 1]);
    expect(careerCards[careerCards.length - 1].kind).toBe('earlier');
  });

  it('maps rail and card positions both ways', () => {
    [0, 0.4, 3.7, careerCards.length - 1, -0.5].forEach((p) =>
      expect(positionAt(monthAt(p))).toBeCloseTo(p),
    );
    [0, 1, 2].forEach((p) => expect(detent(p)).toBe(p));
  });

  it('has a first card for every year key', () => {
    YEARS.forEach((year) => expect(firstCardOf(year)).toBeGreaterThanOrEqual(0));
    expect(monthLabel(21)).toEqual({ year: '2024', month: '10' });
  });
});
