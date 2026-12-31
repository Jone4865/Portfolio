import { useEffect, useRef, useState } from 'react';

import profileImage from 'assets/image/profile.webp';
import IntroContent from 'data/introContent';

import {
  aiWorkflow,
  contactLine,
  earlierProjects,
  experienceGroups,
  greeting,
  navLinks,
  profile,
  SECTION,
  techGroups,
  updatedAt,
  workItems,
} from '../content';

import Icon from './Icon';
import { Field, Frame, Head, TextLink } from './layout.styles';
import { AboutGrid, ContactGrid, FootLine, ListGrid } from './sections.styles';
import { delay } from './useReveal';

/** 소개 — 사진 옆에 편지처럼 놓은 글과 이력 */
export function About() {
  return (
    <Field data-tone="paper" id={SECTION.about} aria-labelledby="about-title">
      <Frame>
        <AboutGrid>
          <div className="who">
            <Head id="about-title" data-reveal>
              소개
            </Head>
            <img
              src={profileImage}
              alt={`${profile.name} 사진`}
              width={800}
              height={800}
              loading="lazy"
              data-reveal
              style={delay(1)}
            />
          </div>

          <div className="letter">
            <p className="hello" data-reveal>
              {greeting}
            </p>
            <div className="body" data-reveal style={delay(1)}>
              <IntroContent />
            </div>
            <p className="sign" data-reveal style={delay(2)}>
              <b>{profile.name}</b>
              <span>{profile.role}</span>
            </p>

            <dl className="facts" data-reveal style={delay(3)}>
              <div>
                <dt>강점</dt>
                <dd>{profile.merits.map((m) => m.label).join(' · ')}</dd>
              </div>
              {profile.education.map((e) => (
                <div key={e.school}>
                  <dt>{e.school}</dt>
                  <dd>{e.period}</dd>
                </div>
              ))}
              <div>
                <dt>생년월일 · 사는 곳</dt>
                <dd>{profile.birthAndAddress}</dd>
              </div>
            </dl>
          </div>
        </AboutGrid>
      </Frame>
    </Field>
  );
}

/** 이전 프로젝트와 기술 스택 — 프로젝트마다 쓴 기술을 적고, 전체 기술은 아래에 작게 둡니다. */
export function Lists() {
  return (
    <Field data-tone="paper2" aria-labelledby="earlier-title">
      <Frame>
        <ListGrid>
          <Head id="earlier-title" data-reveal>
            이전 프로젝트
          </Head>
          <ul className="rows">
            {earlierProjects.map((p, i) => (
              <li key={`${p.title}-${p.date}`} data-reveal style={delay(Math.min(i, 4))}>
                <span className="main">
                  <span className="name">{p.title}</span>
                  <span className="sub">{p.stack.map((s) => s.name).join(' · ')}</span>
                </span>
                <span className="side">
                  <span className="value">{p.date}</span>
                  {p.soloNote && <span className="sub">{p.soloNote}</span>}
                  {p.link?.map((l) => (
                    <TextLink
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${p.title} ${l.name} (새 탭)`}
                    >
                      {l.name.replace(' 링크', '')}
                      <Icon name="out" size={14} />
                    </TextLink>
                  ))}
                </span>
              </li>
            ))}
          </ul>

          <Head as="h2" id="stack-title" className="second" data-reveal>
            기술 스택
          </Head>
          <div className="stacks" role="group" aria-labelledby="stack-title">
            <ul className="rows">
              {workItems.map(({ id, anchor, project }) => (
                <li key={id} data-reveal>
                  <span className="main">
                    <span className="name">
                      <TextLink href={`#${anchor}`}>{project.title}</TextLink>
                    </span>
                    <span className="sub">{project.stack.map((s) => s.name).join(' · ')}</span>
                  </span>
                  <span className="side">
                    <span className="value">{project.date}</span>
                  </span>
                </li>
              ))}
            </ul>
            {[
              { title: '주로 쓰는 기술', groups: techGroups },
              { title: '써 본 기술', groups: experienceGroups },
            ].map((set) => (
              <div key={set.title} className="set" data-reveal>
                <h3>{set.title}</h3>
                <dl>
                  {set.groups.map((g) => (
                    <div key={g.label}>
                      <dt>{g.label}</dt>
                      <dd>
                        {g.items.map((t) => (
                          <span key={t.name}>
                            <i aria-hidden>{t.icon}</i>
                            {t.name}
                          </span>
                        ))}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </ListGrid>
      </Frame>
    </Field>
  );
}

/** 연락처와 맨 아래 한 줄 */
export function Contact() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <Field data-tone="stage" as="footer" id={SECTION.contact} aria-labelledby="contact-title">
      <Frame>
        <ContactGrid>
          <p className="say" data-reveal>
            {contactLine}
          </p>
          <div className="reach" data-reveal style={delay(1)}>
            <h2 id="contact-title">연락처</h2>
            <p>
              <TextLink href={`mailto:${profile.email}`}>
                <Icon name="mail" />
                {profile.email}
              </TextLink>
            </p>
            <p>
              <TextLink href={profile.phoneTel}>
                <Icon name="phone" />
                {profile.phone}
              </TextLink>
            </p>
            <p>
              <TextLink href={profile.github} target="_blank" rel="noopener noreferrer">
                {profile.github.replace('https://', '')}
                <Icon name="out" size={14} />
              </TextLink>
            </p>
            <div className="caps">
              <a className="hot" href={`mailto:${profile.email}`}>
                <Icon name="mail" />
                메일 쓰기
              </a>
              <a href={profile.phoneTel}>
                <Icon name="phone" />
                전화 걸기
              </a>
              <button type="button" onClick={copyEmail}>
                <Icon name={copied ? 'check' : 'copy'} />
                <span aria-live="polite">{copied ? '복사했습니다' : '메일 주소 복사'}</span>
              </button>
            </div>
            <p className="where">{profile.birthAndAddress}</p>
          </div>
        </ContactGrid>

        <FootLine>
          <span>{profile.name} 포트폴리오</span>
          <nav aria-label="맨 아래 링크">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
            <a href={aiWorkflow.link.url} target="_blank" rel="noopener noreferrer">
              Jone Lab
            </a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </nav>
          <span className="year">{updatedAt} 수정</span>
        </FootLine>
      </Frame>
    </Field>
  );
}
