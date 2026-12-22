import { useMemo } from 'react';

import type { PaletteItem } from 'component/palette/CommandPalette';

import { aiWorkflow, earlierProjects, profile, SECTION, workItems } from './content';
import { VARIANTS } from './variant';
import type { VariantId } from './variant';

const initials = (title: string) => {
  const words = title.split(/[\s\-–·]+/).filter(Boolean);
  if (/^[A-Za-z]/.test(words[0] ?? '')) {
    return words
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  }
  return (words[0] ?? '').slice(0, 1);
};

/** 자리표(#…)로 이동합니다. 같은 자리표가 이미 주소에 있어도 다시 움직이게 합니다. */
export function goTo(anchor: string) {
  if (window.location.hash === `#${anchor}`) {
    document.getElementById(anchor)?.scrollIntoView({ block: 'start' });
    window.dispatchEvent(new Event('hashchange'));
    return;
  }
  window.location.hash = anchor;
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return `복사했습니다 · ${text}`;
  } catch {
    return text;
  }
}

/** ⌘K 명령 팔레트 항목 — 프로젝트 · 섹션 · 연락처 복사 · 디자인 판 바꾸기 */
export function usePaletteItems(variant: VariantId, setVariant: (id: VariantId) => void) {
  return useMemo<PaletteItem[]>(
    () => [
      ...workItems.map((w, idx) => ({
        id: `project-${w.id}`,
        group: '프로젝트',
        title: w.project.title,
        sub: `${w.project.key} · ${w.project.date} · ${w.project.subTitle}`,
        icon: initials(w.project.title),
        hint: String(idx + 1),
        kw: [w.project.key, w.project.subTitle, ...w.project.stack.map((s) => s.name)].join(' '),
        run: () => goTo(w.anchor),
      })),
      {
        id: 'ai',
        group: '섹션',
        title: aiWorkflow.title,
        sub: aiWorkflow.usage.map((u) => u.label).join(' · '),
        icon: 'AI',
        hint: '↵',
        kw: 'ai workflow cursor claude codex 일하는 방식',
        run: () => goTo(SECTION.ai),
      },
      {
        id: 'about',
        group: '섹션',
        title: '소개',
        sub: '소개 글 · 학력 · 이전 프로젝트 · 기술 스택',
        icon: '¶',
        hint: '↵',
        kw: ['intro about 소개 학력 스택', ...earlierProjects.map((p) => p.title)].join(' '),
        run: () => goTo(SECTION.about),
      },
      {
        id: 'contact',
        group: '섹션',
        title: '연락처',
        sub: `${profile.email} · ${profile.phone}`,
        icon: '연',
        hint: '↵',
        kw: 'contact 연락 전화 메일',
        run: () => goTo(SECTION.contact),
      },
      {
        id: 'home',
        group: '섹션',
        title: '맨 위로',
        sub: '첫 화면',
        icon: '↑',
        hint: '↵',
        kw: 'home top 처음',
        run: () => window.scrollTo({ top: 0 }),
      },
      {
        id: 'email',
        group: '바로가기',
        title: '이메일 주소 복사',
        sub: profile.email,
        icon: '@',
        hint: '복사',
        kw: 'email mail 메일 연락 contact',
        run: () => copyText(profile.email),
      },
      ...VARIANTS.filter((v) => v.id !== variant).map((v) => ({
        id: `variant-${v.id}`,
        group: '디자인 판',
        title: `${v.name} 판으로 보기`,
        sub: v.note,
        icon: v.id.toUpperCase(),
        hint: '↵',
        kw: `design variant 디자인 판 버전 ${v.id}`,
        run: () => setVariant(v.id),
      })),
    ],
    [variant, setVariant],
  );
}
