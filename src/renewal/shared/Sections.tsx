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
  projectsUsing,
  techGroups,
  updatedAt,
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

const MAIN_STACK_COUNT = 3;

/** 이전 프로젝트와 기술 스택 — 양 끝에 이름과 값이 놓이는 줄 목록 */
export function Lists() {
  const [tech, setTech] = useState<string | null>(null);
  const used = tech ? projectsUsing(tech) : null;
  return (
    <Field data-tone="paper2" aria-labelledby="earlier-title">
      <Frame>
        <ListGrid>
          <Head id="earlier-title" data-reveal>
            이전 프로젝트
          </Head>
          <ul className="rows">
            {earlierProjects.map((p, i) => (
              <li
                key={`${p.title}-${p.date}`}
                data-on={used?.earlier.includes(p) ? 'true' : undefined}
                data-reveal
                style={delay(Math.min(i, 4))}
              >
                <span className="name">{p.title}</span>
                <span className="value">{p.date}</span>
                <span className="sub">
                  {p.stack
                    .slice(0, MAIN_STACK_COUNT)
                    .map((s) => s.name)
                    .join(' · ')}
                </span>
                {p.soloNote && <span className="sub">{p.soloNote}</span>}
                {p.link && p.link.length > 0 && (
                  <span className="more">
                    {p.link.map((l) => (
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
                )}
              </li>
            ))}
          </ul>

          <Head as="h2" id="stack-title" className="second" data-reveal>
            기술 스택
          </Head>
          <div className="stacks" role="group" aria-labelledby="stack-title">
            <p className="used" role="status">
              {used ? (
                <>
                  <b>{tech}</b>
                  {used.main.map((w) => (
                    <TextLink key={w.id} href={`#${w.anchor}`}>
                      {w.project.title}
                    </TextLink>
                  ))}
                  {used.earlier.map((p) => (
                    <span key={p.title}>{p.title}</span>
                  ))}
                </>
              ) : (
                '키로 된 기술을 누르면 그 기술을 쓴 프로젝트가 나옵니다.'
              )}
            </p>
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
                        {g.items.map((t) => {
                          const face = (
                            <>
                              <i aria-hidden>{t.icon}</i>
                              {t.name}
                            </>
                          );
                          const { main, earlier } = projectsUsing(t.name);
                          // 프로젝트 기술란에 없는 이름은 눌러도 나올 것이 없어 글로만 둡니다.
                          if (!main.length && !earlier.length)
                            return <span key={t.name}>{face}</span>;
                          return (
                            <button
                              key={t.name}
                              type="button"
                              aria-pressed={tech === t.name}
                              onClick={() => setTech(tech === t.name ? null : t.name)}
                            >
                              {face}
                            </button>
                          );
                        })}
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
          <img
            src={profileImage}
            alt=""
            width={800}
            height={800}
            loading="lazy"
            data-reveal
            style={delay(1)}
          />
          <div className="reach" data-reveal style={delay(2)}>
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
