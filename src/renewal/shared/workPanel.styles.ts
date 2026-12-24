import styled, { keyframes } from 'styled-components';

const lineIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
`;

const blink = keyframes`
  0%, 55% { opacity: 1; }
  56%, 100% { opacity: 0; }
`;

/** 작업 패널 — 관리자 화면의 선 · 모서리 · 숫자 정렬을 그대로 씁니다(data-ui). */
export const Panel = styled.div`
  --ui-bg: #ffffff;
  --ui-bg2: #f7f7f8;
  --ui-fill: #efeff2;
  --ui-line: #e3e3e8;
  --ui-row: #eeeef1;
  --ui-ink: #15171c;
  --ui-soft: #636771;
  --ui-code: #f1f1f4;
  --ui-ok: #166b3f;
  --ui-ok-bg: #e2f3e9;
  --ui-bad: #a5301a;
  --ui-bad-bg: #fde7e2;

  &[data-theme='dark'] {
    --ui-bg: #17181b;
    --ui-bg2: #1c1d21;
    --ui-fill: #26282d;
    --ui-line: #2f3137;
    --ui-row: #26282d;
    --ui-ink: #eeeef0;
    --ui-soft: #a0a3ad;
    --ui-code: #121315;
    --ui-ok: #7fd3a4;
    --ui-ok-bg: #173224;
    --ui-bad: #ff9c88;
    --ui-bad-bg: #3a1b15;
  }

  overflow: hidden;
  border-radius: 10px;
  background: var(--ui-bg);
  color: var(--ui-ink);
  font-size: 13px;
  line-height: 1.4;
  letter-spacing: 0;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;

  .wp-h {
    font-size: 15px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  code {
    font-family: var(--mono);
    font-size: 0.92em;
  }

  button {
    cursor: pointer;
    transition:
      background-color 0.15s ease,
      border-color 0.15s ease,
      color 0.15s ease,
      transform 0.15s var(--ease);
  }

  button:active {
    transform: scale(0.97);
  }

  .wp-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 44px;
    padding: 0 14px;
    border-bottom: 1px solid var(--ui-line);
  }

  .wp-mark {
    width: 14px;
    height: 14px;
    flex: none;
    border-radius: 3px;
    background: var(--ui-ink);
  }

  .wp-crumb {
    color: var(--ui-soft);
    white-space: nowrap;
  }

  .wp-crumb i {
    margin: 0 2px;
    font-style: normal;
  }

  .wp-crumb b {
    color: var(--ui-ink);
    font-weight: 600;
  }

  .wp-sample {
    margin-left: auto;
    color: var(--ui-soft);
    font-size: 12px;
    white-space: nowrap;
  }

  .wp-seg {
    display: inline-flex;
    padding: 2px;
    border-radius: 6px;
    background: var(--ui-fill);
  }

  .wp-seg button {
    height: 26px;
    padding: 0 10px;
    border: 0;
    border-radius: 4px;
    background: transparent;
    color: var(--ui-soft);
    font-size: 12px;
    font-weight: 500;
  }

  .wp-seg button[aria-pressed='true'] {
    background: var(--ui-bg);
    color: var(--ui-ink);
  }

  .wp-body {
    display: grid;
    grid-template-columns: minmax(0, 1.62fr) minmax(0, 1fr);
    min-height: 548px;
  }

  .wp-screen {
    min-width: 0;
    padding: 18px 18px 16px;
  }

  .wp-title {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 16px;
  }

  .wp-title .wp-h {
    font-size: 18px;
  }

  .wp-count {
    color: var(--ui-soft);
    font-variant-numeric: tabular-nums;
  }

  .wp-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 30px;
    padding: 0 10px;
    border: 1px solid var(--ui-line);
    border-radius: 6px;
    background: var(--ui-bg);
    font-size: 12.5px;
    font-weight: 500;
    white-space: nowrap;
  }

  .wp-btn:hover {
    background: var(--ui-fill);
  }

  .wp-title .wp-btn {
    margin-left: auto;
  }

  .wp-zone {
    position: relative;
    margin-bottom: 14px;
    border-radius: 6px;
    outline: 1.5px solid transparent;
    outline-offset: 4px;
    transition: outline-color 0.3s ease;
  }

  .wp-zone[data-on] {
    outline-color: var(--accent);
  }

  .wp-tag {
    position: absolute;
    top: -13px;
    right: 8px;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 20px;
    padding: 0 7px;
    border-radius: 4px;
    background: var(--accent);
    color: #0b0b0c;
    font-size: 11.5px;
    font-weight: 600;
    white-space: nowrap;
    animation: ${lineIn} 0.3s var(--ease) both;
  }

  .wp-filter {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .wp-filter button {
    height: 30px;
    padding: 0 10px;
    border: 1px solid var(--ui-line);
    border-radius: 6px;
    background: transparent;
    color: var(--ui-soft);
    font-size: 12.5px;
    font-weight: 500;
  }

  .wp-filter button:hover {
    color: var(--ui-ink);
  }

  .wp-filter button span {
    margin-left: 6px;
    font-variant-numeric: tabular-nums;
  }

  .wp-filter button[aria-pressed='true'] {
    border-color: var(--ui-ink);
    background: var(--ui-ink);
    color: var(--ui-bg);
  }

  .wp-zone:has(table) {
    min-height: 324px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-variant-numeric: tabular-nums;
  }

  th {
    height: 34px;
    padding: 0 10px;
    border-bottom: 1px solid var(--ui-line);
    color: var(--ui-soft);
    font-size: 12px;
    font-weight: 500;
    text-align: left;
    white-space: nowrap;
  }

  th:nth-child(2) {
    width: 68px;
  }

  th:nth-child(3),
  th:nth-child(4) {
    width: 108px;
  }

  th:last-child {
    width: 64px;
  }

  th.num,
  td.num {
    text-align: right;
  }

  th button {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 34px;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font-weight: inherit;
  }

  th button:hover {
    color: var(--ui-ink);
  }

  .wp-dir {
    display: inline-flex;
    opacity: 0.35;
  }

  .wp-dir[data-dir='1'],
  .wp-dir[data-dir='-1'] {
    opacity: 1;
    color: var(--ui-ink);
  }

  .wp-dir[data-dir='1'] {
    transform: scaleY(-1);
  }

  td {
    height: 48px;
    padding: 0 10px;
    border-bottom: 1px solid var(--ui-row);
    white-space: nowrap;
    transition: background-color 0.12s ease;
  }

  tbody tr:hover td {
    background: var(--ui-bg2);
  }

  .wp-contract,
  .wp-kind {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .wp-contract {
    font-weight: 500;
  }

  .wp-kind {
    color: var(--ui-soft);
    font-size: 11.5px;
  }

  .wp-pill {
    display: inline-flex;
    align-items: center;
    height: 20px;
    padding: 0 7px;
    border-radius: 4px;
    background: var(--ui-fill);
    font-size: 11.5px;
    font-weight: 600;
  }

  .wp-pill[data-status='paid'] {
    background: var(--ui-ok-bg);
    color: var(--ui-ok);
  }

  .wp-pill[data-status='late'] {
    background: var(--ui-bad-bg);
    color: var(--ui-bad);
  }

  .wp-zone:last-child {
    margin-bottom: 0;
  }

  .wp-sum {
    display: flex;
    align-items: center;
    gap: 16px;
    height: 40px;
    padding: 0 10px;
    border-radius: 6px;
    background: var(--ui-bg2);
    font-variant-numeric: tabular-nums;
  }

  .wp-sum dt {
    margin-right: auto;
    color: var(--ui-soft);
  }

  .wp-sum dd {
    font-weight: 600;
    white-space: nowrap;
  }

  .wp-sum dd span {
    margin-right: 4px;
    color: var(--ui-soft);
    font-weight: 400;
  }

  .wp-ai {
    position: relative;
    min-width: 0;
    border-left: 1px solid var(--ui-line);
    background: var(--ui-bg2);
  }

  .wp-ai-in {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 18px;
  }

  .wp-task .wp-h + p {
    margin-top: 2px;
    color: var(--ui-soft);
    font-size: 12.5px;
  }

  .wp-steps {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
  }

  .wp-steps button {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    column-gap: 6px;
    align-items: center;
    width: 100%;
    padding: 8px 10px;
    border: 1px solid var(--ui-line);
    border-radius: 6px;
    background: var(--ui-bg);
    text-align: left;
  }

  .wp-steps button[aria-current='step'] {
    border-color: var(--ui-ink);
  }

  .wp-dot {
    display: inline-grid;
    place-items: center;
    width: 14px;
    height: 14px;
    border: 1.5px solid var(--ui-soft);
    border-radius: 50%;
  }

  .wp-steps [data-state='done'] .wp-dot {
    border-color: var(--ui-ink);
    background: var(--ui-ink);
    color: var(--ui-bg);
  }

  .wp-steps [data-state='now'] .wp-dot {
    border-color: var(--accent);
    background: var(--accent);
    box-shadow: inset 0 0 0 2.5px var(--ui-bg);
  }

  .wp-steps b {
    font-weight: 600;
  }

  .wp-steps small {
    grid-column: 1 / -1;
    overflow: hidden;
    margin-top: 2px;
    color: var(--ui-soft);
    font-size: 11.5px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .wp-log {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 8px;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }

  .wp-line {
    display: grid;
    grid-template-columns: 26px minmax(0, 1fr);
    gap: 8px;
    line-height: 1.45;
    animation: ${lineIn} 0.3s var(--ease) both;
  }

  .wp-line span {
    display: inline-grid;
    place-items: center;
    height: 18px;
    margin-top: 1px;
    border-radius: 4px;
    background: var(--ui-fill);
    color: var(--ui-soft);
    font-size: 11px;
    font-weight: 700;
  }

  .wp-line[data-who='me'] span {
    background: var(--accent);
    color: #0b0b0c;
  }

  .wp-idle,
  .wp-wait {
    color: var(--ui-soft);
  }

  .wp-diff {
    margin: 0;
    padding: 10px;
    overflow-x: auto;
    border-radius: 6px;
    background: var(--ui-code);
    font-size: 11.5px;
    line-height: 1.6;
    animation: ${lineIn} 0.3s var(--ease) both;
  }

  .wp-diff span {
    display: block;
    white-space: pre;
  }

  .wp-diff .del {
    color: var(--ui-bad);
  }

  .wp-diff .add {
    color: var(--ui-ok);
  }

  .wp-tests {
    display: grid;
    gap: 4px;
    font-size: 12.5px;
    animation: ${lineIn} 0.3s var(--ease) both;
  }

  .wp-tests li {
    display: grid;
    grid-template-columns: 34px minmax(0, 1fr);
    gap: 8px;
  }

  .wp-res {
    color: var(--ui-bad);
    font-size: 11.5px;
    font-weight: 700;
  }

  .wp-tests li[data-pass] .wp-res {
    color: var(--ui-ok);
  }

  .wp-cursor {
    width: 6px;
    height: 14px;
    flex: none;
    margin-left: 34px;
    background: var(--accent);
    animation: ${blink} 1s steps(1) infinite;
  }

  .wp-gate {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    min-height: 92px;
    padding-top: 12px;
    border-top: 1px solid var(--ui-line);
    align-content: flex-start;
  }

  .wp-gate p {
    flex: 1 1 100%;
    font-weight: 600;
  }

  .wp-gate .wp-wait {
    font-weight: 400;
  }

  .wp-scope {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .wp-scope label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 10px 0 8px;
    border: 1px solid var(--ui-line);
    border-radius: 6px;
    background: var(--ui-bg);
    cursor: pointer;
  }

  .wp-scope input {
    margin: 0;
    accent-color: var(--accent);
  }

  .wp-go {
    height: 32px;
    padding: 0 14px;
    border: 0;
    border-radius: 6px;
    background: var(--accent);
    color: #0b0b0c;
    font-size: 13px;
    font-weight: 700;
    white-space: nowrap;
  }

  .wp-go:hover {
    background: #ff7044;
  }

  .wp-rules {
    display: grid;
    gap: 4px;
    color: var(--ui-soft);
    font-size: 12.5px;
  }

  .wp-rules li {
    display: flex;
    align-items: center;
    gap: 8px;
    transition: color 0.2s ease;
  }

  .wp-rules li[data-done] {
    color: var(--ui-ink);
  }

  .wp-box {
    display: inline-grid;
    place-items: center;
    width: 14px;
    height: 14px;
    flex: none;
    border: 1.5px solid currentColor;
    border-radius: 3px;
  }

  .wp-rules li[data-done] .wp-box {
    background: var(--ui-ink);
    color: var(--ui-bg);
    border-color: var(--ui-ink);
  }

  @media (max-width: 899px) {
    .wp-body {
      grid-template-columns: minmax(0, 1fr);
      min-height: 0;
    }

    .wp-ai {
      border-top: 1px solid var(--ui-line);
      border-left: 0;
    }

    .wp-ai-in {
      position: static;
    }

    .wp-log {
      min-height: 168px;
      overflow: visible;
    }
  }

  @media (max-width: 559px) {
    .wp-mark,
    .opt {
      display: none;
    }

    .wp-screen,
    .wp-ai-in {
      padding: 16px 14px;
    }

    th:nth-child(3) {
      width: 96px;
    }

    th:last-child {
      width: 56px;
    }

    th,
    td {
      padding: 0 6px;
    }

    .wp-zone:has(table) {
      min-height: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .wp-tag,
    .wp-line,
    .wp-diff,
    .wp-tests {
      animation: none;
    }

    .wp-cursor {
      display: none;
    }
  }
`;
