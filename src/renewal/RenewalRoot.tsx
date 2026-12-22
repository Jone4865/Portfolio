import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import type { ComponentType } from 'react';
import { ThemeProvider } from 'styled-components';

import CommandPalette from 'component/palette/CommandPalette';
import { MAIN_CONTENT_ID } from 'constants/layout';
import { darkTheme } from 'data/themes';

import HashLanding from './shared/HashLanding';
import { useReveal } from './shared/useReveal';
import { Loading, RenewalGlobal, Root } from './renewalRoot.styles';
import type { PageProps } from './types';
import { usePaletteItems } from './usePaletteItems';
import { useVariant } from './variant';
import type { VariantId } from './variant';
import PageC from './variantC/PageC';
import VariantSwitch from './VariantSwitch';

// 기본 판(C)은 한 번 더 받아 오느라 첫 화면이 늦지 않게 본 묶음에 넣고, 나머지 판은 고를 때 받습니다.
// 3D(three)는 판 C 가 그려진 뒤, 스크롤 장면(GSAP)은 판 AB 에서만 내려받습니다.
const PAGES: Record<VariantId, ComponentType<PageProps>> = {
  a: lazy(() => import('./variantA/PageA')),
  ab: lazy(() => import('./variantAB/PageAB')),
  c: PageC,
};

/** 리뉴얼 첫 페이지 — 고른 디자인 판을 그리고, 판과 상관없이 쓰는 명령 팔레트 · 판 단추를 둡니다. */
export default function RenewalRoot() {
  const [variant, setVariant] = useVariant();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  useReveal(rootRef, variant);

  const items = usePaletteItems(variant, setVariant);
  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const Page = PAGES[variant];

  return (
    <>
      <RenewalGlobal />
      <Root as="main" id={MAIN_CONTENT_ID} ref={rootRef} data-variant={variant}>
        <Suspense fallback={<Loading />}>
          <Page onOpenPalette={openPalette} />
          <HashLanding />
        </Suspense>
      </Root>
      <VariantSwitch value={variant} onChange={setVariant} />
      {/* 명령 팔레트는 예전 테마 값을 읽으므로 어두운 테마로 고정합니다. */}
      <ThemeProvider theme={darkTheme}>
        <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} items={items} />
      </ThemeProvider>
    </>
  );
}
