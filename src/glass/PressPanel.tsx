import { useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

import profileImage from 'assets/image/profile.webp';
import IntroContent from 'data/introContent';
import {
  aiWorkflow,
  earlierProjects,
  experienceGroups,
  greeting,
  profile,
  techGroups,
  workItems,
} from 'renewal/content';
import Icon from 'renewal/shared/Icon';

import ContactCards from './ContactCards';
import { KeyLink } from './glassRoot.styles';
import { Device } from './pressPanel.styles';

export const PANEL_ID = 'panel';

export const panelTabs = [
  { id: 'how', label: '일하는 방식' },
  { id: 'tech', label: '기술' },
  { id: 'about', label: '소개' },
  { id: 'contact', label: '연락처' },
] as const;

export type PanelTab = (typeof panelTabs)[number]['id'];

type PressPanelProps = {
  tab: PanelTab;
  onTab: (tab: PanelTab) => void;
  onOpen: (index: number) => void;
};

function How() {
  return (
    <>
      <h3>{aiWorkflow.title}</h3>
      <p className="lead">{aiWorkflow.lead}</p>
      <dl className="pairs">
        {aiWorkflow.usage.map((u) => (
          <div key={u.label}>
            <dt>{u.label}</dt>
            <dd>{u.text}</dd>
          </div>
        ))}
      </dl>
      <ul className="lines">
        {[...aiWorkflow.productivity, ...aiWorkflow.principles].map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p>{aiWorkflow.closing}</p>
      <p>
        <KeyLink href={aiWorkflow.link.url} target="_blank" rel="noopener noreferrer">
          {aiWorkflow.link.name}
          <Icon name="out" size={14} />
        </KeyLink>
      </p>
    </>
  );
}

function Tech({ onOpen }: { onOpen: (index: number) => void }) {
  return (
    <>
      <h3>프로젝트에 쓴 기술</h3>
      <ul className="works">
        {workItems.map((w, i) => (
          <li key={w.id}>
            <p className="when">{w.project.date}</p>
            <h4>
              <button type="button" aria-haspopup="dialog" onClick={() => onOpen(i)}>
                {w.project.title}
              </button>
            </h4>
            <p className="sub">{w.project.subTitle}</p>
            <ul className="stack" aria-label={`${w.project.title}에 쓴 기술`}>
              {w.project.stack.map((s) => (
                <li key={s.name}>
                  <i aria-hidden>{s.icon}</i>
                  {s.name}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <section className="small">
        <h4>이전 프로젝트</h4>
        <dl>
          {earlierProjects.map((p) => (
            <div key={p.title}>
              <dt>{p.title}</dt>
              <dd>{p.stack.map((s) => s.name).join(' · ')}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="small">
        <h4>기술 목록</h4>
        <dl>
          {[...techGroups, ...experienceGroups].map((g) => (
            <div key={g.label}>
              <dt>{g.label}</dt>
              <dd>{g.items.map((t) => t.name).join(' · ')}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}

function About() {
  return (
    <div className="about">
      <img
        src={profileImage}
        alt={`${profile.name} 사진`}
        width={800}
        height={800}
        loading="lazy"
      />
      <div>
        <h3>{greeting}</h3>
        <div className="letter">
          <IntroContent />
        </div>
        <dl className="pairs">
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
    </div>
  );
}

/** 일하는 방식 · 기술 · 소개 · 연락처 — 단추 네 개로 넘기는 화면 하나 */
export default function PressPanel({ tab, onTab, onOpen }: PressPanelProps) {
  const list = useRef<HTMLDivElement>(null);

  const onKey = (e: KeyboardEvent) => {
    const at = panelTabs.findIndex((t) => t.id === tab);
    const count = panelTabs.length;
    const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: count - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const { id } = panelTabs[(next + count) % count];
    onTab(id);
    list.current?.querySelector<HTMLElement>(`#tab-${id}`)?.focus();
  };

  const screens: Record<PanelTab, ReactNode> = {
    how: <How />,
    tech: <Tech onOpen={onOpen} />,
    about: <About />,
    contact: <ContactCards />,
  };

  return (
    <Device id={PANEL_ID} aria-label="일하는 방식 · 기술 · 소개 · 연락처">
      <div className="case">
        <div role="tablist" aria-label="화면 바꾸기" ref={list} onKeyDown={onKey}>
          {panelTabs.map((t) => (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={t.id === tab}
              aria-controls={`screen-${t.id}`}
              tabIndex={t.id === tab ? 0 : -1}
              onClick={() => onTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="screen">
          {panelTabs.map((t) => (
            <div
              key={t.id}
              id={`screen-${t.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${t.id}`}
              tabIndex={0}
              hidden={t.id !== tab}
            >
              {screens[t.id]}
            </div>
          ))}
        </div>
      </div>
    </Device>
  );
}
