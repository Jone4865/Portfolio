import AiWorkflow from '../shared/AiWorkflow';
import Hero from '../shared/Hero';
import { About, Contact, Lists } from '../shared/Sections';
import type { PageProps } from '../types';

import WorkSwitch from './WorkSwitch';

/** 판 A — 제품 화면형. 첫 화면 작업 패널 + 목록에서 골라 보는 프로젝트 */
export default function PageA({ onOpenPalette }: PageProps) {
  return (
    <>
      <Hero onOpenPalette={onOpenPalette} />
      <WorkSwitch />
      <AiWorkflow />
      <About />
      <Lists />
      <Contact />
    </>
  );
}
