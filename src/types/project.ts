import type { ReactNode } from 'react';

export type ProjectLink = {
  url: string;
  name: string;
};

export type StackItem = {
  name: string;
  icon: ReactNode;
};

export type Project = {
  key: string;
  date: string;
  title: string;
  subTitle: string;
  stack: StackItem[];
  people: string;
  experience: string[];
  link?: ProjectLink[];
  /** 대표 프로젝트에만 적는 문제 · 내 몫 · 선택 이유 · 결과. 근거가 없는 칸은 넣지 않습니다. */
  notes?: { label: string; text: string }[];
  /** 팀 구성과 별도로 혼자 맡은 부분 */
  soloNote?: string;
};

/** @deprecated Use Project */
export type Data = Project;
