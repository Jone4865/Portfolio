import { useCallback, useRef, useState } from 'react';
import { ThemeProvider } from 'styled-components';

import CommandPalette from 'component/palette/CommandPalette';
import { MAIN_CONTENT_ID } from 'constants/layout';
import { darkTheme } from 'data/themes';

import HomePage from './HomePage';
import HashLanding from './shared/HashLanding';
import { useReveal } from './shared/useReveal';
import { RenewalGlobal, Root } from './renewalRoot.styles';
import { usePaletteItems } from './usePaletteItems';

/** 첫 페이지와 어디서나 쓰는 명령 팔레트. 3D(three)는 첫 화면이 그려진 뒤에 받습니다. */
export default function RenewalRoot() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  useReveal(rootRef);

  const items = usePaletteItems();
  const openPalette = useCallback(() => setPaletteOpen(true), []);

  return (
    <>
      <RenewalGlobal />
      <Root as="main" id={MAIN_CONTENT_ID} ref={rootRef}>
        <HomePage onOpenPalette={openPalette} />
        <HashLanding />
      </Root>
      {/* 명령 팔레트는 예전 테마 값을 읽으므로 어두운 테마로 고정합니다. */}
      <ThemeProvider theme={darkTheme}>
        <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} items={items} />
      </ThemeProvider>
    </>
  );
}
