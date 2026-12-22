import { useState } from 'react';
import type { CSSProperties } from 'react';

import { aiWorkflow, hero, SECTION } from '../content';

import Icon from './Icon';
import { Button, Field, Frame, Head, Lead } from './layout.styles';
import { AiGrid, Principles, Team } from './aiWorkflow.styles';
import { delay } from './useReveal';
import WorkPanel from './WorkPanel';

/** 그림 속 예시 — 첫 화면 작업 패널과 같은 가상의 정산 목록 화면을 씁니다. */
const TRACE = [
  { kind: '컴포넌트', file: 'SettlementList.vue', pass: '화면에서 필터를 고릅니다.' },
  { kind: '컴포저블', file: 'useSettlementFilter.ts', pass: 'filter 값이 조회 조건으로 바뀝니다.' },
  { kind: '스토어', file: 'settlement.store.ts', pass: '조건에 맞는 rows 를 담습니다.' },
  { kind: 'API', file: 'GET /settlements', pass: '서버에서 목록을 받아 옵니다.' },
];

const LANES = [
  { name: '분석', tasks: [{ text: '데이터 흐름 정리', state: '완료' }] },
  {
    name: '구현',
    tasks: [
      { text: '필터 바 분리', state: '완료' },
      { text: '표 분리', state: '진행 중' },
    ],
  },
  { name: '리뷰', tasks: [{ text: '회귀 검토', state: '대기' }] },
];

const RULES = [
  '테스트를 먼저 작성한다',
  '기존 문구 · 스타일 · 동작은 바꾸지 않는다',
  '빌드가 통과한 뒤에 커밋한다',
  '왜 이렇게 고쳤는지 코드 근거로 설명한다',
];

type AiWorkflowProps = {
  /** 첫 화면에 작업 패널이 없는 판(C)에서는 이 섹션 위에 패널을 둡니다. */
  withPanel?: boolean;
};

/** AI와 함께 일하는 방식 — 쓰는 방식 세 가지를 화면 조각과 함께, 이어서 팀 생산성과 원칙 */
export default function AiWorkflow({ withPanel = false }: AiWorkflowProps) {
  const { title, lead, usage, productivity, principles, closing, link } = aiWorkflow;
  const [at, setAt] = useState(TRACE.length - 1);

  return (
    <>
      <Field data-tone="paper2" id={SECTION.ai} aria-labelledby="ai-title">
        <Frame>
          <AiGrid data-panel={withPanel ? 'true' : undefined}>
            <div className="hd">
              <Head id="ai-title" data-reveal>
                {title}
              </Head>
              <Lead data-reveal style={delay(1)}>
                {lead}
              </Lead>
            </div>

            {withPanel && (
              <div className="wide" data-reveal>
                <WorkPanel />
                <p className="note">{hero.panelNote}</p>
              </div>
            )}

            <figure className="f1" data-ui data-reveal aria-label="데이터 흐름 추적 예시">
              <figcaption>
                참조 추적 <small>예시</small>
              </figcaption>
              <ol>
                {TRACE.map((n, i) => (
                  <li key={n.file} style={{ '--depth': i } as CSSProperties}>
                    <button
                      type="button"
                      data-on={i <= at ? 'true' : undefined}
                      aria-pressed={i === at}
                      onPointerEnter={() => setAt(i)}
                      onFocus={() => setAt(i)}
                      onClick={() => setAt(i)}
                    >
                      <span>{n.kind}</span>
                      <code>{n.file}</code>
                    </button>
                  </li>
                ))}
              </ol>
              <p className="pass" aria-live="polite">
                {TRACE[at].pass}
              </p>
            </figure>
            <p className="t1" data-reveal style={delay(1)}>
              <b>{usage[0].label}</b> {usage[0].text}
            </p>

            <figure className="f2" data-ui data-reveal aria-label="나눠 맡긴 작업 예시">
              <figcaption>
                나눠 맡긴 작업 <small>예시</small>
              </figcaption>
              {LANES.map((lane) => (
                <div key={lane.name} className="lane">
                  <b>{lane.name}</b>
                  {lane.tasks.map((t) => (
                    <p key={t.text}>
                      {t.text}
                      <span data-state={t.state}>{t.state}</span>
                    </p>
                  ))}
                </div>
              ))}
            </figure>
            <p className="t2" data-reveal style={delay(1)}>
              <b>{usage[1].label}</b> {usage[1].text}
            </p>

            <figure className="f3" data-ui data-reveal aria-label="저장소에 둔 AI 작업 규칙 예시">
              <figcaption>
                <code>AI_RULES.md</code> <small>예시</small>
              </figcaption>
              <ul className="rules">
                {RULES.map((r) => (
                  <li key={r}>
                    <Icon name="check" size={12} />
                    {r}
                  </li>
                ))}
              </ul>
              <p className="hook">
                <span>
                  <Icon name="check" size={12} /> 테스트 통과
                </span>
                <span>
                  <Icon name="check" size={12} /> 빌드 통과
                </span>
                <span>커밋 허용</span>
              </p>
            </figure>
            <p className="t3" data-reveal style={delay(1)}>
              <b>{usage[2].label}</b> {usage[2].text}
            </p>
          </AiGrid>

          <Team>
            <h3 data-reveal>팀 생산성</h3>
            <ul>
              {productivity.map((line, i) => (
                <li key={line} data-reveal style={delay(i)}>
                  {line}
                </li>
              ))}
            </ul>
          </Team>
        </Frame>
      </Field>

      <Field data-tone="stage" aria-labelledby="principle-title">
        <Frame>
          <Principles>
            <div className="lead">
              <Head id="principle-title" data-reveal>
                원칙
              </Head>
              <p data-reveal style={delay(1)}>
                {closing}
              </p>
              <div data-reveal style={delay(2)}>
                <Button href={link.url} target="_blank" rel="noopener noreferrer" data-kind="quiet">
                  {link.name}
                  <Icon name="out" />
                </Button>
              </div>
            </div>
            <ol>
              {principles.map((line, i) => (
                <li key={line} data-reveal style={delay(i)}>
                  {line}
                </li>
              ))}
            </ol>
          </Principles>
        </Frame>
      </Field>
    </>
  );
}
