import { FaAmazon, FaAws, FaReact } from 'react-icons/fa';
import {
  SiAntdesign,
  SiApollographql,
  SiAxios,
  SiNextdotjs,
  SiReacthookform,
  SiReactquery,
  SiRecoil,
  SiSass,
  SiSocketdotio,
  SiStorybook,
  SiStyledcomponents,
  SiTailwindcss,
  SiTypescript,
  SiVite,
  SiVuedotjs,
} from 'react-icons/si';
import { TbBrandRedux } from 'react-icons/tb';
import type { Project } from 'types/project';

/* 주석 처리된 프로젝트 복원용 아이콘 — 삭제하지 않음 */
const _commentedProjectIcons = {
  FaAmazon,
  FaAws,
  SiSocketdotio,
  SiStorybook,
  TbBrandRedux,
};
void _commentedProjectIcons;

export const projects: Project[] = [
  {
    key: 'FastPace',
    date: '2026.06 - 현재',
    experience: [
      'Vue 3 + TypeScript + Vite + Naive UI 기반 HR 웹 애플리케이션 구현 → 인사·문서·전자계약·전자결재 업무 통합',
      'pnpm 모노레포 기반 웹 패키지 및 빌드·배포 흐름 구현',
      'TOAST UI Editor/Viewer 기반 문서 편집·조회 UI → 계약·사규·공지·템플릿 작성과 미리보기',
      '라이트/다크·OS 테마 연동 및 문서 UI 스타일 스코프 분리 → 앱 UI와 문서 미리보기 요구사항 동시 충족',
      '리치 에디터·HTML 정제(sanitize) 기반 공지 작성 UX → HTML과 마크다운이 섞인 환경에서 안전한 콘텐츠 표시',
      '전자계약·전자결재·공지 등 핵심 업무 화면 개발',
    ],
    people: '개발 3',
    stack: [
      { name: 'Vue 3', icon: <SiVuedotjs /> },
      { name: 'TypeScript', icon: <SiTypescript /> },
      { name: 'Vite', icon: <SiVite /> },
    ],
    subTitle: '인사·문서·전자계약·전자결재 통합 HR 시스템',
    title: 'HR System',
    notes: [
      {
        label: '문제',
        text: 'HTML과 마크다운이 섞인 문서를 안전하게 보여 주면서, 앱 화면의 테마와 문서 미리보기의 스타일을 함께 맞춰야 했습니다.',
      },
      {
        label: '내 몫',
        text: '개발 3명 팀에서 문서 작성·조회·미리보기 기능, 라이트·다크 테마 연동, pnpm 모노레포 빌드·배포 흐름을 맡았습니다.',
      },
      {
        label: '결과',
        text: '앱 화면과 문서 콘텐츠의 스타일 범위를 나눴고, 계약서·사규·공지·템플릿에 함께 쓰는 문서 화면을 만들었습니다.',
      },
    ],
    link: [
      {
        name: '서비스 링크(로그인 필요)',
        url: 'https://ai-hub.kr/hrsystem/v2/login',
      },
    ],
  },
  {
    key: 'FastPace',
    date: '2025.12 - 현재',
    experience: [
      'Vue 3 + TypeScript + Vite + Sass(SCSS) 기반 웹 애플리케이션 구현 → 영업·유지보수·정산 업무 통합 관리',
      '영업·유지보수 데이터 기반 정산관리(청구·입금·지연·상태) 기능 구현',
      '정산 목록 조회·필터·정렬·엑셀 다운로드 UX 최적화 → 대용량 데이터 탐색 효율 향상',
      '영업·유지보수 화면 도메인 분리 및 공통 조회 UI 패턴 정립·적용 → 필터·정렬·표시 규칙 일관성 확보',
    ],
    people: '개발 3',
    stack: [
      { name: 'Vue 3', icon: <SiVuedotjs /> },
      { name: 'TypeScript', icon: <SiTypescript /> },
      { name: 'Vite', icon: <SiVite /> },
      { name: 'Sass(SCSS)', icon: <SiSass /> },
    ],
    subTitle: '영업·유지보수·정산 통합 관리 시스템',
    title: 'Saleser',
    notes: [
      {
        label: '문제',
        text: '영업·유지보수·정산 업무를 한곳에서 관리하고, 많은 정산 데이터를 빠르게 찾아볼 수 있어야 했습니다.',
      },
      {
        label: '내 몫',
        text: '개발 3명 팀에서 정산 관리(청구·입금·지연·상태) 기능과 목록의 조회·필터·정렬·엑셀 다운로드를 만들었습니다.',
      },
      {
        label: '결과',
        text: '영업·유지보수 화면을 업무 영역별로 나누고, 검색·필터·정렬 UI를 공통으로 만들어 사용 방식을 맞췄습니다.',
      },
    ],
    link: [
      {
        name: '제품 소개 페이지',
        url: 'https://saleser.ai/',
      },
    ],
  },
  {
    key: 'Boundary',
    date: '2024.10 - 2025.10',
    experience: [
      'Next.js 기반 SSR 구현 → SEO 최적화 및 초기 로딩 속도 개선',
      'Jotai 기반 전역 상태 관리',
      'React Hook Form + Zod 기반 폼 유효성 검사',
      'next-intl + Google 스프레드시트 기반 다국어 시스템 → 글로벌 사용자 대응',
      'Google Maps API 기반 지도 컴포넌트 → 위치 정보 제공',
      'Tailwind CSS 기반 UI 개발',
    ],
    people: '기획 1, 디자인 2, 프론트엔드 2, 백엔드 2, Salesforce 1',
    stack: [
      { name: 'Next.js', icon: <SiNextdotjs /> },
      { name: 'TypeScript', icon: <SiTypescript /> },
      { name: 'React Hook Form', icon: <SiReacthookform /> },
      { name: 'Tailwind CSS', icon: <SiTailwindcss /> },
    ],
    subTitle: '신규 사이트 및 관리자 사이트 개발',
    title: 'Hanwha Vision - STEP',
    notes: [
      {
        label: '내 몫',
        text: '프론트엔드 2명 중 한 명으로 파트너 포털의 신규 사이트와 관리자 사이트 주요 화면을 개발하고, 직군 사이에서 요구사항·API 스펙·일정을 조율했습니다.',
      },
      {
        label: '왜 골랐나',
        text: '검색 노출과 첫 화면 렌더링을 위해 SSR을 택했습니다. Jotai는 상태를 도메인 단위로 나누고 렌더링 영향을 줄이려고 골랐습니다.',
      },
      {
        label: '결과',
        text: 'next-intl과 Google 스프레드시트를 이어 번역 반영을 자동화했습니다.',
      },
    ],
    link: [
      {
        name: '서비스 링크',
        url: 'https://step.hanwhavision.com/kr',
      },
    ],
  },
  {
    key: 'Boundary',
    date: '2023.10 - 2024.10',
    experience: [
      'React 기반 CSR 구현',
      'React Query 기반 데이터 패칭 → 캐싱과 재시도',
      'Recoil 기반 전역 상태 관리',
      'next-intl + Google 스프레드시트 기반 다국어 시스템 → 글로벌 사용자 대응',
      'React PDF 기반 PDF 생성·다운로드 → 문서 자동화',
      'MUI·Ant Design·styled-components 기반 UI 개발',
    ],
    people: '기획 1, 디자인 1, 프론트엔드 3, 백엔드 3',
    stack: [
      { name: 'React', icon: <FaReact /> },
      { name: 'TypeScript', icon: <SiTypescript /> },
      { name: 'Ant Design', icon: <SiAntdesign /> },
      { name: 'React Query', icon: <SiReactquery /> },
      { name: 'Recoil', icon: <SiRecoil /> },
      { name: 'styled-components', icon: <SiStyledcomponents /> },
    ],
    subTitle: '제약 회사 내부 교육 및 증상, 약물 관리 프로젝트 구현',
    title: 'Dream Trial',
  },
  {
    key: 'Lawdians',
    date: '2023.05 - 2023.09',
    experience: [
      'Next.js 기반 SSR 구현 → SEO 최적화 및 초기 로딩 속도 개선',
      'Apollo Client + GraphQL 기반 API 연동',
      'graphql-ws 기반 실시간 기능(채팅) → 고객-관리자 실시간 소통',
      'Nodemailer + Axios 기반 메일 발송 → 사용자 요청 자동 처리',
      'Cheerio 기반 크롤링 → 외부 상품 데이터 자동 수집',
      'SCSS mixin 기반 반응형 스타일링',
      'react-js-pagination 기반 페이지네이션',
      'react-slick 기반 캐러셀 → 프로모션 및 핵심 콘텐츠 노출',
    ],
    people: '기획 1, 디자인 1, 프론트엔드 3, 백엔드 1',
    stack: [
      { name: 'Next.js', icon: <SiNextdotjs /> },
      { name: 'TypeScript', icon: <SiTypescript /> },
      { name: 'Sass(SCSS)', icon: <SiSass /> },
      { name: 'Apollo GraphQL', icon: <SiApollographql /> },
      { name: 'Axios', icon: <SiAxios /> },
    ],
    subTitle: '상품권 판매, IT 서비스 대행 사이트 구현',
    title: '방배사',
    soloNote: '방배사 랜딩 페이지는 혼자 만들었습니다.',
  },
  {
    key: 'Lawdians',
    date: '2023.07 - 2023.08',
    experience: [
      'Apollo Client + GraphQL 기반 API 연동',
      'React 기반 CSR 구현',
      'react-responsive 기반 반응형 구현',
      'Ant Design 기반 UI 설계·개발',
    ],
    people: '기획 1, 프론트엔드 1, 백엔드 1',
    stack: [
      { name: 'React', icon: <FaReact /> },
      { name: 'TypeScript', icon: <SiTypescript /> },
      { name: 'Ant Design', icon: <SiAntdesign /> },
      { name: 'Apollo GraphQL', icon: <SiApollographql /> },
      { name: 'styled-components', icon: <SiStyledcomponents /> },
    ],
    subTitle: '방배사 프로젝트 관리자 홈페이지 구현',
    title: '방배사 CMS',
  },
  /* 덜지니어스·20-Questions — 임시 숨김 (삭제하지 않음)
{
  key: 'Hanghae99',
  date: '2022.08 - 2022.09',
  experience: [
    'Socket.io 기반 실시간 기능(채팅/게임) → 사용자 간 즉각적 상호작용',
    'Redux Toolkit 기반 전역 상태 관리 → 상태 로직 단순화 및 유지보수성 향상',
    'React 기반 CSR 구현 → 사용자 상호작용 응답 속도 개선',
    'Axios 기반 API 요청/응답 처리 → 안정적 서버-클라이언트 통신',
    'Amazon S3·CloudFront·ACM 기반 HTTPS 배포 자동화 → 안정적 운영 및 보안 강화',
    'Kakao Login API 기반 소셜 로그인 → 간편한 인증 제공',
    'styled-components 기반 스타일링 → 일관된 스타일과 유지보수성 강화',
  ],
  people: '디자인 1, 프론트엔드 2, 백엔드 3',
  stack: [
    { name: 'React.js', icon: <FaReact /> },
    { name: 'redux-thunk', icon: <TbBrandRedux /> },
    { name: 'styled-components', icon: <SiStyledcomponents /> },
    { name: 'Socket.IO', icon: <SiSocketdotio /> },
    { name: 'Amazon S3', icon: <FaAmazon /> },
    { name: 'Amazon CloudFront', icon: <FaAmazon /> },
    { name: 'AWS Certificate Manager', icon: <FaAws /> },
    { name: 'Axios', icon: <SiAxios /> },
  ],
  subTitle: '1:1 턴제 심리 카드게임',
  title: '덜지니어스',
  link: [
    {
      name: '저장소 링크',
      url: 'https://github.com/Jone4865/TherGeniusGame',
    },
    {
      name: '관련 영상 링크',
      url: 'https://www.youtube.com/watch?v=ESSO1rTWOhY',
    },
  ],
},
{
  key: 'Hanghae99',
  date: '2022.08 - 2022.08',
  experience: [
    'Redux Toolkit 기반 전역 상태 관리 → 상태 로직 단순화 및 유지보수성 향상',
    'React 기반 CSR 구현 → 사용자 상호작용 응답 속도 개선',
    'Amazon S3·CloudFront 기반 배포 → 안정적 서비스 운영 환경',
    'Axios 기반 API 요청/응답 처리 → 서버-클라이언트 통신 효율화',
    'styled-components 기반 스타일링 → 일관된 스타일과 유지보수성 강화',
  ],
  people: '디자인 1, 프론트엔드 2, 백엔드 3',
  stack: [
    { name: 'React.js', icon: <FaReact /> },
    { name: 'react-redux', icon: <TbBrandRedux /> },
    { name: 'styled-components', icon: <SiStyledcomponents /> },
    { name: 'Axios', icon: <SiAxios /> },
  ],
  subTitle: '웹 스무고개 게임 구현',
  title: '20-Questions',
  link: [
    {
      name: '저장소 링크',
      url: 'https://github.com/Jone4865/20questions',
    },
  ],
},
*/
];

