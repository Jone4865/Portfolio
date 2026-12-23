import { useEffect, useRef } from 'react';

import type { Beat } from '../useKeySearch';

/**
 * 첫 화면 제목. 키를 칠 때마다 누른 자리에서 물결이 번져 글자가 차례로 들썩입니다.
 * 처음에는 줄 그대로 두고, 첫 입력 때만 글자를 나눕니다(읽히는 이름은 aria-label 로 남깁니다).
 */
export default function WaveTitle({ lines, beat }: { lines: readonly string[]; beat: Beat }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const split = beat.n > 0;

  useEffect(() => {
    if (!beat.n || !ref.current) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    Array.from(ref.current.children).forEach((line, row) => {
      const chars = Array.from(line.children) as HTMLElement[];
      const from = beat.at * (chars.length - 1);
      chars.forEach((c, i) => {
        const far = Math.abs(i - from);
        const lift = Math.max(0.04, 0.16 - far * 0.014);
        c.animate?.(
          [
            { transform: 'none' },
            { transform: `translateY(-${lift}em)`, offset: 0.35 },
            { transform: `translateY(${lift * 0.22}em)`, offset: 0.7 },
            { transform: 'none' },
          ],
          { duration: 460, delay: far * 26 + (lines.length - 1 - row) * 60, easing: 'ease-out' },
        );
      });
    });
  }, [beat, lines.length]);

  return (
    <h1 ref={ref} aria-label={split ? lines.join(' ') : undefined}>
      {lines.map((line) => (
        <span key={line}>
          {split ? Array.from(line).map((ch, i) => <i key={`${ch}${i}`}>{ch}</i>) : line}
        </span>
      ))}
    </h1>
  );
}
