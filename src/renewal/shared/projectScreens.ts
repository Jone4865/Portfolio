/**
 * 프로젝트마다 보여 주는 화면 구성 그림의 설계.
 * 층 하나가 data/projects 의 경험 한 줄(exp = 그 줄의 순서)과 짝을 이룹니다.
 * 층 안의 단추와 입력 칸은 ScreenFaces 에서 실제로 움직입니다.
 * 화면 속 문서 · 표 · 대화 내용은 그림을 채우려고 만든 예시이며 실제 서비스 데이터가 아닙니다.
 */
export type Box = { x: number; y: number; w: number; h: number };

export type DocTool = '굵게' | '기울임' | '목록';

type LayerBase = {
  /** 층 이름표 — 경험 줄의 기술 이름 */
  label: string;
  /** 짝이 되는 경험 줄의 순서(0부터) */
  exp: number;
  /** 화면 안 자리(%) */
  box: Box;
  /** 휴대폰 폭에서 남기는 층 — 줄여 넣지 않고 크게 펼칩니다. */
  main?: boolean;
};

export type ScreenLayer = LayerBase &
  (
    | { kind: 'doc'; title: string; tools: DocTool[]; lines: string[] }
    | { kind: 'approval'; title: string; steps: { role: string; state: string; done?: boolean }[] }
    | { kind: 'segment'; title: string; note: string }
    | { kind: 'settle'; tabs: string[]; chips: string[] }
    | { kind: 'settleTable'; cols: string[] }
    | { kind: 'settleTools' }
    | { kind: 'langTable'; rows: { key: string; kr: string; en: string }[] }
    | { kind: 'listTable'; cols: string[]; rows: string[][]; filters: string[]; filterCol: number }
    | { kind: 'map' }
    | { kind: 'email' }
    | { kind: 'pdf' }
    | { kind: 'banner'; slides: { title: string; sub: string }[] }
    | { kind: 'pages'; cols: string[]; pages: string[][][] }
    | { kind: 'chat'; first: string; answer: string }
    | { kind: 'stock' }
    | { kind: 'query' }
    | { kind: 'product' }
  );

export type ScreenSpec = {
  shell: { layout: 'side' | 'top'; product: string; nav: string[]; on: number; title: string };
  layers: ScreenLayer[];
};

const SIDE = { x: 21, y: 15 };

