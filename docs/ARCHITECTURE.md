# Portfolio 아키텍처

## 앱 셸

```
App.tsx
└── BrowserRouter
    └── AppShell
        ├── /        → RenewalRoot (본 묶음)
        ├── /v2/     → GlassRoot (lazy, 전역 스타일이 따로)
        ├── /test    → UI 컴포넌트 데모 (lazy)
        └── *        → 404 (lazy)
```

## 첫 페이지 (`src/renewal`)

```
RenewalRoot            전역 스타일, 등장 움직임, 주소의 #자리, 명령 팔레트(⌘K)
└── HomePage
    ├── HudBar         이름 · 섹션 · 메일 · 전화 · 찾기
    ├── Playground     제목(WaveTitle) + 3D 무대(BlocksStage) + 찾기 칸 + 프로젝트 이름
    ├── ProjectDrawer  고른 프로젝트 서랍(<dialog>)
    ├── WorkList       프로젝트 여섯(ProjectScreen + ProjectDetail)
    ├── AiWorkflow     일하는 방식과 작업 패널(WorkPanel)
    ├── About · Lists  소개, 이전 프로젝트, 기술 스택
    └── Contact
```

내용은 `src/data` 가 원본이고 `renewal/content.tsx` 가 묶어 넘깁니다. 프로젝트를 더하면 목록 · 첫 화면 블록 · 찾기에 같이 나타납니다. 화면 설계가 없는 프로젝트는 `projectScreens.ts` 의 `screenFor` 가 간단한 화면을 만듭니다.

## 유리 창 버전 (`src/glass`, `/v2/`)

- 두 버전의 단추는 라우터가 아니라 새로 여는 링크입니다. `build/v2/index.html` 은 `scripts/makeV2.js` 가 `index.html` 에서 첫 화면 글을 빼고 만듭니다. canonical · og 는 기본 버전 것 그대로입니다.
- `GlassStage` 의 글과 타일은 실제 DOM 이고, 그 위에 `fog/FogPane`(WebGL 한 장)이 김을 그립니다. 34%를 닦거나, 톡 누르거나, 단추를 누르거나, 키보드 초점이 들어오면 다 걷힙니다. 모션 줄이기 설정이거나 WebGL 이 없으면 처음부터 맑습니다.
- `CareerRail` 은 카드 번호(소수) 하나로 레일과 카드 층을 같이 옮깁니다. 달과 카드 번호의 변환은 `timeline.ts` 에 있습니다.
- 용수철과 놓는 속도 계산은 `spring.ts` 입니다.

## 첫 화면의 입력 흐름

```
실제 키보드 ─┐
3D 키캡   ──┼─> useKeySearch 의 query ─> findProjects ─> 블록 솟음 · 결과 알림 · 이름 강조
입력 칸   ──┘                                            └─ Enter ─> ProjectDrawer
```

- 전역 `keydown` 은 첫 화면이 보이고, 서랍 · 팔레트가 닫혀 있고, 다른 입력 칸에 초점이 없고, ⌘ · Ctrl · Alt 가 없을 때만 받습니다. 글자 키를 누르면 입력 칸으로 초점을 옮겨 그 글자부터 적힙니다.
- 3D 키는 손을 뗄 때 글자를 넣습니다. 누른 채 8px 넘게 밀면 스크롤로 보고 무릅니다. 입력 칸에 초점을 주지 않아 휴대폰 자판이 올라오지 않습니다.
- 3D 캔버스는 `aria-hidden` 이고, 같은 일을 하는 입력 칸과 단추 목록이 옆에 있습니다.

## 3D 장면 (`stage/blocksScene.ts`)

- three 는 `BlocksStage` 가 첫 화면이 그려진 뒤 동적으로 받습니다. `keySearch.test.ts` 가 정적 import 를 막습니다.
- 배치는 `blocksLayout.ts` 하나를 3D 와 평평한 판이 같이 읽습니다. 599px 이하는 휴대폰 자판 배열입니다.
- 키캡은 크기별 형태와 글자 그림 한 장을 같이 쓰고, 움직임이 가라앉거나 화면 밖이면 그리지 않습니다.

## 프로젝트 화면

`projectScreens.ts` 가 층의 자리와 짝이 되는 한 일(`exp`)을 정하고, `ScreenFaces.tsx` 가 층의 내용을 그립니다. 상태는 화면마다 `useScreenDemo` 하나라서 한 층을 만지면 다른 층도 바뀝니다. 559px 이하에서는 줄여 넣지 않고 `main` 층만 제 크기로 펼칩니다. PDF 는 캔버스 그림을 담은 한 장을 `samplePdf.ts` 가 직접 만듭니다.

## 빌드 · 시험

| 명령                         | 설명                             |
| ---------------------------- | -------------------------------- |
| `yarn build`                 | 타입 검사 + 번들 + `404.html`    |
| `yarn test --watchAll=false` | 찾기 규칙, 화면 조작, 첫 화면 글 |
| `yarn format:check`          | Prettier                         |

배포는 [README](../README.md#배포)를 봅니다.