/** 이전 프로젝트 — 메인 카드 대신 간단한 타임라인으로 노출 (원본 데이터 유지) */
export const earlierProjects: Project[] = [
  {
    key: 'Lawdians',
    date: '2023.04 - 2023.05',
    experience: [
      'Apollo Client + GraphQL 기반 API 연동',
      'React 기반 CSR 구현',
      'react-responsive 기반 반응형 구현',
      'Ant Design 기반 UI 설계·개발',
    ],
    people: '기획 1, 프론트엔드 2, 백엔드 1',
    stack: [
      { name: 'React', icon: <FaReact /> },
      { name: 'TypeScript', icon: <SiTypescript /> },
      { name: 'Ant Design', icon: <SiAntdesign /> },
      { name: 'Apollo GraphQL', icon: <SiApollographql /> },
      { name: 'styled-components', icon: <SiStyledcomponents /> },
    ],
    subTitle: '자사 쇼핑몰 CMS 개발 대비 템플릿 구현',
    title: '자사 쇼핑몰 CMS 템플릿',
  },
  {
    key: 'Lawdians',
    date: '2023.02 - 2023.03',
    experience: [
      'Apollo Client + GraphQL 기반 API 연동',
      'React 기반 CSR 구현',
      'react-responsive 기반 반응형 구현',
      'Ant Design 기반 UI 설계·개발',
    ],
    people: '기획 1, 프론트엔드 2, 백엔드 1',
    stack: [
      { name: 'React', icon: <FaReact /> },
      { name: 'TypeScript', icon: <SiTypescript /> },
      { name: 'Ant Design', icon: <SiAntdesign /> },
      { name: 'Apollo GraphQL', icon: <SiApollographql /> },
      { name: 'styled-components', icon: <SiStyledcomponents /> },
    ],
    subTitle: '리얼파이 프로젝트 관리자 홈페이지 구현',
    title: '리얼파이 CMS',
  },
  {
    key: 'Lawdians',
    date: '2023.01 - 2023.02',
    experience: [
      'Next.js 기반 SSR 구현 → SEO 최적화 및 초기 로딩 속도 개선',
      'Nodemailer + Axios 기반 메일 발송 → 사용자 요청 자동 처리',
      'KakaoMap API 기반 지도 컴포넌트 → 위치 정보 제공',
      'SCSS mixin 기반 반응형 스타일링',
    ],
    people: '기획 1, 디자인 1, 프론트엔드 1',
    stack: [
      { name: 'Next.js', icon: <SiNextdotjs /> },
      { name: 'TypeScript', icon: <SiTypescript /> },
      { name: 'Sass(SCSS)', icon: <SiSass /> },
      { name: 'Axios', icon: <SiAxios /> },
    ],
    subTitle: '기업 홈페이지 구현',
    title: '로디언즈 홀딩스',
    link: [
      {
        name: '관련 영상 링크',
        url: 'https://drive.google.com/file/d/12jmJR7EIZw0DbMfhUEqaU9RaIU8XM2w0/view?usp=drive_link',
      },
    ],
  },
  {
    key: 'Lawdians',
    date: '2023.01',
    experience: [
      'Next.js 기반 SSR 구현 → SEO 최적화 및 초기 로딩 속도 개선',
      'react-responsive 기반 반응형 구현',
      'Storybook 기반 컴포넌트 문서화',
      'SCSS 기반 스타일링',
    ],
    people: '기획 1, 디자인 1, 프론트엔드 1',
    stack: [
      { name: 'Next.js', icon: <SiNextdotjs /> },
      { name: 'TypeScript', icon: <SiTypescript /> },
      { name: 'Sass(SCSS)', icon: <SiSass /> },
      { name: 'Storybook', icon: <SiStorybook /> },
    ],
    subTitle: '조각거래 플랫폼 랜딩페이지 구현',
    title: '리얼파이 랜딩페이지',
    link: [
      {
        name: '관련 영상 링크',
        url: 'https://drive.google.com/file/d/1-C0ixxMNVXRO6CDO9l-dtJPNETvxTWqG/view?usp=drive_link',
      },
    ],
  },
  {
    key: 'Lawdians',
    date: '2023.01',
    experience: [
      'Next.js 기반 SSR 구현 → SEO 최적화 및 초기 로딩 속도 개선',
      'Nodemailer + Axios 기반 메일 발송 → 사용자 요청 자동 처리',
      'SCSS mixin 기반 반응형 스타일링',
      'Storybook 기반 컴포넌트 문서화',
    ],
    people: '기획 1, 디자인 1, 프론트엔드 1',
    stack: [
      { name: 'Next.js', icon: <SiNextdotjs /> },
      { name: 'TypeScript', icon: <SiTypescript /> },
      { name: 'Sass(SCSS)', icon: <SiSass /> },
      { name: 'Storybook', icon: <SiStorybook /> },
      { name: 'Axios', icon: <SiAxios /> },
    ],
    subTitle: '마케팅 운용 및 운영 대행 사이트 랜딩페이지 구현',
    title: '감동기획 랜딩페이지',
    link: [
      {
        name: '관련 영상 링크',
        url: 'https://drive.google.com/file/d/1PvmixTpkjmTdYCh2hcXi-TlG_pLokSN7/view?usp=drive_link',
      },
    ],
  },
  {
    key: 'Lawdians',
    date: '2023.01',
    experience: [
      'Next.js 기반 SSR 구현 → SEO 최적화 및 초기 로딩 속도 개선',
      'Nodemailer + Axios 기반 메일 발송 → 사용자 요청 자동 처리',
      'Cheerio 기반 크롤링 → 외부 데이터 자동 수집',
      'SCSS mixin 기반 반응형 스타일링',
      'Storybook 기반 컴포넌트 문서화',
    ],
    people: '기획 1, 디자인 1, 프론트엔드 1',
    stack: [
      { name: 'Next.js', icon: <SiNextdotjs /> },
      { name: 'TypeScript', icon: <SiTypescript /> },
      { name: 'Sass(SCSS)', icon: <SiSass /> },
      { name: 'Storybook', icon: <SiStorybook /> },
      { name: 'Axios', icon: <SiAxios /> },
    ],
    subTitle: '상품권 판매, IT 서비스 대행 사이트 랜딩페이지',
    title: '방배사 랜딩페이지',
    soloNote: '혼자 만들었습니다.',
    link: [
      {
        name: '관련 영상 링크',
        url: 'https://drive.google.com/file/d/1vhBm38_C92M3ov5CCcB_MgwmsGebARqp/view?usp=drive_link',
      },
    ],
  },
];
