import { render } from '@testing-library/react';

import PreviewLine from './PreviewLine';

describe('PreviewLine', () => {
  it('keeps every other text in the same cell so the height never changes', () => {
    const { container, rerender } = render(
      <PreviewLine spare={['긴 안내 글', '짧은 글']}>지금 글</PreviewLine>,
    );
    const spares = () => Array.from(container.querySelectorAll('.spare'));
    expect(spares().map((n) => n.textContent)).toEqual(['긴 안내 글', '짧은 글']);
    // 읽어 주는 글은 지금 글 하나뿐이어야 합니다.
    expect(spares().every((n) => n.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(container.querySelector('.live')?.textContent).toBe('지금 글');

    rerender(<PreviewLine spare={['긴 안내 글', '짧은 글']}>다른 글</PreviewLine>);
    expect(container.querySelectorAll('.live')).toHaveLength(1);
    expect(spares()).toHaveLength(2);
  });
});
