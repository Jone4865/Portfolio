import { aiWorkflow } from 'data/aiWorkflow';
import { heroTypingSteps } from 'data/heroTyping';
import { profile } from 'data/profile';
import { earlierProjects, projects } from 'data/projects';
import { experienceGroups, techGroups } from 'data/siderTech';
import type { TechItem } from 'data/siderTech';
import type { Project } from 'types/project';

/**
 * 세 판(A · AB · C)이 같이 쓰는 내용.
 * 프로필 · 프로젝트 · AI 서술은 data/ 의 원본을 그대로 읽고, 여기에는 새 구성에 필요한 묶음과 짧은 문구만 둡니다.
 */
export const SECTION = {
  top: 'main-content',
  work: 'work',
  ai: 'ai',
  about: 'about',
  contact: 'contact',
} as const;

export const navLinks = [
  { href: `#${SECTION.work}`, label: '프로젝트' },
  { href: `#${SECTION.ai}`, label: '일하는 방식' },
  { href: `#${SECTION.about}`, label: '소개' },
  { href: `#${SECTION.contact}`, label: '연락처' },
] as const;

export const hero = {
  titleLines: ['프론트엔드 개발자', `${profile.name}입니다`] as const,
  lead: `인사·전자결재·정산 같은 B2B 업무 화면을 만듭니다. ${aiWorkflow.principles[0]}`,
  panelNote:
    '업무 흐름을 예시 데이터로 다시 구성한 화면입니다. 표와 단계는 직접 눌러 볼 수 있습니다.',
};

/** 첫 화면에서 바로 여는 최근 프로젝트 — 목록 앞의 셋 */
export const RECENT_COUNT = 3;

/** 맨 아래 줄에 적는 마지막 수정 날짜 — 내용을 고치면 같이 바꿉니다. */
export const updatedAt = '2026.12.22';

/** 프로젝트 화면 그림 옆에 적는 설명 */
export const screenNote = '화면 그림은 예시 내용으로 다시 그렸습니다.';

/** 예전 첫 화면의 인사말 — 소개 글의 첫 줄로 씁니다. */
export const greeting = heroTypingSteps
  .filter((s): s is Extract<(typeof heroTypingSteps)[number], string> => typeof s === 'string')
  .join(' ');

export const contactLine = '메일과 전화, 어느 쪽이든 편한 방법으로 연락 주십시오.';

const PROJECT_IDS: Record<string, string> = {
  'HR System': 'hr-system',
  Saleser: 'saleser',
  'Hanwha Vision - STEP': 'step',
  'Dream Trial': 'dream-trial',
  방배사: 'bangbaesa',
  '방배사 CMS': 'bangbaesa-cms',
};

export type WorkItem = {
  id: string;
  /** 주소 뒤에 붙는 자리표(#work-saleser) */
  anchor: string;
  project: Project;
};

export const workItems: WorkItem[] = projects.map((project, i) => {
  const id = PROJECT_IDS[project.title] ?? `project-${i + 1}`;
  return { id, anchor: `work-${id}`, project };
});

/** "한 일 → 결과" 꼴의 경험 한 줄을 둘로 나눕니다. */
export function splitExperience(line: string): [string, string | null] {
  const at = line.indexOf('→');
  if (at < 0) return [line, null];
  return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
}

/** 첫 화면 아래 띠에 쓰는 주력 스택 — 사이드바 데이터의 Language · Framework 와 실무 Vue */
export const coreStack: TechItem[] = [
  ...techGroups.slice(0, 2).reduce<TechItem[]>((acc, g) => acc.concat(g.items), []),
  ...(experienceGroups[0]?.items.slice(0, 1) ?? []),
];

export { aiWorkflow, earlierProjects, experienceGroups, profile, projects, techGroups };
