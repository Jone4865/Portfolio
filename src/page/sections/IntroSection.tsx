import IntroContent from 'data/introContent';
import type { IntroSectionProps } from 'types/components/introSection';

import { Invitation, SecIdx, SectionContainer } from '../styles/pageLayout.styles';

export default function IntroSection({ isActive, isDesktop, isTablet }: IntroSectionProps) {
  return (
    <SectionContainer
      $isActive={isActive}
      $isDesktop={isDesktop}
      $isTablet={isTablet}
      data-story-section={1}
    >
      <Invitation $isDesktop={isDesktop} $isTablet={isTablet} data-story="card">
        <SecIdx aria-hidden>Intro</SecIdx>
        <IntroContent />
      </Invitation>
    </SectionContainer>
  );
}
