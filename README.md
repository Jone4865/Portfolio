# Portfolio

프론트엔드 개발자 **채종원**의 포트폴리오 사이트입니다. 첫 화면의 3D 키보드로 프로젝트를 찾고, 프로젝트마다 화면을 직접 만져 볼 수 있습니다.

**Live:** https://jone4865-portfolio.pages.dev/

## 빠른 시작

```bash
yarn install
yarn start      # http://localhost:3000
```

Node 24 기준. [Create React App](https://create-react-app.dev/) (`react-scripts` 5) 기반입니다.

## 환경 변수

**필요 없음.** API 키·백엔드 URL 등 외부 설정 없이 `yarn start` / `yarn build`만으로 동작합니다. 정적 콘텐츠는 `src/data/`에 있습니다.

## 검증

```bash
yarn install
yarn build                    # production 빌드
yarn test --watchAll=false    # Jest 1회 실행
yarn format:check             # Prettier 검사
```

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

| 경로    | 설명                                                                                   |
| ------- | -------------------------------------------------------------------------------------- |
| `/`     | 첫 화면 · 프로젝트 · 일하는 방식 · 소개 · 연락처                                       |
| `/v2/`  | 유리 창 버전 — 저절로 닦이는 유리, 올해까지 넘어오는 연도 레일, 같은 내용(`src/glass`) |
| `/test` | UI 컴포넌트 데모 (Button, Input, CardGallery 등)                                       |
| `*`     | 404 (`src/page/404.tsx`)                                                               |

라우팅은 `src/App.tsx` → `app/AppShell.tsx`의 `react-router-dom` Routes에서 처리합니다. 예전 디자인 판 주소(`?v=`)는 무시합니다.

## 첫 페이지의 상호작용 (`src/renewal`)

| 자리          | 동작                                                                                             | 파일                                      |
| ------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| 첫 화면       | 실제 키보드 · 3D 키캡 · 입력 칸으로 프로젝트 찾기. 맞는 블록이 솟고 Enter 로 열림                | `useKeySearch.ts`, `stage/`               |
| 제목          | 키를 칠 때마다 누른 자리에서 물결                                                                | `shared/WaveTitle.tsx`                    |
| 프로젝트 화면 | 결재 · 거르기 · 언어 바꾸기 · 형식 검사 · PDF · 채팅 · 재고 고치기. 한 일에 올리면 층으로 벌어짐 | `shared/ScreenFaces.tsx`, `ProjectScreen` |
| 스크롤        | 프로젝트 화면의 층이 스크롤에 맞춰 모임(CSS view timeline, 지원하지 않으면 처음부터 모인 모습)   | `shared/projectScreen.styles.ts`          |
| 기술 스택     | 프로젝트마다 쓴 기술을 적고, 전체 기술은 아래에 누르지 않는 목록으로 둠                          | `shared/Sections.tsx`                     |

- 찾기의 글자는 화면의 `<input>` 하나가 원본입니다. 한글은 자판 키로 바꿔 비교해서 `ㅂㅂㅅ` 과 `qqt` 가 같은 결과입니다(`stage/keySearch.ts`).
- 화면 속 데이터는 모두 예시이고 어디에도 보내지 않습니다.
- `prefers-reduced-motion: reduce` 이거나 WebGL 이 없으면 3D 대신 같은 배치의 평평한 판이 나오고, 찾기는 똑같이 됩니다.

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

React 18 · TypeScript 5.6 · styled-components · Three.js (첫 화면이 그려진 뒤 받음) · react-router-dom 6 · Motion (404 · `/test` 만)

## 폴더 구조

```
src/
├── app/           AppShell (라우팅)
├── renewal/       첫 페이지 — HomePage, shared/ (섹션), stage/ (3D 무대)
├── page/          404 · UI 데모
├── component/     ui/, palette/ (⌘K), CardGallery …
├── hooks/         useResponsive, useIdleReady …
├── data/          프로필, 프로젝트, 테마, 정적 콘텐츠
├── constants/     layout, responsive, theme
├── types/         도메인 · components props
├── contexts/      ThemeContext
└── styled/        GlobalStyle, theme re-export
```

import는 `tsconfig.json` `baseUrl: "src"` 절대 경로를 사용합니다. 상세 규칙은 [CONVENTIONS.md](./CONVENTIONS.md)를 참고하세요.

## 문서

- [아키텍처](docs/ARCHITECTURE.md) — 앱 셸, 첫 페이지, 3D 장면, 시험
- [CONVENTIONS.md](./CONVENTIONS.md) — 포맷, import, 파일 네이밍

## 첫 화면 글(`#first-paint`)

첫 화면 글은 `public/index.html` 에 미리 적어 두어 스크립트를 기다리지 않고 그려집니다. 화면이 그려지는 순간 `HomePage` 가 지웁니다. 첫 화면의 문구 · 글자 크기 · 여백을 바꾸면 `index.html` 도 같이 고칩니다(문구는 `firstPaint.test.ts` 가 확인합니다).

## 배포

Cloudflare Pages 프로젝트 `jone4865-portfolio` 에 올립니다(Vercel 에는 올리지 않습니다 — `vercel.json` 이 push 때 Vercel 자동 배포를 막습니다).

```bash
yarn build
npx --yes wrangler@4 pages deploy build --project-name jone4865-portfolio --branch main --commit-hash $(git rev-parse HEAD)
```

빌드 뒤 `postbuild` 가 `index.html` 을 `404.html` 로 복사하고, 보안 머리말(CSP · 틀 막기)을 `build/_headers` 에 붙입니다(바깥 주소를 새로 쓰면 `scripts/headers.js` 목록에 더합니다). 없는 주소는 상태 404 로 같은 앱의 404 화면을 보여 주고, `/test` 는 `public/_redirects` 로 살립니다. 클라이언트 경로를 더하면 `_redirects` 에도 적습니다. `react-scripts build` 를 직접 부르면 `postbuild` 가 돌지 않으니 `yarn build` 나 `npm run build` 를 씁니다.
