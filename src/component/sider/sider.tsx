import { useContext, useEffect, useState } from 'react';
import { animate } from 'motion/mini';
import { stagger, useReducedMotion } from 'motion/react';
import { FaEnvelope, FaFeather, FaGraduationCap, FaHeartbeat, FaPhoneAlt } from 'react-icons/fa';
import { MdOutlineLightMode, MdOutlineNightlightRound } from 'react-icons/md';

import profileImage from 'assets/image/profile.webp';
import { siderMeritIcons } from 'constants/siderMerits';
import { profile } from 'data/profile';
import { experienceGroups, techGroups } from 'data/siderTech';
import { ThemeContext } from 'contexts';
import { useResponsive } from 'hooks';

import {
  Chevron,
  Container,
  EducationWrapper,
  HoverInfo,
  InfoWrapper,
  Line,
  MeritIconItem,
  MeritIconWrapper,
  NameWrapper,
  PictureWrapper,
  TechGroup,
  TechGroupLabel,
  TechStyle,
  TechWrapper,
  ThemeToggle,
  TitleStyle,
  TopWrapper,
} from './sider.styles';

/** anime.js 의 outQuad 와 같은 곡선 */
const OUT_QUAD = [0.5, 1, 0.89, 1] as const;

function revealItems(kind: 'stack' | 'experience') {
  const items = document.querySelectorAll<HTMLElement>(`[data-tech-item="${kind}"]`);
  // WAAPI(Element.animate)가 없는 환경이면 움직임 없이 그대로 보여요.
  if (!items.length || typeof items[0].animate !== 'function') return undefined;
  // 브라우저 WAAPI 로 도는 가벼운 animate(motion/mini) — 큰 animate(시퀀스 · JS 엔진)를 첫 화면에 더 싣지 않습니다.
  const controls = animate(
    items,
    { opacity: [0, 1], transform: ['translateX(-8px)', 'translateX(0px)'] },
    { delay: stagger(0.028), duration: 0.38, ease: [...OUT_QUAD] },
  );
  // 도중에 멈춰도 반투명으로 남지 않게 끝 모습으로 보냅니다.
  return () => controls.complete();
}

const Sider = () => {
  const { isDesktop, isTablet } = useResponsive();
  const [stackVisible, setStackVisible] = useState(true);
  const [experienceVisible, setExperienceVisible] = useState(false);
  const { toggleTheme, isDarkMode } = useContext(ThemeContext);

  const reduceMotion = useReducedMotion();

  // 펼칠 때 항목이 왼쪽에서 차례로 들어옵니다(예전 anime.js 와 같은 곡선 · 간격). 움직임 줄이기면 바로 보입니다.
  useEffect(() => {
    if (!stackVisible || reduceMotion) return;
    return revealItems('stack');
  }, [stackVisible, reduceMotion]);

  useEffect(() => {
    if (!experienceVisible || reduceMotion) return;
    return revealItems('experience');
  }, [experienceVisible, reduceMotion]);

  const handleCopy = () => {
    navigator.clipboard.writeText(profile.email).then(() => {
      alert('이메일 주소가 복사되었습니다.');
    });
  };

  const handlePhoneCall = () => {
    window.location.href = profile.phoneTel;
  };

  return (
    <Container $isBig={isDesktop || isTablet} data-sider="true">
      <ThemeToggle
        type="button"
        aria-label={isDarkMode ? '라이트 모드' : '다크 모드'}
        onClick={toggleTheme}
      >
        {isDarkMode ? (
          <MdOutlineLightMode />
        ) : (
          <MdOutlineNightlightRound style={{ rotate: '-30deg' }} />
        )}
      </ThemeToggle>
      <TopWrapper>
        <PictureWrapper>
          <img src={profileImage} alt="프로필" />
        </PictureWrapper>
        <NameWrapper>
          <div className="name">{profile.name}</div>
          <div className="role">{profile.role}</div>
        </NameWrapper>
      </TopWrapper>
      <InfoWrapper>
        <div className="row static">
          <FaHeartbeat aria-hidden />
          <div>{profile.birthAndAddress}</div>
        </div>
        <HoverInfo type="button" onClick={handleCopy}>
          <FaEnvelope aria-hidden />
          <div>{profile.email}</div>
        </HoverInfo>
        <HoverInfo type="button" onClick={handlePhoneCall}>
          <FaPhoneAlt aria-hidden />
          <div>{profile.phone}</div>
        </HoverInfo>
      </InfoWrapper>
      <Line />
      <MeritIconWrapper>
        {profile.merits.map(({ key, label }) => {
          const Icon = siderMeritIcons[key];
          return (
            <div key={key}>
              <MeritIconItem>
                <Icon aria-hidden />
              </MeritIconItem>
              <div>{label}</div>
            </div>
          );
        })}
      </MeritIconWrapper>
      <Line />
      <TitleStyle
        type="button"
        aria-expanded={stackVisible}
        aria-controls="sider-tech-stack"
        onClick={() => setStackVisible((prev) => !prev)}
      >
        <FaFeather size={22} aria-hidden />
        <div>Tech Stack</div>
        <Chevron aria-hidden $visible={stackVisible}>
          ›
        </Chevron>
      </TitleStyle>
      <TechWrapper id="sider-tech-stack" $visible={stackVisible}>
        {techGroups.map((group) => (
          <TechGroup key={group.label}>
            <TechGroupLabel>{group.label}</TechGroupLabel>
            {group.items.map((v) => (
              <TechStyle key={v.name} data-tech-item="stack">
                <span className="ico">{v.icon}</span>
                <span className="lbl">{v.name}</span>
              </TechStyle>
            ))}
          </TechGroup>
        ))}
      </TechWrapper>
      <Line />
      <TitleStyle
        type="button"
        aria-expanded={experienceVisible}
        aria-controls="sider-experience-tech"
        onClick={() => setExperienceVisible((prev) => !prev)}
      >
        <FaFeather size={22} aria-hidden />
        <div>Experience Tech</div>
        <Chevron aria-hidden $visible={experienceVisible}>
          ›
        </Chevron>
      </TitleStyle>
      <TechWrapper id="sider-experience-tech" $visible={experienceVisible}>
        {experienceGroups.map((group) => (
          <TechGroup key={group.label}>
            <TechGroupLabel>{group.label}</TechGroupLabel>
            {group.items.map((v) => (
              <TechStyle key={v.name} data-tech-item="experience">
                <span className="ico">{v.icon}</span>
                <span className="lbl">{v.name}</span>
              </TechStyle>
            ))}
          </TechGroup>
        ))}
      </TechWrapper>
      <Line />
      <TitleStyle as="div" $unActiveHover>
        <FaGraduationCap size={22} aria-hidden />
        <div>Education</div>
        <span />
      </TitleStyle>
      <EducationWrapper>
        {profile.education.map((item) => (
          <div key={item.school}>
            <div>{item.school}</div>
            <div>{item.period}</div>
          </div>
        ))}
      </EducationWrapper>
    </Container>
  );
};

export default Sider;
