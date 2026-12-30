import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

import profileImage from 'assets/image/profile.webp';
import IntroContent from 'data/introContent';
import {
  aiWorkflow,
  contactLine,
  experienceGroups,
  greeting,
  profile,
  projectsUsing,
  techGroups,
  workItems,
} from 'renewal/content';
import Icon from 'renewal/shared/Icon';

import { Key, KeyLink } from './glassRoot.styles';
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
  const [picked, setPicked] = useState<string | null>(null);
  const used = picked ? projectsUsing(picked) : null;
  return (
    <>
      <h3>기술 스택</h3>
      <p className="used" role="status">
        {used ? (
          <>
            <b>{picked}</b>
            {used.main.map((w) => (
              <button key={w.id} type="button" onClick={() => onOpen(workItems.indexOf(w))}>
                {w.project.title}
              </button>
            ))}
            {used.earlier.map((p) => (
              <span key={p.title}>{p.title}</span>
            ))}
          </>
        ) : (
          '키로 된 기술을 누르면 그 기술을 쓴 프로젝트가 나옵니다.'
        )}
      </p>
      <dl className="pairs">
        {[...techGroups, ...experienceGroups].map((g) => (
          <div key={g.label}>
            <dt>{g.label}</dt>
            <dd className="chips">
              {g.items.map((t) => {
                const { main, earlier } = projectsUsing(t.name);
                const face = (
                  <>
                    <i aria-hidden>{t.icon}</i>
                    {t.name}
                  </>
                );
                if (!main.length && !earlier.length) return <span key={t.name}>{face}</span>;
                return (
                  <button
                    key={t.name}
                    type="button"
                    aria-pressed={picked === t.name}
                    onClick={() => setPicked(picked === t.name ? null : t.name)}
                  >
                    {face}
                  </button>
                );
              })}
            </dd>
          </div>
        ))}
      </dl>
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

function Contact() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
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
    <>
      <h3>{contactLine}</h3>
      <div className="mail">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <a href={profile.phoneTel}>{profile.phone}</a>
      </div>
      <div className="keys">
        <KeyLink href={`mailto:${profile.email}`}>
          <Icon name="mail" />
          메일 쓰기
        </KeyLink>
        <KeyLink href={profile.phoneTel}>
          <Icon name="phone" />
          전화 걸기
        </KeyLink>
        <Key type="button" onClick={copy}>
          <Icon name={copied ? 'check' : 'copy'} />
          <span aria-live="polite">{copied ? '복사했습니다' : '메일 주소 복사'}</span>
        </Key>
        <KeyLink href={profile.github} target="_blank" rel="noopener noreferrer">
          {profile.github.replace('https://', '')}
          <Icon name="out" size={14} />
        </KeyLink>
      </div>
    </>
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
    contact: <Contact />,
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