export const projectScreens: Record<string, ScreenSpec> = {
  'hr-system': {
    shell: {
      layout: 'side',
      product: 'HR System',
      nav: ['인사', '문서', '전자계약', '전자결재', '공지'],
      on: 3,
      title: '전자결재',
    },
    layers: [
      {
        kind: 'doc',
        label: 'TOAST UI Editor/Viewer',
        exp: 2,
        box: { ...SIDE, w: 47, h: 80 },
        title: '연차 사용 신청서',
        tools: ['굵게', '기울임', '목록'],
        lines: [
          '신청 기간: 3월 18일부터 3월 19일까지',
          '사유: 개인 사정',
          '진행 중인 화면 작업은 공유 문서에 정리해 두었습니다.',
        ],
      },
      {
        kind: 'approval',
        main: true,
        label: '전자결재',
        exp: 5,
        box: { x: 70, y: 15, w: 28, h: 46 },
        title: '결재선',
        steps: [
          { role: '기안', state: '상신', done: true },
          { role: '팀장', state: '승인', done: true },
          { role: '대표', state: '대기' },
        ],
      },
      {
        kind: 'segment',
        main: true,
        label: '라이트/다크 · OS 테마',
        exp: 3,
        box: { x: 70, y: 64, w: 28, h: 31 },
        title: '화면 테마',
        note: '문서 미리보기는 따로 적용',
      },
    ],
  },
  saleser: {
    shell: {
      layout: 'side',
      product: 'Saleser',
      nav: ['영업', '유지보수', '정산'],
      on: 2,
      title: '정산관리',
    },
    layers: [
      {
        kind: 'settle',
        main: true,
        label: '영업 · 유지보수 도메인 분리',
        exp: 3,
        box: { ...SIDE, w: 77, h: 15 },
        tabs: ['영업', '유지보수'],
        chips: ['전체', '청구', '입금', '지연'],
      },
      {
        kind: 'settleTable',
        main: true,
        label: '정산관리(청구·입금·지연·상태)',
        exp: 1,
        box: { x: 21, y: 32, w: 77, h: 47 },
        cols: ['계약', '청구일', '청구 금액', '상태'],
      },
      {
        kind: 'settleTools',
        main: true,
        label: '조회 · 필터 · 정렬 · 엑셀 다운로드',
        exp: 2,
        box: { x: 21, y: 81, w: 77, h: 15 },
      },
    ],
  },
  step: {
    shell: {
      layout: 'top',
      product: 'STEP',
      nav: ['제품', '지원', '파트너'],
      on: 1,
      title: 'KR',
    },
    layers: [
      {
        kind: 'map',
        label: 'Google Maps API',
        exp: 4,
        box: { x: 3, y: 17, w: 39, h: 78 },
      },
      {
        kind: 'langTable',
        main: true,
        label: 'next-intl + Google 스프레드시트',
        exp: 3,
        box: { x: 44, y: 17, w: 53, h: 36 },
        rows: [
          { key: 'login.title', kr: '로그인', en: 'Sign in' },
          { key: 'nav.support', kr: '지원', en: 'Support' },
        ],
      },
      {
        kind: 'email',
        main: true,
        label: 'React Hook Form + Zod',
        exp: 2,
        box: { x: 44, y: 56, w: 53, h: 39 },
      },
    ],
  },
  'dream-trial': {
    shell: {
      layout: 'side',
      product: 'Dream Trial',
      nav: ['교육', '증상', '약물'],
      on: 2,
      title: '약물 관리',
    },
    layers: [
      {
        kind: 'listTable',
        label: 'React Query 데이터 패칭',
        exp: 1,
        box: { ...SIDE, w: 38, h: 80 },
        cols: ['항목', '구분', '상태'],
        rows: [
          ['투약 기록', '약물', '확인'],
          ['이상 반응 보고', '증상', '검토'],
          ['사내 교육 1차', '교육', '완료'],
          ['사내 교육 2차', '교육', '예정'],
        ],
        filters: ['전체', '교육', '증상', '약물'],
        filterCol: 1,
      },
      {
        kind: 'pdf',
        main: true,
        label: 'React PDF 생성·다운로드',
        exp: 4,
        box: { x: 61, y: 15, w: 37, h: 52 },
      },
      {
        kind: 'langTable',
        main: true,
        label: 'next-intl 다국어',
        exp: 3,
        box: { x: 61, y: 70, w: 37, h: 25 },
        rows: [{ key: 'pdf.title', kr: '수료 확인서', en: 'Certificate' }],
      },
    ],
  },
  bangbaesa: {
    shell: {
      layout: 'top',
      product: '방배사',
      nav: ['상품권', 'IT 서비스 대행', '고객센터'],
      on: 0,
      title: '로그인',
    },
    layers: [
      {
        kind: 'banner',
        main: true,
        label: 'react-slick 캐러셀',
        exp: 7,
        box: { x: 3, y: 17, w: 60, h: 33 },
        slides: [
          { title: '상품권 프로모션', sub: '이번 주 진행 중인 행사' },
          { title: 'IT 서비스 대행', sub: '문의부터 견적까지 한 화면에서' },
          { title: '고객센터', sub: '실시간 채팅으로 답변' },
        ],
      },
      {
        kind: 'pages',
        label: 'react-js-pagination',
        exp: 6,
        box: { x: 3, y: 53, w: 60, h: 42 },
        cols: ['상품', '가격'],
        pages: [
          [
            ['상품권 1만 원', '10,000원'],
            ['상품권 3만 원', '30,000원'],
          ],
          [
            ['상품권 5만 원', '50,000원'],
            ['상품권 10만 원', '100,000원'],
          ],
          [['상품권 30만 원', '300,000원']],
        ],
      },
      {
        kind: 'chat',
        main: true,
        label: 'graphql-ws 실시간 채팅',
        exp: 2,
        box: { x: 65, y: 17, w: 32, h: 78 },
        first: '주문한 상품권은 언제 받을 수 있나요?',
        answer: '확인했습니다. 감사합니다.',
      },
    ],
  },
  'bangbaesa-cms': {
    shell: {
      layout: 'side',
      product: '방배사 CMS',
      nav: ['상품', '주문', '문의'],
      on: 0,
      title: '상품 관리',
    },
    layers: [
      {
        kind: 'stock',
        main: true,
        label: 'Ant Design 관리자 화면',
        exp: 3,
        box: { ...SIDE, w: 44, h: 80 },
      },
      {
        kind: 'query',
        label: 'Apollo Client + GraphQL',
        exp: 0,
        box: { x: 67, y: 15, w: 31, h: 40 },
      },
      {
        kind: 'product',
        main: true,
        label: 'react-responsive 반응형',
        exp: 2,
        box: { x: 67, y: 58, w: 31, h: 37 },
      },
    ],
  },
};

/** 설계가 없는 프로젝트(나중에 더해진 것)는 경험 줄로 간단한 화면을 만듭니다. */
export function screenFor(id: string, title: string, experience: string[]): ScreenSpec {
  const spec = projectScreens[id];
  if (spec) return spec;
  return {
    shell: { layout: 'side', product: title, nav: ['개요'], on: 0, title },
    layers: [
      {
        kind: 'doc',
        label: title,
        exp: 0,
        box: { ...SIDE, w: 77, h: 80 },
        title,
        tools: [],
        lines: experience.slice(0, 4),
      },
    ],
  };
}
