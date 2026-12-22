# Portfolio

프론트엔드 개발자 **채종원**의 포트폴리오 사이트입니다. 풀페이지 섹션 스크롤, 라이트/다크 테마, Three.js 배경, 프로젝트 카드로 경력과 스택을 소개합니다.

**Live:** https://jone4865-portfolio.pages.dev/

## 빠른 시작

```bash
yarn install
yarn start      # http://localhost:3000
```

Node 18+ 권장. [Create React App](https://create-react-app.dev/) (`react-scripts` 5) 기반입니다.

## 환경 변수

**필요 없음.** API 키·백엔드 URL 등 외부 설정 없이 `yarn start` / `yarn build`만으로 동작합니다. 정적 콘텐츠·3D 모델은 `public/`·`src/data/`에 포함됩니다.

## 검증

```bash
yarn install
yarn build                    # production 빌드 (CI·Vercel과 동일)
yarn test --watchAll=false    # Jest 1회 실행
yarn format:check             # Prettier 검사
```

## 제약

<!-- prettier-ignore-start -->
| 항목 | 내용 |
|---|---|
| **CRA** | `react-scripts` 5 — eject 없이 webpack 설정 변경 불가 |
| **Node** | 18+ 권장 (`engines` 미고정, 로컬·Vercel Node 18 호환) |
| **모바일 3D** | `BodyBackground`·`BodyScene`은 **데스크톱만** 렌더 (`useResponsive` mobile 분기) |
| **reduced motion** | `prefers-reduced-motion: reduce`이면 3D 배경·섹션 스냅 스크롤 애니메이션 비활성 |
| **라우트** | `/`, `/test`만 메인 레이아웃. 그 외는 404 전용 레이아웃 (사이드바·3D 없음) |
<!-- prettier-ignore-end -->

## 스크립트

```bash
yarn start          # 개발 서버 (포트 3000)
yarn build          # production 빌드
yarn test           # Jest + Testing Library (watch 모드)
yarn test --watchAll=false   # CI용 1회 실행
yarn format         # Prettier 전체 포맷
yarn format:check   # Prettier 검사만
```

## 페이지·라우트

| 경로    | 설명                                                 |
| ------- | ---------------------------------------------------- |
| `/`     | 메인 — 히어로, 소개, 프로젝트 카드, 그 전의 작업, AI |
| `/test` | UI 컴포넌트 데모 (Button, Input, CardGallery 등)     |
| `*`     | 404 (`src/page/404.tsx`)                             |

라우팅은 `src/App.tsx` → `app/AppShell.tsx`의 `react-router-dom` Routes에서 처리합니다.

### 디자인 판 세 가지 (`src/renewal`)

첫 페이지(`/`)는 같은 내용을 세 가지 구성으로 보여 줍니다. 왼쪽 아래 '디자인 판' 단추, 주소 `?v=`, 명령 팔레트(⌘K)로 바꾸고 마지막 선택을 `localStorage` 의 `portfolio-variant` 에 기억합니다.

| `?v=`      | 판             | 구성                                                   |
| ---------- | -------------- | ------------------------------------------------------ |
| `ab`       | 스크롤 장면    | 작업 패널 첫 화면 + 프로젝트 스크롤 장면(GSAP)         |
| `a`        | 제품 화면      | 작업 패널 첫 화면 + 목록에서 골라 보는 프로젝트        |
| `c` (기본) | 플레이그라운드 | 3D 블록 첫 화면(three) + 따라오는 연락처 + 평범한 목록 |

내용은 `src/data` 를 `src/renewal/content.tsx` 가 읽어 세 판에 똑같이 넘깁니다. 한 판으로 정하면 `RenewalRoot.tsx` 에서 그 판의 `Page` 만 남기고 `variant.ts` · `VariantSwitch.tsx` · 나머지 `variant*` 폴더를 지웁니다. 아래 섹션 구조와 테마 · 3D · 사이드바 설명은 리뉴얼 전 화면(`src/page/index.tsx`)의 것입니다.

### 메인(`/`) 섹션 구조

`constants/layout.ts`의 `SECTION_BASE = 2`(히어로·소개) + `data/projects.tsx` 항목 수 + `TRAILING_SECTIONS = 2`(그 전의 작업·AI)만큼 풀페이지 섹션이 이어집니다.

| 섹션 | 컴포넌트                         | 내용                                         |
| ---- | -------------------------------- | -------------------------------------------- |
| 0    | `HomeHeroCard` + `HeroWireframe` | 타이핑 히어로, wireframe 3D                  |
| 1    | `IntroSection`                   | 자기소개 (`data/introContent.tsx`)           |
| 2…   | `ProjectCard` × N                | 프로젝트별 경력·스택·링크                    |
| N+2  | `EarlierWorkSection`             | 그 전의 작업 타임라인 (`earlierProjects`)    |
| N+3  | `AiWorkflowSection`              | AI와 함께 일하는 방식 (`data/aiWorkflow.ts`) |

데스크톱: 휠·키보드(↑↓)로 섹션 스냅 이동, `PageIndicator`로 점프. 모바일: 사이드바 높이를 고려한 스크롤 오프셋(`useSectionNavigation`). 하단 `GlobalScrollHint`로 다음 섹션 안내.

## 테마

- `contexts/ThemeContext.tsx` — `isDarkMode` 상태
- `data/themes.ts` — `lightTheme` / `darkTheme` (styled-components theme)
- `themeContext.storage.ts` — `localStorage`에 선택 저장
- 사이드바 테마 토글 (`component/sider/sider.tsx`)

기본값은 다크 모드입니다.

## 3D·배경

| 컴포넌트        | 위치                     | 조건                                                   |
| --------------- | ------------------------ | ------------------------------------------------------ |
| `BodyScene`     | `app/BodyBackground.tsx` | 데스크톱, `/`·`/test`만, `prefers-reduced-motion` 아님 |
| `HeroWireframe` | 히어로 카드 내부         | wireframe Canvas                                       |
| `MacbookModel`  | BodyScene                | GLB (`public/models/`)                                 |

Three.js + `@react-three/fiber` + `@react-three/drei`. 상수는 `constants/three/`에 분리합니다.

## 사이드바

`component/sider/sider.tsx` — 프로필(`data/profile.ts`), 장점 아이콘, 기술 스택·경력(`data/siderTech.tsx`), 학력, 테마 토글. 데스크톱·태블릿 레일(`SIDER_RAIL = 300px`), 모바일은 상단 블록으로 재배치됩니다.

## 데이터 수정

| 파일                    | 내용                                                      |
| ----------------------- | --------------------------------------------------------- |
| `data/profile.ts`       | 이름, 연락처, 학력, 장점                                  |
| `data/projects.tsx`     | 프로젝트 카드(`projects`)·그 전의 작업(`earlierProjects`) |
| `data/aiWorkflow.ts`    | AI와 함께 일하는 방식 섹션 카피                           |
| `data/themes.ts`        | 색·간격 테마 토큰                                         |
| `data/siderTech.tsx`    | 사이드바 기술·경력 그룹                                   |
| `data/introContent.tsx` | 소개 섹션 카피                                            |
| `data/heroTyping.ts`    | 히어로 타이핑 steps                                       |

## 스택

React 18 · TypeScript 5.6 · styled-components · Motion 14 (`motion/react`) · GSAP 3.15 (ScrollTrigger, 늦게 받음) · Three.js · react-router-dom 6 · react-typical

## 폴더 구조

```
src/
├── app/           AppShell, BodyBackground (전역 3D)
├── page/          메인·404·UI 데모, sections/, navigation/
├── component/     ui/, sider/, hero/, background/, charts/, CardGallery …
├── hooks/         useResponsive, useSectionNavigation, useSidebarHeight
├── data/          프로필, 프로젝트, 테마, 정적 콘텐츠
├── constants/     layout, animations, three/
├── types/         도메인·components props
├── contexts/      ThemeContext
└── styled/        GlobalStyle, theme re-export
```

import는 `tsconfig.json` `baseUrl: "src"` 절대 경로를 사용합니다. 상세 규칙은 [CONVENTIONS.md](./CONVENTIONS.md)를 참고하세요.

## 문서

- [아키텍처](docs/ARCHITECTURE.md) — 라우팅, 섹션 네비게이션, 3D·테마, 빌드
- [CONVENTIONS.md](./CONVENTIONS.md) — 포맷, import, 파일 네이밍

## 움직임

섹션은 모두 `position: fixed` 로 겹쳐 있고 스크롤 높이만 깔려 있어, 예전엔 스크롤해도 화면이 그대로 있다가 한 화면을 다 내려야 툭 바뀌었습니다. 지금은 GSAP ScrollTrigger 가 섹션 사이를 스크롤에 묶어 잇습니다(`src/scroll/scrollStory.ts`). 카드는 제자리 앞 반 화면 동안 아래에서 올라오며 안쪽 덩어리가 위에서부터 차례로 짙어지고, 제자리 근처에선 머물고, 뒤 반 화면 동안 위로 물러납니다. 보이는 섹션은 제자리 사이 가운데에서 바뀝니다(`src/scroll/sectionPosition.ts`). 히어로가 물러나는 동안 3D 키보드는 카메라가 살짝 뒤로 · 위로 빠지고 흰 주광은 낮아지고 주황 역광은 올라갑니다. 키보드는 눌림 · 기울기 · 빛이 가라앉으면 그리지 않고 유령 타이핑 글자 때만 깨어나며, DPR 상한(1.75, 휴대폰 1.5)은 그대로입니다. 스크롤에 묶인 것은 GSAP, 누름 · 올림 반응(칩 · 링크 · 404 단추 · 아래 안내 단추)과 사이드바 펼침은 Motion(`motion/react`, `motion/mini`)이 맡고 한 요소를 둘이 같이 움직이지 않습니다. GSAP 조각(약 46KB)은 첫 화면 JS 에 넣지 않고 load 뒤 쉬는 틈에 받으며, 못 받으면 예전처럼 섹션이 바로 바뀌고 움직임 줄이기 설정이면 받지 않습니다. 맨 아래 진행 막대는 라이브러리 없이 스크롤 위치대로 늘어납니다.

## 첫 화면 글(`#first-paint`)

기본 판의 첫 화면 글은 `public/index.html` 에 미리 적어 두어 스크립트를 기다리지 않고 그려집니다. 판이 그려지는 순간 `PageC` 가 지웁니다. 첫 화면의 문구 · 글자 크기 · 여백을 바꾸면 `index.html` 도 같이 고칩니다(문구는 `firstPaint.test.ts` 가 확인합니다).

## 배포

Cloudflare Pages 프로젝트 `jone4865-portfolio` 에 올립니다(Vercel 에는 올리지 않습니다 — `vercel.json` 이 push 때 Vercel 자동 배포를 막습니다).

```bash
yarn build
npx --yes wrangler@4 pages deploy build --project-name jone4865-portfolio --branch main --commit-hash $(git rev-parse HEAD)
```

빌드 뒤 `postbuild` 가 `index.html` 을 `404.html` 로 복사합니다. 없는 주소는 상태 404 로 같은 앱의 404 화면을 보여 주고, `/test` 는 `public/_redirects` 로 살립니다. 클라이언트 경로를 더하면 `_redirects` 에도 적습니다. `react-scripts build` 를 직접 부르면 `postbuild` 가 돌지 않으니 `yarn build` 나 `npm run build` 를 씁니다.

## 3D 모델 attribution

`public/models/ATTRIBUTION.txt` 참고.
