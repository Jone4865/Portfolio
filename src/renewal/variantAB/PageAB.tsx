import AiWorkflow from '../shared/AiWorkflow';
import Hero from '../shared/Hero';
import { About, Contact, Lists } from '../shared/Sections';
import type { PageProps } from '../types';

import WorkScroll from './WorkScroll';

/** 판 AB(기본) — 판 A 의 첫 화면 작업 패널 + 프로젝트 섹션만 스크롤 장면 */
export default function PageAB({ onOpenPalette }: PageProps) {
  return (
    <>
      <Hero onOpenPalette={onOpenPalette} />
      <WorkScroll />
      <AiWorkflow />
      <About />
      <Lists />
      <Contact />
    </>
  );
}
