import { useEffect } from 'react';
import { MotionConfig } from 'motion/react';

import Sider from 'component/sider/sider';
import { loadLegacyFonts } from 'styled/loadLegacyFonts';

import PageCommonComponent from './pageCommonComponent';

/** 예전 구성 요소 시험 페이지(/test) — 사이드바는 여기에만 남깁니다. */
export default function TestPage() {
  useEffect(loadLegacyFonts, []);

  return (
    <MotionConfig reducedMotion="user">
      <Sider />
      <PageCommonComponent />
    </MotionConfig>
  );
}
