import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

import Icon from './Icon';
import type { ScreenLayer } from './projectScreens';
import { downloadCertificate, save } from './samplePdf';
import { emailOk, settleRows } from './useScreenDemo';
import type { Demo } from './useScreenDemo';

const won = (n: number) => n.toLocaleString('ko-KR');
const PLACES = ['대리점', '서비스 센터'];

/** 하나만 고르는 단추 묶음 */
function Choice<T extends string>({
  label,
  className,
  options,
  value,
  onPick,
}: {
  label: string;
  className: string;
  options: readonly T[];
  value: string;
  onPick: (v: T) => void;
}) {
  return (
    <div className={className} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={o === value} onClick={() => onPick(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

function Table({ cols, children }: { cols: ReactNode[]; children: ReactNode }) {
  return (
    <table>
      <thead>
        <tr>
          {cols.map((c, i) => (
            <th key={i} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}

function Chat({ first, answer, demo }: { first: string; answer: string; demo: Demo }) {
  const { d, set } = demo;
  const logRef = useRef<HTMLDivElement>(null);
  const count = d.chat.length;
  /** 마지막 말이 내 것이면 답을 기다리는 중입니다. */
  const waiting = count > 0 && d.chat[count - 1].mine;
  useEffect(() => {
    if (!waiting) return undefined;
    const id = window.setTimeout(
      () => set((now) => ({ chat: [...now.chat, { mine: false, text: answer }] })),
      900,
    );
    return () => window.clearTimeout(id);
    // set 은 매번 새로 만들어지지만 하는 일은 같습니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, waiting, answer]);
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [count]);
  return (
    <div className="f-chat">
      <div className="log" role="log" aria-label="채팅" ref={logRef}>
        <p>{first}</p>
        {d.chat.map((m, i) => (
          <p key={i} data-mine={m.mine ? 'true' : undefined}>
            {m.text}
          </p>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const box = e.currentTarget.elements.namedItem('text') as HTMLInputElement;
          const text = box.value.trim();
          if (!text) return;
          box.value = '';
          set((now) => ({ chat: [...now.chat, { mine: true, text }] }));
        }}
      >
        <input
          name="text"
          aria-label="답장"
          placeholder="답장 쓰기"
          autoComplete="off"
          spellCheck={false}
          maxLength={60}
        />
        <button type="submit" className="btn">
          보내기
        </button>
      </form>
    </div>
  );
}

/** 층 하나의 내용 — 단추와 입력 칸이 실제로 움직입니다. */
export default function Face({ layer, demo }: { layer: ScreenLayer; demo: Demo }) {
  const { d, set } = demo;
  switch (layer.kind) {
    case 'doc': {
      const has = (t: string) => (d.tools as string[]).includes(t);
      return (
        <div
          className="f-doc"
          data-bold={has('굵게')}
          data-italic={has('기울임')}
          data-list={has('목록')}
        >
          {layer.tools.length > 0 && (
            <div className="tools" role="group" aria-label="글 꾸미기">
              {layer.tools.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={has(t)}
                  onClick={() =>
                    set((now) => ({
                      tools: now.tools.includes(t)
                        ? now.tools.filter((x) => x !== t)
                        : [...now.tools, t],
                    }))
                  }
                >
                  {t}
                </button>
              ))}
            </div>
          )}
          <b>
            {layer.title}
            {d.approved && <span className="stamp">결재 완료</span>}
          </b>
          {layer.lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      );
    }
    case 'approval':
      return (
        <div className="f-rows">
          <b>{layer.title}</b>
          {layer.steps.map((s) => {
            const done = s.done || d.approved;
            return (
              <p key={s.role}>
                {s.role}
                <span className="pill" data-on={done ? 'true' : undefined}>
                  {done && !s.done ? '승인' : s.state}
                </span>
              </p>
            );
          })}
          <button
            type="button"
            className="btn"
            data-quiet={d.approved ? 'true' : undefined}
            onClick={() => set({ approved: !d.approved })}
          >
            {d.approved ? '승인 취소' : '대표로 승인'}
          </button>
        </div>
      );
    case 'segment':
      return (
        <div className="f-seg">
          <b>{layer.title}</b>
          <Choice
            className="seg"
            label={layer.title}
            options={['라이트', '다크', '시스템'] as const}
            value={d.theme}
            onPick={(theme) => set({ theme })}
          />
          <p className="note">{layer.note}</p>
        </div>
      );
    case 'settle':
      return (
        <div className="f-bar">
          <Choice
            className="tabs"
            label="구분"
            options={layer.tabs}
            value={d.side}
            onPick={(side) => set({ side })}
          />
          <Choice
            className="chips"
            label="상태로 거르기"
            options={layer.chips}
            value={d.state}
            onPick={(state) => set({ state })}
          />
        </div>
      );
    case 'settleTable': {
      const rows = settleRows(d);
      return (
        <div className="f-table">
          <Table cols={layer.cols}>
            {rows.map((r) => (
              <tr key={r.name}>
                <td>{r.name}</td>
                <td>{r.on}</td>
                <td>{won(r.amount)}</td>
                <td>
                  <span className="pill" data-warn={r.state === '지연' ? 'true' : undefined}>
                    {r.state}
                  </span>
                </td>
              </tr>
            ))}
          </Table>
          {rows.length === 0 && <p className="none">조건에 맞는 계약이 없습니다.</p>}
        </div>
      );
    }
    case 'settleTools': {
      const rows = settleRows(d);
      const csv = () =>
        save(
          new Blob(
            [
              '\ufeff' +
                ['계약,청구일,청구 금액,상태', ...rows.map((r) => [r.name, r.on, r.amount, r.state].join(','))].join('\n'), // prettier-ignore
            ],
            { type: 'text/csv;charset=utf-8' },
          ),
          '정산관리-예시.csv',
        );
      return (
        <div className="f-bar">
          <button type="button" className="chip" onClick={() => set({ oldest: !d.oldest })}>
            청구일 {d.oldest ? '오래된순' : '최신순'}
          </button>
          <span role="status">
            {rows.length}건 {won(rows.reduce((n, r) => n + r.amount, 0))}원
          </span>
          <button type="button" className="btn" disabled={!rows.length} onClick={csv}>
            CSV 다운로드
          </button>
        </div>
      );
    }
    case 'langTable':
      return (
        <div className="f-table f-lang">
          <Table
            cols={[
              '키',
              ...[false, true].map((en) => (
                <button
                  key={String(en)}
                  type="button"
                  aria-pressed={d.en === en}
                  aria-label={en ? '영어로 보기' : '한국어로 보기'}
                  onClick={() => set({ en })}
                >
                  {en ? 'EN' : 'KR'}
                </button>
              )),
            ]}
          >
            {layer.rows.map((r) => (
              <tr key={r.key}>
                <td>{r.key}</td>
                <td data-on={d.en ? undefined : 'true'}>{r.kr}</td>
                <td data-on={d.en ? 'true' : undefined}>{r.en}</td>
              </tr>
            ))}
          </Table>
        </div>
      );
    case 'listTable': {
      const rows = layer.rows.filter((r) => d.filter === '전체' || r[layer.filterCol] === d.filter);
      return (
        <div className="f-table">
          <Choice
            className="chips"
            label="구분으로 거르기"
            options={layer.filters}
            value={d.filter}
            onPick={(filter) => set({ filter })}
          />
          <Table cols={layer.cols}>
            {rows.map((r) => (
              <tr key={r[0]}>
                {r.map((c, i) => (
                  <td key={c}>{i === r.length - 1 ? <span className="pill">{c}</span> : c}</td>
                ))}
              </tr>
            ))}
          </Table>
        </div>
      );
    }
    case 'pages':
      return (
        <div className="f-table">
          <Table cols={layer.cols}>
            {layer.pages[d.page].map((r) => (
              <tr key={r[0]}>
                {r.map((c) => (
                  <td key={c}>{c}</td>
                ))}
              </tr>
            ))}
          </Table>
          <div className="pager" role="group" aria-label="쪽">
            {layer.pages.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${i + 1}쪽`}
                aria-pressed={i === d.page}
                onClick={() => set({ page: i })}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      );
    case 'map':
      return (
        <div className="f-map">
          <svg viewBox="0 0 220 160" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <g data-zoom={d.pin}>
              <path
                className="road"
                d="M-10 52 80 70l70-46 80 30M80 70l24 100M150 24l-12-40M-10 118l114 4 126-26"
              />
              <path className="water" d="M-10 150c40-18 70-6 110 0s90-14 130-6v30H-10Z" />
              <circle
                className="pin"
                data-on={d.pin === 0 ? 'true' : undefined}
                cx="80"
                cy="70"
                r="7"
              />
              <circle
                className="pin"
                data-on={d.pin === 1 ? 'true' : undefined}
                cx="138"
                cy="104"
                r="7"
              />
            </g>
          </svg>
          <Choice
            className="places"
            label="지도에서 보기"
            options={d.en ? ['Dealer', 'Service center'] : PLACES}
            value={(d.en ? ['Dealer', 'Service center'] : PLACES)[d.pin]}
            onPick={(v) => set({ pin: v === '대리점' || v === 'Dealer' ? 0 : 1 })}
          />
        </div>
      );
    case 'email': {
      const ok = emailOk(d.email);
      const t = d.en
        ? {
            label: 'Email',
            bad: 'Check the email format',
            good: 'Email format is valid',
            go: 'Sign in',
          }
        : {
            label: '이메일',
            bad: '이메일 형식을 확인해 주세요',
            good: '형식이 맞습니다',
            go: '로그인',
          };
      return (
        <form
          className="f-form"
          noValidate
          lang={d.en ? 'en' : undefined}
          onSubmit={(e) => {
            e.preventDefault();
            set({ sent: true });
          }}
        >
          <label data-error={ok ? undefined : 'true'}>
            <span className="lbl">{t.label}</span>
            {/* 예시 화면이라 자동 완성으로 실제 메일이 들어가지 않게 text 로 둡니다. */}
            <input
              type="text"
              inputMode="email"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              value={d.email}
              aria-invalid={!ok}
              onChange={(e) => set({ email: e.target.value, sent: false })}
            />
          </label>
          <p className={ok ? 'ok' : 'err'} role="status">
            {ok ? t.good : t.bad}
          </p>
          <button type="submit" className="btn" disabled={!ok}>
            {t.go}
            {d.sent && ok && <Icon name="check" size={12} />}
          </button>
        </form>
      );
    }
    case 'pdf': {
      const title = d.en ? 'Certificate' : '수료 확인서';
      const lines = d.en
        ? [`Name: ${d.person || 'Your name'}`, 'Course: Training 1']
        : [`이름: ${d.person || '이름을 적어 보십시오'}`, '과정: 사내 교육 1차'];
      return (
        <div className="f-pdf">
          <div className="sheet">
            <b>{title}</b>
            {lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
          <div className="line">
            <input
              aria-label="수료자 이름"
              placeholder={d.en ? 'Name' : '이름'}
              autoComplete="off"
              spellCheck={false}
              maxLength={12}
              value={d.person}
              onChange={(e) => set({ person: e.target.value })}
            />
            <button
              type="button"
              className="btn"
              onClick={() =>
                downloadCertificate(title, lines, '포트폴리오 화면에서 만든 예시 문서입니다.')
              }
            >
              PDF 다운로드
            </button>
          </div>
        </div>
      );
    }
    case 'banner': {
      const n = layer.slides.length;
      return (
        <div className="f-banner">
          <div className="slides" style={{ transform: `translateX(${d.slide * -100}%)` }}>
            {layer.slides.map((s, i) => (
              <div key={s.title} aria-hidden={i !== d.slide}>
                <b>{s.title}</b>
                <p>{s.sub}</p>
              </div>
            ))}
          </div>
          <div className="turn">
            <button
              type="button"
              aria-label="이전 배너"
              onClick={() => set({ slide: (d.slide + n - 1) % n })}
            >
              <Icon name="prev" size={14} />
            </button>
            <span role="status">
              {d.slide + 1} / {n}
            </span>
            <button
              type="button"
              aria-label="다음 배너"
              onClick={() => set({ slide: (d.slide + 1) % n })}
            >
              <Icon name="next" size={14} />
            </button>
          </div>
        </div>
      );
    }
    case 'chat':
      return <Chat first={layer.first} answer={layer.answer} demo={demo} />;
    case 'stock':
      return (
        <div className="f-table f-stock">
          <Table cols={['상품', '재고', '상태']}>
            {d.products.map((p, i) => {
              const by = (n: number) =>
                set((now) => ({
                  products: now.products.map((x, k) =>
                    k === i ? { ...x, stock: Math.max(0, x.stock + n) } : x,
                  ),
                  saved: `stock: ${Math.max(0, p.stock + n)}`,
                }));
              return (
                <tr key={i}>
                  <td>
                    <button
                      type="button"
                      className="name"
                      aria-pressed={d.picked === i}
                      aria-label={`${p.name} 고치기`}
                      onClick={() => set({ picked: i, draft: p.name })}
                    >
                      {p.name}
                    </button>
                  </td>
                  <td>
                    <span className="count">
                      <button
                        type="button"
                        aria-label={`${p.name} 재고 줄이기`}
                        onClick={() => by(-1)}
                      >
                        <Icon name="minus" size={12} />
                      </button>
                      {p.stock}
                      <button
                        type="button"
                        aria-label={`${p.name} 재고 늘리기`}
                        onClick={() => by(1)}
                      >
                        <Icon name="plus" size={12} />
                      </button>
                    </span>
                  </td>
                  <td>
                    <span className="pill" data-warn={p.stock ? undefined : 'true'}>
                      {p.stock ? '판매 중' : '품절'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </Table>
        </div>
      );
    case 'query':
      return (
        <pre className="f-code">
          <code>
            {(d.saved
              ? ['mutation {', '  updateProduct(', `    ${d.saved}`, '  ) { id name stock }', '}']
              : ['query Products {', '  products {', '    id name stock', '  }', '}']
            ).join('\n')}
          </code>
        </pre>
      );
    case 'product':
      return (
        <form
          className="f-form"
          onSubmit={(e) => {
            e.preventDefault();
            const name = d.draft.trim();
            if (!name) return;
            set((now) => ({
              products: now.products.map((x, k) => (k === now.picked ? { ...x, name } : x)),
              saved: `name: "${name}"`,
            }));
          }}
        >
          <label>
            <span className="lbl">상품명</span>
            <input
              autoComplete="off"
              spellCheck={false}
              maxLength={16}
              value={d.draft}
              onChange={(e) => set({ draft: e.target.value })}
            />
          </label>
          <button type="submit" className="btn" disabled={!d.draft.trim()}>
            저장
          </button>
        </form>
      );
    default:
      return null;
  }
}
