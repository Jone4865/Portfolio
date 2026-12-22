import styled from 'styled-components';

/**
 * 화면 구성 그림. --tilt(기울기) · --lift(층 사이 벌어짐)는 0..1 이고
 * data-open 이면 CSS 전환으로, data-scrub 이면 스크롤 장면(GSAP)이 값을 직접 넣습니다.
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

  &[data-scrub] .ps-stack,
  &[data-scrub] .ps-layer {
    transition: none;
  }

  .ps-face {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border: 1px solid var(--s-line);
    border-radius: 0.5em;
    background: var(--s-bg);
    transition: border-color 0.2s ease;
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

  &[data-scrub] .ps-legend {
    transition: none;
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
    color: #fff;
  }

  .btn {
    display: inline-block;
    padding: 0.36em 0.8em;
    border-radius: 0.4em;
    background: var(--s-ink);
    color: #fff;
    font-size: 0.9em;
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

  /* ── 층 안 내용 */
  .f-doc,
  .f-rows,
  .f-seg,
  .f-form,
  .f-banner {
    display: grid;
    align-content: start;
    gap: 0.6em;
    height: 100%;
    padding: 1em 1.1em;
  }

  .f-doc b {
    font-size: 1.15em;
  }

  .tools {
    display: flex;
    gap: 0.4em;
    padding-bottom: 0.7em;
    border-bottom: 1px solid var(--s-line);
  }

  .tools span {
    padding: 0.15em 0.5em;
    border-radius: 0.3em;
    background: var(--s-fill);
    color: var(--s-soft);
    font-size: 0.88em;
  }

  .f-rows p {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6em;
    padding-bottom: 0.5em;
    border-bottom: 1px solid var(--s-fill);
  }

  .seg,
  .chips,
  .tabs {
    display: flex;
    gap: 0.3em;
  }

  .seg {
    padding: 0.2em;
    border-radius: 0.45em;
    background: var(--s-fill);
  }

  .seg span {
    flex: 1;
    padding: 0.25em 0;
    border-radius: 0.3em;
    color: var(--s-soft);
    font-size: 0.9em;
    text-align: center;
    white-space: nowrap;
  }

  .seg span[data-on] {
    background: var(--s-bg);
    color: var(--s-ink);
    font-weight: 600;
  }

  .note {
    color: var(--s-soft);
    font-size: 0.88em;
  }

  .f-bar {
    display: flex;
    align-items: center;
    gap: 1em;
    height: 100%;
    padding: 0 1em;
  }

  .tabs span {
    padding: 0.2em 0.2em 0.3em;
    color: var(--s-soft);
    white-space: nowrap;
  }

  .tabs span[data-on] {
    border-bottom: 2px solid var(--s-ink);
    color: var(--s-ink);
    font-weight: 600;
  }

  .chips span {
    padding: 0.22em 0.65em;
    border: 1px solid var(--s-line);
    border-radius: 0.4em;
    color: var(--s-soft);
    font-size: 0.9em;
    white-space: nowrap;
  }

  .chips span[data-on] {
    border-color: var(--s-ink);
    background: var(--s-ink);
    color: #fff;
  }

  .f-bar .btn {
    margin-left: auto;
  }

  .f-table {
    padding: 0.4em 1em;
    font-variant-numeric: tabular-nums;
  }

  .tr {
    display: grid;
    grid-auto-columns: minmax(0, 1fr);
    grid-auto-flow: column;
    align-items: center;
    gap: 0.6em;
    padding: 0.62em 0;
    border-bottom: 1px solid var(--s-fill);
  }

  .tr span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tr span:first-child {
    grid-column: span 2;
    font-weight: 500;
  }

  .tr span:not(:first-child) {
    text-align: right;
  }

  .tr.th {
    color: var(--s-soft);
    font-size: 0.88em;
  }

  .tr.th span:first-child {
    font-weight: 400;
  }

  .pager {
    display: flex;
    justify-content: center;
    gap: 0.3em;
    padding-top: 0.6em;
  }

  .pager span {
    width: 1.7em;
    border-radius: 0.3em;
    color: var(--s-soft);
    font-size: 0.9em;
    line-height: 1.7em;
    text-align: center;
  }

  .pager span[data-on] {
    background: var(--s-ink);
    color: #fff;
  }

  .f-map {
    position: relative;
    height: 100%;
    background: #e9eaee;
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
    fill: var(--accent);
    stroke: #fff;
    stroke-width: 2.5;
  }

  .places {
    position: absolute;
    left: 0.8em;
    top: 0.8em;
    display: grid;
    gap: 0.3em;
  }

  .places span {
    padding: 0.2em 0.6em;
    border-radius: 0.3em;
    background: var(--s-bg);
    font-size: 0.9em;
    font-weight: 500;
    white-space: nowrap;
  }

  .f-form p {
    display: grid;
    gap: 0.3em;
  }

  .lbl {
    color: var(--s-soft);
    font-size: 0.88em;
  }

  .input {
    padding: 0.4em 0.6em;
    border: 1px solid var(--s-line);
    border-radius: 0.4em;
    white-space: nowrap;
  }

  .f-form p[data-error] .input {
    border-color: #c8371c;
  }

  .err {
    color: #a5301a;
    font-size: 0.88em;
  }

  .f-form .btn {
    justify-self: start;
  }

  .f-pdf {
    display: grid;
    grid-template-rows: minmax(0, 1fr) auto;
    justify-items: start;
    gap: 0.7em;
    height: 100%;
    padding: 0.9em;
    background: var(--s-fill);
  }

  .sheet {
    display: grid;
    align-content: start;
    gap: 0.5em;
    width: 100%;
    padding: 1em;
    background: var(--s-bg);
  }

  .sheet p {
    color: var(--s-soft);
    font-size: 0.9em;
  }

  .f-banner {
    align-content: center;
    background: var(--s-ink);
    color: #fff;
  }

  .f-banner b {
    font-size: 1.5em;
    letter-spacing: -0.02em;
  }

  .f-banner p {
    color: #b9bcc6;
  }

  .dots {
    display: flex;
    gap: 0.35em;
    margin-top: 0.4em;
  }

  .dots span {
    width: 0.45em;
    height: 0.45em;
    border-radius: 50%;
    background: #6b6f7a;
  }

  .dots span[data-on] {
    background: #fff;
  }

  .f-chat {
    display: grid;
    align-content: end;
    justify-items: start;
    gap: 0.5em;
    height: 100%;
    padding: 0.9em;
  }

  .f-chat p {
    max-width: 88%;
    padding: 0.45em 0.7em;
    border-radius: 0.6em;
    background: var(--s-fill);
  }

  .f-chat p[data-mine] {
    justify-self: end;
    background: var(--s-ink);
    color: #fff;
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
  }

  /* 좁은 화면 — 글자는 9px 아래로 줄지 않으므로 그림을 조금 높이고 안쪽 여백을 줄여 잘리지 않게 합니다. */
  @media (max-width: 479px) {
    aspect-ratio: 16 / 13;

    .ps-stack {
      inset: 5% 3%;
      line-height: 1.3;
    }

    .sh-side aside {
      padding: 1.1em 0.5em;
    }

    .f-table {
      padding: 0.4em 0.6em;
    }

    .tr {
      gap: 0.35em;
    }

    .f-doc,
    .f-rows,
    .f-seg,
    .f-form {
      padding: 0.8em 0.7em;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ps-stack,
    .ps-layer,
    .ps-legend {
      transition: none;
    }
  }
`;
