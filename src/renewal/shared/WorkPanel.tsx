import { useEffect, useMemo, useRef, useState } from 'react';

import Icon from './Icon';
import {
  beatsFor,
  settleRows,
  sortRows,
  STATUS_LABEL,
  STEPS,
  TASK,
  won,
  ZONES,
} from './workPanel.data';
import type { Beat, SettleStatus, SortKey, ZoneId } from './workPanel.data';
import { Panel } from './workPanel.styles';

type Filter = 'all' | SettleStatus;

const FILTERS: Filter[] = ['all', 'billed', 'paid', 'late'];
const DONE = STEPS.length;
/** 다음 일이 나타나기까지의 간격(ms) */
const PACE: Record<Beat['t'], number> = {
  log: 760,
  trace: 520,
  tests: 460,
  split: 620,
  rule: 260,
  diff: 520,
};

const COLUMNS: { key: SortKey; label: string; num?: boolean; opt?: boolean }[] = [
  { key: 'contract', label: '계약' },
  { key: 'billedOn', label: '청구일', opt: true },
  { key: 'billed', label: '청구 금액', num: true },
  { key: 'paid', label: '입금 금액', num: true, opt: true },
];

const reducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function downloadCsv(rows: typeof settleRows) {
  const head = ['계약', '구분', '청구일', '청구 금액', '입금 금액', '상태'];
  const body = rows.map((r) =>
    [r.contract, r.kind, r.billedOn, r.billed, r.paid, STATUS_LABEL[r.status]].join(','),
  );
  // 엑셀이 한글을 바로 읽도록 BOM 을 붙입니다.
  const blob = new Blob(['﻿' + [head.join(','), ...body].join('\n')], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '정산목록-예시.csv';
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * 첫 화면의 작업 패널 — 왼쪽은 실제로 걸러지고 정렬되는 정산 목록, 오른쪽은 그 화면을 고치는 AI 작업.
 * AI 가 맡은 일은 스스로 진행되고, 범위 확정과 반영 승인처럼 사람이 정할 자리에서는 멈춰서 방문자를 기다립니다.
 */
export default function WorkPanel() {
  const rootRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // ── 왼쪽: 정산 목록
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'billedOn', dir: -1 });
  const rows = useMemo(() => {
    const kept = filter === 'all' ? settleRows : settleRows.filter((r) => r.status === filter);
    return sortRows(kept, sort.key, sort.dir);
  }, [filter, sort]);
  const totals = useMemo(
    () =>
      rows.reduce((t, r) => ({ billed: t.billed + r.billed, paid: t.paid + r.paid }), {
        billed: 0,
        paid: 0,
      }),
    [rows],
  );
  const countOf = (f: Filter) =>
    f === 'all' ? settleRows.length : settleRows.filter((r) => r.status === f).length;

  // ── 오른쪽: AI 작업 흐름
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState(0);
  const [view, setView] = useState<number | null>(null);
  const [picked, setPicked] = useState<Record<ZoneId, boolean>>({
    filter: true,
    table: true,
    summary: true,
  });
  const zones = useMemo(() => ZONES.filter((z) => picked[z.id]), [picked]);
  const zoneIds = useMemo(() => zones.map((z) => z.id), [zones]);
  const beats = useMemo(() => (step < DONE ? beatsFor(step, zoneIds) : []), [step, zoneIds]);
  const running = started && step < DONE && shown < beats.length;
  const atGate = started && shown >= beats.length && (step === 0 || step === 2);

  // 패널이 화면에 들어오면 분석을 시작합니다.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setStarted(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started || step >= DONE) return undefined;
    if (shown < beats.length) {
      if (reducedMotion()) {
        setShown(beats.length);
        return undefined;
      }
      const id = setTimeout(() => setShown((s) => s + 1), PACE[beats[shown].t]);
      return () => clearTimeout(id);
    }
    // 구현이 끝나면 사람 손을 거치지 않고 리뷰로 넘어갑니다.
    if (step === 1) {
      const id = setTimeout(
        () => {
          setStep(2);
          setShown(0);
        },
        reducedMotion() ? 0 : 700,
      );
      return () => clearTimeout(id);
    }
    return undefined;
  }, [started, step, shown, beats]);

  const advance = () => {
    setView(null);
    setShown(0);
    setStep((s) => s + 1);
  };
  const restart = () => {
    setView(null);
    setShown(0);
    setStep(0);
  };

  const has = (t: Beat['t']) => beats.slice(0, shown).some((b) => b.t === t);
  const traced = step < DONE && (step > 0 || has('trace'));
  const split = step === 2 || (step === 1 && has('split'));
  const passed =
    step >= 2
      ? zones.length
      : step === 1
        ? beats.slice(0, shown).reduce((n, b) => (b.t === 'tests' ? b.passed : n), 0)
        : 0;
  const testsWritten = step >= 2 || (step === 1 && has('tests'));
  const ruleDone = (i: number) => {
    if (i === 2) return step >= DONE;
    if (step >= 2) return true;
    return step === 1 && beats.slice(0, shown).some((b) => b.t === 'rule' && b.index === i);
  };

  // 지금 보고 있는 단계의 기록 — 끝난 단계는 전체를, 진행 중인 단계는 나타난 데까지만 보여 줍니다.
  const viewing = view ?? Math.min(step, DONE - 1);
  const viewBeats =
    viewing < step ? beatsFor(viewing, zoneIds) : viewing === step ? beats.slice(0, shown) : [];
  const viewPassed = viewing < step ? zones.length : passed;

  // 기록이 늘면 맨 아래(가장 새 줄)가 보이게 합니다.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [viewing, viewBeats.length, viewPassed]);

  const toggleZone = (id: ZoneId) =>
    setPicked((p) => {
      const next = { ...p, [id]: !p[id] };
      // 범위가 비면 진행할 수 없으니 마지막 하나는 남깁니다.
      return ZONES.some((z) => next[z.id]) ? next : p;
    });

  const onSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: 1 }));

  const zoneProps = (id: ZoneId) => {
    const z = ZONES.find((x) => x.id === id);
    const index = zones.findIndex((x) => x.id === id);
    const inScope = picked[id];
    return {
      className: 'wp-zone',
      'data-on': traced && inScope ? 'true' : undefined,
      tag: traced && inScope && z && (
        <span className="wp-tag" data-pass={split && index < passed ? 'true' : undefined}>
          {split ? <code>{z.file}</code> : z.name}
          {split && index < passed && <Icon name="check" size={12} />}
        </span>
      ),
    };
  };
  const zf = zoneProps('filter');
  const zt = zoneProps('table');
  const zs = zoneProps('summary');

  return (
    <Panel ref={rootRef} data-ui data-theme={theme} aria-label="작업 패널 — 정산 목록과 AI 작업">
      <header className="wp-bar">
        <span className="wp-mark" aria-hidden />
        <span className="wp-crumb">
          정산 <i aria-hidden>/</i> <b>정산 목록</b>
        </span>
        <span className="wp-sample">예시 데이터</span>
        <div className="wp-seg" role="group" aria-label="패널 테마">
          {(['light', 'dark'] as const).map((t) => (
            <button key={t} type="button" aria-pressed={theme === t} onClick={() => setTheme(t)}>
              {t === 'light' ? '라이트' : '다크'}
            </button>
          ))}
        </div>
      </header>

      <div className="wp-body">
        <section className="wp-screen" aria-label="정산 목록">
          <div className="wp-title">
            <p className="wp-h">정산 목록</p>
            <span className="wp-count">{rows.length}건</span>
            <button type="button" className="wp-btn" onClick={() => downloadCsv(rows)}>
              <Icon name="download" size={14} />
              CSV 다운로드
            </button>
          </div>

          <div className={zf.className} data-on={zf['data-on']}>
            {zf.tag}
            <div className="wp-filter" role="group" aria-label="상태로 거르기">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                >
                  {f === 'all' ? '전체' : STATUS_LABEL[f]}
                  <span>{countOf(f)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={zt.className} data-on={zt['data-on']}>
            {zt.tag}
            <table>
              <thead>
                <tr>
                  {COLUMNS.map((c) => (
                    <th
                      key={c.key}
                      scope="col"
                      className={[c.num ? 'num' : '', c.opt ? 'opt' : ''].join(' ')}
                      aria-sort={
                        sort.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'
                      }
                    >
                      <button type="button" onClick={() => onSort(c.key)}>
                        {c.label}
                        <span className="wp-dir" data-dir={sort.key === c.key ? sort.dir : 0}>
                          <Icon name="sort" size={12} />
                        </span>
                      </button>
                    </th>
                  ))}
                  <th scope="col">상태</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <span className="wp-contract">{r.contract}</span>
                      <span className="wp-kind">{r.kind}</span>
                    </td>
                    <td className="opt">{r.billedOn}</td>
                    <td className="num">{won(r.billed)}</td>
                    <td className="num opt">{r.paid ? won(r.paid) : '-'}</td>
                    <td>
                      <span className="wp-pill" data-status={r.status}>
                        {STATUS_LABEL[r.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={zs.className} data-on={zs['data-on']}>
            {zs.tag}
            <dl className="wp-sum">
              <dt>보이는 {rows.length}건 합계</dt>
              <dd>
                <span>청구</span> {won(totals.billed)}
              </dd>
              <dd>
                <span>입금</span> {won(totals.paid)}
              </dd>
            </dl>
          </div>
        </section>

        <section className="wp-ai" aria-label="AI 작업">
          <div className="wp-ai-in">
            <div className="wp-task">
              <p className="wp-h">{TASK.title}</p>
              <p>
                <code>{TASK.source}</code> · 화면은 그대로, 구조만
              </p>
            </div>

            <ol className="wp-steps">
              {STEPS.map((s, i) => {
                const state = i < step ? 'done' : i === step ? 'now' : 'wait';
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      data-state={state}
                      aria-current={viewing === i ? 'step' : undefined}
                      onClick={() => setView(i === Math.min(step, DONE - 1) ? null : i)}
                    >
                      <span className="wp-dot">
                        {state === 'done' && <Icon name="check" size={11} />}
                      </span>
                      <b>{s.name}</b>
                      <small>{s.tool}</small>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="wp-log" ref={logRef} aria-live="polite">
              {viewing > step && <p className="wp-idle">앞 단계의 결정을 기다리고 있습니다.</p>}
              {viewBeats.map((b, i) => {
                if (b.t === 'log') {
                  return (
                    <p key={i} className="wp-line" data-who={b.who}>
                      <span>{b.who === 'ai' ? 'AI' : '나'}</span>
                      {b.text}
                    </p>
                  );
                }
                if (b.t === 'diff') {
                  return (
                    <pre key={i} className="wp-diff">
                      <code>
                        <span className="del">
                          - {`<!-- ${TASK.source}: 필터·표·합계가 한 파일 -->`}
                        </span>
                        {zones.map((z) => (
                          <span key={z.id} className="add">
                            + {z.code}
                          </span>
                        ))}
                      </code>
                    </pre>
                  );
                }
                return null;
              })}
              {viewing === 1 && (viewing < step || testsWritten) && (
                <ul className="wp-tests">
                  {zones.map((z, i) => (
                    <li key={z.id} data-pass={i < viewPassed ? 'true' : undefined}>
                      <span className="wp-res">{i < viewPassed ? '통과' : '실패'}</span>
                      {z.test}
                    </li>
                  ))}
                </ul>
              )}
              {running && viewing === step && <span className="wp-cursor" aria-hidden />}
            </div>

            <div className="wp-gate">
              {step === 0 && atGate && (
                <>
                  <p>나눌 범위를 정해 주십시오.</p>
                  <div className="wp-scope">
                    {ZONES.map((z) => (
                      <label key={z.id}>
                        <input
                          type="checkbox"
                          checked={picked[z.id]}
                          onChange={() => toggleZone(z.id)}
                        />
                        {z.name}
                      </label>
                    ))}
                  </div>
                  <button type="button" className="wp-go" onClick={advance}>
                    이 범위로 진행
                  </button>
                </>
              )}
              {step === 2 && atGate && (
                <>
                  <p>근거를 확인하셨으면 반영합니다.</p>
                  <button type="button" className="wp-go" onClick={advance}>
                    확인하고 반영
                  </button>
                </>
              )}
              {step >= DONE && (
                <>
                  <p>반영했습니다. 화면은 그대로이고 구조만 바뀌었습니다.</p>
                  <button type="button" className="wp-btn" onClick={restart}>
                    처음부터 다시
                  </button>
                </>
              )}
              {!atGate && step < DONE && (
                <p className="wp-wait">{started ? 'AI가 진행하고 있습니다.' : '대기 중'}</p>
              )}
            </div>

            <ul className="wp-rules" aria-label="저장소에 둔 작업 규칙">
              {TASK.rules.map((r, i) => (
                <li key={r} data-done={ruleDone(i) ? 'true' : undefined}>
                  <span className="wp-box">{ruleDone(i) && <Icon name="check" size={11} />}</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </Panel>
  );
}
