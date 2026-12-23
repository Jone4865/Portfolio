import styled, { keyframes } from 'styled-components';

/* 개별 속성(translate · rotate)만 움직여, 한 일에 올렸을 때 벌어지는 transform 과 부딪히지 않습니다. */
const gather = keyframes`
  from { translate: 0 calc(var(--i) * 12cqw) calc(var(--i) * 11cqw); }
  to { translate: none; }
`;
const gatherIn = keyframes`
  from { transform: translateY(8px); opacity: 0; }
  to { transform: none; opacity: 1; }
`;
const settle = keyframes`
  from { rotate: x 42deg; scale: 0.88; }
  to { rotate: x 0deg; scale: 1; }
`;

/**
 * 프로젝트 화면. --tilt(기울기) · --lift(층 사이 벌어짐)는 0..1 이고 data-open 이면 벌어집니다.
 * data-assemble 이면 스크롤(view timeline)에 맞춰 층이 모입니다. 휴대폰 폭에서는 층을 세로로 펼칩니다.
 */
export const Screen = styled.figure`
  --tilt: 0;
  --lift: 0;
  --s-bg: #ffffff;
  --s-ground: #f3f3f6;
  --s-line: #dcdde3;
  --s-ink: #15171c;
  --s-soft: #646872;
  --s-fill: #ececf0;
  --s-warn: #a5301a;

  position: relative;
  container-type: inline-size;
  aspect-ratio: 16 / 10;
  width: 100%;
  overflow: hidden;
  border-radius: var(--radius);
  background: var(--paper-3);
  perspective: 240cqw;

  &[data-open] {
    --tilt: 1;
    --lift: 1;
  }

  .ps-stack {
    position: absolute;
    inset: 7% 6%;
    color: var(--s-ink);
    font-size: clamp(9px, 1.92cqw, 15px);
    line-height: 1.35;
    letter-spacing: 0;
    transform-style: preserve-3d;
    transform: translateY(calc(var(--tilt) * 6.5%)) rotateX(calc(var(--tilt) * 54deg))
      rotateZ(calc(var(--tilt) * -34deg)) scale(calc(1 - var(--tilt) * 0.27));
    transition: transform 0.75s var(--ease);
  }

  .ps-layer {
    position: absolute;
    transform-style: preserve-3d;
    transform: translateZ(calc(var(--i) * var(--lift) * 6.8cqw));
    transition: transform 0.75s var(--ease);
  }

  .ps-layer[data-on] {
    transform: translateZ(calc(var(--i) * var(--lift) * 6.8cqw + var(--lift) * 2.5cqw));
  }

  .ps-face {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border: 1px solid var(--s-line);
    border-radius: 0.5em;
    background: var(--s-bg);
    transition:
      border-color 0.2s ease,
      background-color 0.25s ease;
  }

  .ps-layer[data-on] .ps-face {
    border-color: var(--accent);
    outline: 1px solid var(--accent);
  }

  /* 벌어졌을 때만 층 아래에 그림자가 생깁니다. */
  .ps-layer::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 0.5em;
    box-shadow: 0 2.4cqw 3.2cqw -1.2cqw rgba(15, 17, 21, 0.3);
    opacity: var(--lift);
  }

  /* 이름표 — 층이 벌어지면 비어 있는 오른쪽 아래에 나타납니다. */
  .ps-legend {
    position: absolute;
    pointer-events: none;
    right: 3.5%;
    bottom: 5%;
    display: grid;
    justify-items: end;
    gap: 4px;
    font-size: clamp(11px, 1.9cqw, 14px);
    line-height: 1.3;
    font-weight: 600;
    opacity: var(--lift);
    transition: opacity 0.4s ease;
  }

  .ps-legend li {
    padding: 0.32em 0.62em;
    border-radius: 0.32em;
    background: var(--s-bg);
    color: var(--s-ink);
    white-space: nowrap;
    transition: background-color 0.2s ease;
  }

  .ps-legend li[data-on] {
    background: var(--accent);
    color: #0b0b0c;
  }

  b {
    display: block;
    font-weight: 600;
  }

  p {
    margin: 0;
  }

  .pill {
    display: inline-block;
    padding: 0.1em 0.5em;
    border-radius: 0.3em;
    background: var(--s-fill);
    color: var(--s-soft);
    font-size: 0.88em;
    font-style: normal;
    font-weight: 600;
  }

  .pill[data-on] {
    background: var(--s-ink);
    color: var(--s-bg);
  }

  .pill[data-warn] {
    background: var(--accent);
    color: #0b0b0c;
  }

  .btn {
    display: inline-block;
    min-height: 2.1em;
    padding: 0.3em 0.9em;
    border-radius: 0.4em;
    background: var(--accent);
    color: #0b0b0c;
    font-weight: 600;
    white-space: nowrap;
  }

  /* ── 바탕 창 */
  .sh {
    position: absolute;
    inset: 0;
    background: var(--s-ground);
  }

  .sh b {
    font-size: 1.02em;
    letter-spacing: -0.01em;
    white-space: nowrap;
  }

  .sh nav span {
    color: var(--s-soft);
    white-space: nowrap;
  }

  .sh nav span[data-on] {
    color: var(--s-ink);
    font-weight: 600;
  }

  .sh-side aside {
    position: absolute;
    inset: 0 auto 0 0;
    width: 18.5%;
    padding: 1.1em 1em;
    border-right: 1px solid var(--s-line);
    background: var(--s-bg);
  }

  .sh-side nav {
    display: grid;
    gap: 0.7em;
    margin-top: 1.4em;
  }

  .sh-side header {
    position: absolute;
    inset: 0 0 auto 18.5%;
    display: flex;
    align-items: center;
    height: 12%;
    padding: 0 1.2em;
    font-size: 1.1em;
    font-weight: 600;
  }

  .sh-top header {
    display: flex;
    align-items: center;
    gap: 1.6em;
    height: 13%;
    padding: 0 1.2em;
    border-bottom: 1px solid var(--s-line);
    background: var(--s-bg);
  }

  .sh-top nav {
    display: flex;
    gap: 1.2em;
  }

  .sh-top em {
    margin-left: auto;
    color: var(--s-soft);
    font-style: normal;
  }

  /* ── 누르고 적는 것 */
  button,
  input {
    margin: 0;
    border: 0;
    border-radius: 0.35em;
    background: none;
    color: inherit;
    font: inherit;
    letter-spacing: inherit;
  }

  button {
    min-height: max(24px, 1.9em);
    padding: 0.2em 0.6em;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color 0.15s ease,
      color 0.15s ease;
  }

  /* 눌림은 색으로만 — 원근이 남아 있을 때 단추를 움직이면 손을 뗀 자리가 단추 밖으로 판정됩니다. */
  button:active:not(:disabled) {
    box-shadow: inset 0 0 0 99px rgba(15, 17, 21, 0.16);
  }

  button:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
  }

  input {
    width: 100%;
    min-width: 0;
    min-height: max(24px, 2.1em);
    padding: 0.3em 0.6em;
    border: 1px solid var(--s-soft);
    background: var(--s-bg);
  }

  input::placeholder {
    color: var(--s-soft);
    opacity: 1;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4em;
  }

  @media (hover: hover) {
    .btn:hover:not(:disabled) {
      background: var(--s-ink);
      color: var(--s-bg);
    }
  }

  .btn[data-quiet],
  .btn:disabled {
    background: var(--s-fill);
    color: var(--s-soft);
  }

  .btn:disabled {
    cursor: default;
  }

  .tools button,
  .seg button,
  .tabs button,
  .chips button,
  .chip,
  .pager button,
  .turn button,
  .count button {
    background: var(--s-fill);
    color: var(--s-soft);
  }

  .tools button:hover,
  .seg button:hover,
  .tabs button:hover,
  .chips button:hover,
  .chip:hover,
  .pager button:hover,
  .count button:hover {
    color: var(--s-ink);
  }

  .tools button[aria-pressed='true'],
  .seg button[aria-pressed='true'],
  .tabs button[aria-pressed='true'],
  .chips button[aria-pressed='true'],
  .pager button[aria-pressed='true'],
  .f-lang button[aria-pressed='true'] {
    background: var(--s-ink);
    color: var(--s-bg);
    font-weight: 600;
  }

  /* ── 층 안 내용 */
  .f-doc,
  .f-rows,
  .f-seg,
  .f-form {
    display: grid;
    align-content: start;
    gap: 0.7em;
    height: 100%;
    padding: 1em 1.1em;
  }

  .f-doc b {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5em;
    font-size: 1.15em;
  }

  .f-doc p {
    position: relative;
  }

  .f-doc[data-bold='true'] p {
    font-weight: 700;
  }

  .f-doc[data-italic='true'] p {
    font-style: italic;
  }

  .f-doc[data-list='true'] p {
    padding-left: 1em;
  }

  .f-doc[data-list='true'] p::before {
    content: '';
    position: absolute;
    left: 0.15em;
    top: 0.55em;
    width: 0.32em;
    height: 0.32em;
    border-radius: 50%;
    background: currentColor;
  }

  .stamp {
    padding: 0.1em 0.5em;
    border-radius: 0.3em;
    background: var(--accent);
    color: #0b0b0c;
    font-size: 0.8em;
  }

  .tools,
  .seg,
  .chips,
  .tabs,
  .pager {
    display: flex;
    gap: 0.3em;
  }

  .f-rows p {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6em;
  }

  .seg button {
    flex: 1;
    padding-inline: 0;
  }

  .note {
    color: var(--s-soft);
    font-size: 0.88em;
  }

  .f-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.8em;
    height: 100%;
    padding: 0 1em;
    font-variant-numeric: tabular-nums;
  }

  .f-table {
    display: grid;
    align-content: start;
    gap: 0.5em;
    height: 100%;
    padding: 0.6em 1em;
    font-variant-numeric: tabular-nums;
  }

  table {
    width: 100%;
    border-collapse: collapse;
  }

  th,
  td {
    padding: 0.5em 0;
    font-weight: 400;
    text-align: right;
    white-space: nowrap;
  }

  th {
    color: var(--s-soft);
    font-size: 0.9em;
  }

  th:not(:first-child),
  td:not(:first-child) {
    padding-left: 0.7em;
  }

  th:first-child,
  td:first-child {
    text-align: left;
  }

  td:first-child {
    font-weight: 500;
  }

  .none {
    color: var(--s-soft);
  }

  .f-lang td:not(:first-child) {
    color: var(--s-soft);
  }

  .f-lang td[data-on] {
    color: var(--s-ink);
    font-weight: 600;
  }

  .f-lang th,
  .f-lang td {
    padding-block: 0.3em;
  }

  .pager {
    justify-content: center;
  }

  /* 이름이 길어져도 재고 · 상태 칸이 밀려나지 않게, 이름 칸이 남는 폭만 쓰고 넘치면 줄입니다. */
  .f-stock td:first-child {
    width: 100%;
    max-width: 0;
  }

  .f-stock .name {
    display: block;
    max-width: calc(100% + 0.4em);
    padding-inline: 0.4em;
    margin-left: -0.4em;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .f-stock .name[aria-pressed='true'] {
    background: var(--s-fill);
    font-weight: 600;
  }

  .count {
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
  }

  .count button {
    display: inline-grid;
    place-items: center;
    width: max(24px, 1.8em);
    padding: 0;
  }

  .f-map {
    position: relative;
    height: 100%;
    overflow: hidden;
    background: #e9eaee;
    color: #15171c;
  }

  .f-map g {
    transition: transform 0.6s var(--ease);
  }

  .f-map g[data-zoom='0'] {
    transform: translate(-42px, -26px) scale(1.5);
  }

  .f-map g[data-zoom='1'] {
    transform: translate(-96px, -58px) scale(1.5);
  }

  .f-map svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .f-map .road {
    fill: none;
    stroke: #ffffff;
    stroke-width: 7;
    stroke-linejoin: round;
  }

  .f-map .water {
    fill: #d5dbe6;
  }

  .f-map .pin {
    fill: #6b6f7a;
    stroke: #fff;
    stroke-width: 2.5;
    transition: fill 0.2s ease;
  }

  .f-map .pin[data-on] {
    fill: var(--accent);
  }

  .places {
    position: absolute;
    left: 0.8em;
    top: 0.8em;
    display: grid;
    gap: 0.3em;
  }

  .places button {
    background: #ffffff;
    text-align: left;
  }

  .places button[aria-pressed='true'] {
    background: #15171c;
    color: #ffffff;
  }

  .f-form label {
    display: grid;
    gap: 0.3em;
  }

  .lbl {
    color: var(--s-soft);
    font-size: 0.9em;
  }

  label[data-error] input {
    border-color: var(--s-warn);
  }

  .ok,
  .err {
    font-size: 0.9em;
  }

  .err {
    color: var(--s-warn);
  }

  .f-form .btn {
    justify-self: start;
  }

  .f-pdf {
    display: grid;
    grid-template-rows: minmax(0, 1fr) auto;
    gap: 0.6em;
    height: 100%;
    padding: 0.8em;
    background: var(--s-fill);
  }

  .f-pdf .line {
    display: flex;
    gap: 0.4em;
  }

  .sheet {
    display: grid;
    align-content: start;
    gap: 0.4em;
    overflow: hidden;
    padding: 0.9em;
    background: var(--s-bg);
  }

  .sheet p {
    color: var(--s-soft);
    font-size: 0.92em;
  }

  .f-banner {
    position: relative;
    height: 100%;
    overflow: hidden;
    background: #15171c;
    color: #ffffff;
  }

  .f-banner .slides {
    display: flex;
    height: 100%;
    transition: transform 0.5s var(--ease);
  }

  .f-banner .slides > div {
    display: grid;
    flex: none;
    align-content: center;
    gap: 0.4em;
    width: 100%;
    padding: 0 1.4em 1.6em;
  }

  .f-banner b {
    font-size: 1.6em;
    letter-spacing: -0.02em;
  }

  .f-banner p {
    color: #b9bcc6;
  }

  .turn {
    position: absolute;
    right: 0.8em;
    bottom: 0.7em;
    display: flex;
    align-items: center;
    gap: 0.6em;
    font-variant-numeric: tabular-nums;
  }

  .turn button {
    display: grid;
    place-items: center;
    width: max(24px, 2em);
    padding: 0;
    background: #ffffff;
    color: #15171c;
  }

  .f-chat {
    display: grid;
    grid-template-rows: minmax(0, 1fr) auto;
    gap: 0.6em;
    height: 100%;
    padding: 0.8em;
  }

  .f-chat .log {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5em;
    overflow-y: auto;
  }

  .f-chat .log > :first-child {
    margin-top: auto;
  }

  .f-chat .log p {
    max-width: 90%;
    padding: 0.45em 0.7em;
    border-radius: 0.6em;
    background: var(--s-fill);
    overflow-wrap: anywhere;
    animation: ${gatherIn} 0.28s var(--ease);
  }

  .f-chat p[data-mine] {
    align-self: flex-end;
    background: var(--s-ink);
    color: var(--s-bg);
  }

  .f-chat form {
    display: flex;
    gap: 0.4em;
  }

  .f-code {
    height: 100%;
    margin: 0;
    padding: 0.9em 1em;
    background: #15171c;
    color: #e4e5ea;
    font-family: var(--mono);
    font-size: 0.88em;
    line-height: 1.55;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    overflow: hidden;
  }

  &[data-theme='dark'] {
    --s-bg: #1f2127;
    --s-ground: #15171c;
    --s-line: #34373f;
    --s-ink: #f1f2f5;
    --s-soft: #a9adb8;
    --s-fill: #2d3038;
  }

  /* 문서 미리보기는 화면 테마와 따로 밝게 둡니다. */
  &[data-theme='dark'] [data-kind='doc'] {
    --s-bg: #ffffff;
    --s-ink: #15171c;
    --s-soft: #646872;
    --s-fill: #ececf0;
    color: #15171c;
  }

  @media (pointer: coarse) {
    button,
    .btn,
    input {
      min-height: 36px;
    }

    .count button,
    .turn button {
      width: 36px;
    }

    /* 단추가 커진 만큼 사이를 줄이고, 그래도 모자라면 이름을 두 줄로 적습니다. */
    .f-stock td:not(:first-child) {
      padding-left: 0.4em;
    }

    .f-stock .count {
      gap: 0.15em;
    }

    .f-stock .name {
      white-space: normal;
      word-break: keep-all;
      text-align: left;
      line-height: 1.25;
    }

    /* 16px 보다 작으면 iOS 가 입력할 때 화면을 확대합니다. */
    input {
      font-size: 16px;
    }
  }

  /* 휴대폰 — 화면을 줄여 넣지 않고, 핵심 층만 제 크기로 세로로 펼칩니다. */
  @media (max-width: 559px) {
    aspect-ratio: auto;

    .ps-stack {
      position: relative;
      inset: auto;
      display: grid;
      gap: 8px;
      padding: 12px;
      font-size: 14px;
      line-height: 1.45;
      transform: none;
      transform-style: flat;
    }

    .ps-layer,
    .ps-layer[data-on] {
      position: relative;
      inset: auto !important;
      width: auto !important;
      height: auto !important;
      transform: none;
    }

    .ps-layer:not([data-main]),
    .ps-layer::before,
    .ps-legend {
      display: none;
    }

    .ps-face {
      position: relative;
      inset: auto;
      border-radius: var(--radius);
    }

    button,
    .btn,
    input {
      min-height: 44px;
    }

    input {
      font-size: 16px;
    }

    .count button,
    .turn button {
      width: 44px;
    }

    .f-bar {
      flex-wrap: wrap;
      gap: 8px;
      padding: 12px;
    }

    .f-table {
      padding: 8px 12px;
    }

    [data-kind='settleTable'] th:nth-child(2),
    [data-kind='settleTable'] td:nth-child(2) {
      display: none;
    }

    [data-kind='settleTable'] .f-table {
      min-height: 172px;
    }

    .f-banner {
      height: 170px;
    }

    .f-chat {
      height: 260px;
    }

    .f-form .btn,
    .f-rows .btn {
      justify-self: stretch;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    @supports (animation-timeline: view()) {
      &[data-assemble] {
        view-timeline-name: --screen;
      }

      &[data-assemble] .ps-stack {
        animation: ${settle} linear both;
        animation-timeline: --screen;
        animation-range: entry 15% cover 40%;
      }

      &[data-assemble] .ps-layer {
        animation: ${gather} linear both;
        animation-timeline: --screen;
        animation-range: entry 15% cover 40%;
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ps-stack,
    .ps-layer,
    .ps-legend,
    .f-banner .slides,
    .f-map g,
    button {
      transition: none;
    }

    .f-chat .log p {
      animation: none;
    }
  }
`;
