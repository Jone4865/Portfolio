/**
 * 프로젝트마다 보여 주는 화면 구성 그림의 설계.
 * 층 하나가 data/projects 의 경험 한 줄(exp = 그 줄의 순서)과 짝을 이룹니다.
 * 화면 속 문서 · 표 · 대화 내용은 그림을 채우려고 만든 예시이며 실제 서비스 데이터가 아닙니다.
 */
export type Box = { x: number; y: number; w: number; h: number };

type LayerBase = {
  /** 층 이름표 — 경험 줄의 기술 이름 */
  label: string;
  /** 짝이 되는 경험 줄의 순서(0부터) */
  exp: number;
  /** 화면 안 자리(%) */
  box: Box;
};

export type ScreenLayer = LayerBase &
  (
    | { kind: 'doc'; title: string; tools: string[]; lines: string[] }
    | { kind: 'approval'; title: string; steps: { role: string; state: string; done?: boolean }[] }
    | { kind: 'segment'; title: string; options: string[]; on: number; note: string }
    | { kind: 'toolbar'; tabs?: string[]; chips: string[]; on: number; action?: string }
    | { kind: 'table'; cols: string[]; rows: string[][]; pillCol?: number; pager?: number }
    | { kind: 'map'; places: string[] }
    | { kind: 'form'; fields: { label: string; value: string; error?: string }[]; submit: string }
    | { kind: 'pdf'; title: string; lines: string[]; action: string }
    | { kind: 'banner'; title: string; sub: string; count: number }
    | { kind: 'chat'; messages: { mine?: boolean; text: string }[] }
    | { kind: 'code'; lines: string[] }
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
        label: 'Toast UI Editor / Viewer',
        exp: 2,
        box: { ...SIDE, w: 47, h: 80 },
        title: '연차 사용 신청서',
        tools: ['굵게', '기울임', '링크', '표'],
        lines: [
          '신청 기간 — 3월 18일부터 3월 19일까지',
          '사유 — 개인 사정',
          '진행 중인 화면 작업은 공유 문서에 정리해 두었습니다.',
        ],
      },
      {
        kind: 'approval',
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
        label: '라이트/다크 · OS 테마',
        exp: 3,
        box: { x: 70, y: 64, w: 28, h: 31 },
        title: '화면 테마',
        options: ['라이트', '다크', '시스템'],
        on: 2,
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
        kind: 'toolbar',
        label: '영업 · 유지보수 도메인 분리',
        exp: 3,
        box: { ...SIDE, w: 77, h: 15 },
        tabs: ['영업', '유지보수'],
        chips: ['전체', '청구', '입금', '지연'],
        on: 0,
      },
      {
        kind: 'table',
        label: '정산관리(청구·입금·지연·상태)',
        exp: 1,
        box: { x: 21, y: 32, w: 77, h: 45 },
        cols: ['계약', '청구 금액', '상태'],
        rows: [
          ['ERP 구축 2차 중도금', '12,000,000', '청구'],
          ['전자결재 연동 개발', '4,400,000', '입금'],
          ['서버 점검 정기 계약', '880,000', '지연'],
        ],
        pillCol: 2,
      },
      {
        kind: 'toolbar',
        label: '조회 · 필터 · 정렬 · 엑셀 다운로드',
        exp: 2,
        box: { x: 21, y: 79, w: 77, h: 16 },
        chips: ['청구일 최신순', '3건'],
        on: -1,
        action: '엑셀 다운로드',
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
        box: { x: 3, y: 17, w: 55, h: 78 },
        places: ['대리점', '서비스 센터'],
      },
      {
        kind: 'table',
        label: 'next-intl + Google Spreadsheet',
        exp: 3,
        box: { x: 60, y: 17, w: 37, h: 36 },
        cols: ['키', 'KR', 'EN'],
        rows: [
          ['login.title', '로그인', 'Sign in'],
          ['nav.support', '지원', 'Support'],
        ],
      },
      {
        kind: 'form',
        label: 'React Hook Form + Zod',
        exp: 2,
        box: { x: 60, y: 56, w: 37, h: 39 },
        fields: [{ label: '이메일', value: 'name@company', error: '이메일 형식을 확인해 주세요' }],
        submit: '로그인',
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
        kind: 'table',
        label: 'React Query 데이터 패칭',
        exp: 1,
        box: { ...SIDE, w: 45, h: 80 },
        cols: ['항목', '구분', '상태'],
        rows: [
          ['투약 기록', '약물', '확인'],
          ['이상 반응 보고', '증상', '검토 중'],
          ['사내 교육 1차', '교육', '완료'],
          ['사내 교육 2차', '교육', '예정'],
        ],
        pillCol: 2,
      },
      {
        kind: 'pdf',
        label: 'React PDF 생성 / 다운로드',
        exp: 4,
        box: { x: 68, y: 15, w: 30, h: 52 },
        title: '교육 수료 확인서',
        lines: ['과정 — 사내 교육 1차', '상태 — 완료'],
        action: 'PDF 내려받기',
      },
      {
        kind: 'table',
        label: 'next-intl 다국어',
        exp: 3,
        box: { x: 68, y: 70, w: 30, h: 25 },
        cols: ['키', 'KR', 'EN'],
        rows: [['drug.title', '약물 관리', 'Medication']],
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
        label: 'react-slick 캐러셀',
        exp: 7,
        box: { x: 3, y: 17, w: 60, h: 33 },
        title: '상품권 프로모션',
        sub: '이번 주 진행 중인 행사',
        count: 3,
      },
      {
        kind: 'table',
        label: 'react-js-pagination',
        exp: 6,
        box: { x: 3, y: 53, w: 60, h: 42 },
        cols: ['상품', '가격'],
        rows: [
          ['상품권 1만원권', '10,000원'],
          ['상품권 3만원권', '30,000원'],
        ],
        pager: 3,
      },
      {
        kind: 'chat',
        label: 'graphql-ws 실시간 채팅',
        exp: 2,
        box: { x: 65, y: 17, w: 32, h: 78 },
        messages: [
          { text: '주문한 상품권은 언제 받을 수 있나요?' },
          { mine: true, text: '결제 확인 후 문자로 보내 드립니다.' },
          { text: '확인했습니다. 감사합니다.' },
        ],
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
        kind: 'table',
        label: 'Ant Design 관리자 화면',
        exp: 3,
        box: { ...SIDE, w: 44, h: 80 },
        cols: ['상품', '재고', '상태'],
        rows: [
          ['상품권 1만원권', '120', '판매 중'],
          ['상품권 3만원권', '48', '판매 중'],
          ['상품권 5만원권', '0', '품절'],
        ],
        pillCol: 2,
      },
      {
        kind: 'code',
        label: 'Apollo Client + GraphQL',
        exp: 0,
        box: { x: 67, y: 15, w: 31, h: 40 },
        lines: ['query Products {', '  products(page: 1) {', '    id name stock', '  }', '}'],
      },
      {
        kind: 'form',
        label: 'react-responsive 반응형',
        exp: 2,
        box: { x: 67, y: 58, w: 31, h: 37 },
        fields: [{ label: '상품명', value: '상품권 5만원권' }],
        submit: '저장',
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
