/**
 * 판 C 의 3D 장면 — 관리자 화면 하나를 부품 블록으로 놓았습니다.
 *
 * - 블록마다 제자리로 돌아가는 스프링이 있고, 위로 뜬 블록은 중력으로 떨어져 한두 번 튑니다.
 * - 포인터가 지나간 빠르기만큼 블록이 밀리고, 마우스로 집어 옮길 수 있고, 빈 곳을 누르면 물결처럼 튀어 오릅니다.
 * - 프로젝트 이름이 적힌 블록은 올리면 솟고(onHover) 누르면 열립니다(onPick).
 * - 서랍이 열려 있는 동안 그 프로젝트의 블록은 뜬 채로 있고, 닫으면 내려앉으며 둘레가 들썩입니다.
 * - 다 가라앉거나, 화면 밖이거나, 탭이 숨으면 그리지 않습니다.
 *
 * 이 모듈은 첫 페인트 뒤 동적 import 로만 불러옵니다(three 청크 분리).
 */
import {
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

import { blockLayout } from './blocksLayout';
import type { BlockCard, BlockSpec } from './blocksLayout';

export type BlocksSceneOptions = {
  /** 세로 배치 · 그림자 없음 · 낮은 DPR */
  mobile: boolean;
  cards: BlockCard[];
  onHover?: (card: number | null) => void;
  onPick?: (card: number) => void;
  /** 첫 프레임을 그린 뒤 */
  onReady?: () => void;
};

export type BlocksSceneHandle = {
  setActive: (active: boolean) => void;
  /** 화면의 프로젝트 링크에 포인터 · 포커스가 있을 때 짝 블록을 띄웁니다. */
  setFocus: (card: number | null) => void;
  dispose: () => void;
};

type Block = {
  spec: BlockSpec;
  g: Group;
  mat: MeshStandardMaterial;
  base: Color;
  /** 제자리에서 벗어난 만큼과 그 속도 */
  p: Vector3;
  v: Vector3;
  rx: number;
  rz: number;
  wx: number;
  wz: number;
  heat: number;
  /** 이 시각까지는 가만히 있다가 떨어집니다(첫 등장). */
  holdUntil: number;
  /** 예약된 튀어 오르기 */
  popAt: number;
  popV: number;
  popX: number;
  popZ: number;
};

const COLORS = { card: 0xf3f3f5, dark: 0x3a3a42, light: 0xc9c9d1, accent: 0xff5a2c };
const ACCENT = new Color(COLORS.accent);
const LIFT = 0.62;
/** 이름 없는 블록에 올렸을 때 뜨는 높이 */
const NUDGE = 0.14;
const PUSH_RADIUS = 1.7;
const TAP_SLOP = 8;

export function createBlocksScene(host: HTMLElement, o: BlocksSceneOptions): BlocksSceneHandle {
  const { mobile } = o;
  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = PCFShadowMap;
  const cv = renderer.domElement;
  cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y';
  host.appendChild(cv);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(d: T) => {
    disposables.push(d);
    return d;
  };

  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 200);
  scene.add(new HemisphereLight(0xffffff, 0x35353d, 1.5));
  const key = new DirectionalLight(0xffffff, 2.4);
  key.position.set(-6, 14, 5);
  scene.add(key);
  if (!mobile) {
    key.castShadow = true;
    key.shadow.mapSize.set(1536, 1536);
    key.shadow.radius = 5;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.03;
    Object.assign(key.shadow.camera, {
      left: -10,
      right: 10,
      top: 9,
      bottom: -9,
      near: 2,
      far: 34,
    });
  }
  const rim = new DirectionalLight(0xffb59c, 0.8);
  rim.position.set(9, 5, -8);
  scene.add(rim);

  const board = new Group();
  scene.add(board);

  const plan = blockLayout(o.cards, mobile);
  const plate = new Mesh(
    track(new RoundedBoxGeometry(plan.w, 0.3, plan.d, 3, 0.14)),
    track(new MeshStandardMaterial({ color: 0x1d1d22, roughness: 0.85 })),
  );
  plate.position.y = -0.15;
  plate.receiveShadow = !mobile;
  board.add(plate);

  /* ── 블록 윗면의 글자 */
  const px = mobile ? 130 : 200;
  const family = '"Wanted Sans Variable", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  const CARD_PAD = 0.24;
  const TITLE_SIZE = 0.42;
  const TITLE_MIN = 0.36;
  const ruler = document.createElement('canvas').getContext('2d');

  /** 제 크기로 한 줄에 안 들어가는 이름은 낱말 사이에서 두 줄로 나눕니다. */
  function titleLines(text: string, room: number) {
    if (!ruler) return { lines: [text], size: TITLE_SIZE };
    const width = (t: string, size: number) => {
      ruler.font = `700 ${size * px}px ${family}`;
      return ruler.measureText(t).width;
    };
    const fitSize = (lines: string[], from: number) => {
      const widest = (size: number) => Math.max(...lines.map((l) => width(l, size)));
      let size = from;
      while (size > 0.2 && widest(size) > room) size -= 0.01;
      return size;
    };
    const one = fitSize([text], TITLE_SIZE);
    const words = text.split(' ');
    if (one >= TITLE_MIN || words.length < 2) return { lines: [text], size: one };
    let best = { lines: [text], size: one };
    for (let i = 1; i < words.length; i++) {
      const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
      const size = fitSize(lines, TITLE_MIN);
      if (size > best.size) best = { lines, size };
    }
    return best;
  }
  const titles = plan.blocks.map((b) =>
    b.card === undefined || !b.label ? null : titleLines(b.label, (b.w - CARD_PAD * 2) * px),
  );
  /** 여섯 장의 제목 크기를 가장 작은 것에 맞춥니다. */
  const titleSize = Math.min(TITLE_SIZE, ...titles.map((t) => t?.size ?? TITLE_SIZE));

  function labelMesh(s: BlockSpec, index: number) {
    const c = document.createElement('canvas');
    c.width = Math.round(s.w * px);
    c.height = Math.round(s.d * px);
    const x = c.getContext('2d');
    if (!x || !s.label) return null;
    const dark = s.tone === 'dark';
    const pad = (s.card === undefined ? 0.2 : CARD_PAD) * px;
    const fit = (text: string, weight: number, size: number) => {
      let fs = size * px;
      do {
        x.font = `${weight} ${fs}px ${family}`;
        fs *= 0.96;
      } while (x.measureText(text).width > c.width - pad * 2 && fs > 8);
    };
    x.fillStyle = dark ? '#ececf0' : '#0f1115';
    if (s.card === undefined) {
      fit(s.label, 600, Math.min(0.32, s.d * 0.5));
      x.textBaseline = 'middle';
      x.textAlign = s.center ? 'center' : 'left';
      x.fillText(s.label, s.center ? c.width / 2 : pad, c.height / 2);
    } else {
      x.textBaseline = 'alphabetic';
      const lines = titles[index]?.lines ?? [s.label];
      x.font = `700 ${titleSize * px}px ${family}`;
      lines.forEach((line, n) => x.fillText(line, pad, pad + titleSize * px * (0.82 + n * 1.14)));
      x.fillStyle = '#33353c';
      fit(s.sub ?? '', 500, 0.25);
      x.fillText(s.sub ?? '', pad, c.height - pad);
    }
    const map = track(new CanvasTexture(c));
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    const m = new Mesh(
      track(new PlaneGeometry(s.w, s.d).rotateX(-Math.PI / 2)),
      track(
        new MeshStandardMaterial({ map, transparent: true, roughness: 0.8, depthWrite: false }),
      ),
    );
    m.position.y = s.h + 0.004;
    m.raycast = () => undefined;
    return m;
  }

  const t0 = performance.now();
  const meshes: Mesh[] = [];
  const blocks: Block[] = plan.blocks.map((spec, i) => {
    const g = new Group();
    const mat = track(new MeshStandardMaterial({ color: COLORS[spec.tone], roughness: 0.62 }));
    const body = new Mesh(
      track(new RoundedBoxGeometry(spec.w, spec.h, spec.d, 3, Math.min(0.09, spec.h / 2.2))),
      mat,
    );
    body.position.y = spec.h / 2;
    body.castShadow = !mobile;
    body.receiveShadow = !mobile;
    g.add(body);
    const label = labelMesh(spec, i);
    if (label) g.add(label);
    board.add(g);
    const b: Block = {
      spec,
      g,
      mat,
      base: mat.color.clone(),
      p: new Vector3(0, 5.5 + (i % 3) * 0.6, 0),
      v: new Vector3(),
      rx: Math.sin(i * 12.9) * 0.5,
      rz: Math.cos(i * 7.3) * 0.5,
      wx: 0,
      wz: 0,
      heat: 0,
      holdUntil: t0 + 80 + i * 26,
      popAt: 0,
      popV: 0,
      popX: 0,
      popZ: 0,
    };
    body.userData.b = b;
    meshes.push(body);
    return b;
  });

  /* ── 화면에 맞추기: 판의 여덟 꼭짓점이 정해 둔 넓이에 들어오는 거리를 찾습니다. */
  const BASE_Y = mobile ? -0.2 : -0.36;
  function layout() {
    const r = host.getBoundingClientRect();
    const W = Math.max(1, r.width);
    const H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    camera.clearViewOffset();
    camera.aspect = W / H;
    const side = W >= 1000;
    const fitW = side ? 0.6 : 0.94;
    const fitH = side ? 0.84 : 0.9;
    const el = MathUtils.degToRad(mobile ? 58 : 50);
    board.rotation.set(0, BASE_Y, 0);
    board.updateMatrixWorld();
    const corner = new Vector3();
    const box = { x0: 0, x1: 0, y0: 0, y1: 0 };
    const measure = (dist: number) => {
      camera.position.set(0, Math.sin(el) * dist, Math.cos(el) * dist);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      Object.assign(box, { x0: 9, x1: -9, y0: 9, y1: -9 });
      for (let i = 0; i < 8; i++) {
        corner
          .set((i & 1 ? 0.5 : -0.5) * plan.w, i & 2 ? 0.8 : -0.3, (i & 4 ? 0.5 : -0.5) * plan.d)
          .applyMatrix4(board.matrixWorld)
          .project(camera);
        box.x0 = Math.min(box.x0, corner.x);
        box.x1 = Math.max(box.x1, corner.x);
        box.y0 = Math.min(box.y0, corner.y);
        box.y1 = Math.max(box.y1, corner.y);
      }
      return (box.x1 - box.x0) / 2 <= fitW && (box.y1 - box.y0) / 2 <= fitH;
    };
    let near = 10;
    let far = 120;
    for (let i = 0; i < 18; i++) {
      const mid = (near + far) / 2;
      if (measure(mid)) far = mid;
      else near = mid;
    }
    measure(far);
    // 넓은 화면은 왼쪽 글을 비켜 오른쪽으로, 좁은 화면은 가운데로 옮깁니다.
    const cx = side ? 0.985 - fitW / 2 : 0.5;
    const cy = side ? 0.47 : 0.5;
    const midX = ((box.x0 + box.x1) / 2 + 1) / 2;
    const midY = (1 - (box.y0 + box.y1) / 2) / 2;
    camera.setViewOffset(W, H, (midX - cx) * W, (midY - cy) * H, W, H);
    camera.updateProjectionMatrix();
  }

  /* ── 포인터 */
  const ray = new Raycaster();
  const ndc = new Vector2();
  const ground = new Plane(new Vector3(0, 1, 0), -0.4);
  const at = new Vector3();
  const prev = new Vector3();
  let prevT = 0;
  let hasPrev = false;
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  let hovered: Block | null = null;
  let focused: number | null = null;
  let held: { b: Block; dx: number; dz: number } | null = null;
  let down: { x: number; y: number; b: Block | null; moved: boolean } | null = null;

  function aim(e: PointerEvent) {
    const r = cv.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(ndc, camera);
    const ok = ray.ray.intersectPlane(ground, at);
    if (ok) board.worldToLocal(at);
    return !!ok;
  }
  const hit = () => (ray.intersectObjects(meshes, false)[0]?.object.userData.b as Block) ?? null;

  function setHovered(b: Block | null) {
    if (b === hovered) return;
    hovered = b;
    cv.style.cursor = b ? (b.spec.card === undefined ? 'grab' : 'pointer') : '';
    o.onHover?.(b?.spec.card ?? null);
  }

  /** 포인터가 지나간 빠르기만큼 둘레 블록을 밉니다. 가만히 있으면 밀지 않습니다. */
  function push(vx: number, vz: number) {
    const speed = Math.min(26, Math.hypot(vx, vz));
    if (speed < 0.6) return;
    const s = speed / Math.hypot(vx, vz);
    blocks.forEach((b) => {
      if (b === hovered || b === held?.b || b.holdUntil) return;
      const ox = b.spec.x + b.p.x;
      const oz = b.spec.z + b.p.z;
      const dx = Math.max(0, Math.abs(ox - at.x) - b.spec.w / 2);
      const dz = Math.max(0, Math.abs(oz - at.z) - b.spec.d / 2);
      const near = 1 - Math.hypot(dx, dz) / PUSH_RADIUS;
      if (near <= 0) return;
      const f = near * near * (b.spec.card === undefined ? 1 : 0.35);
      const len = Math.hypot(ox - at.x, oz - at.z) || 1;
      b.v.x += (vx * s * 0.12 + ((ox - at.x) / len) * speed * 0.1) * f;
      b.v.z += (vz * s * 0.12 + ((oz - at.z) / len) * speed * 0.1) * f;
      b.v.y += speed * 0.07 * f;
      b.wx += vz * s * 0.05 * f;
      b.wz -= vx * s * 0.05 * f;
    });
  }

  /** 누른 자리에서 물결처럼 튀어 오릅니다. */
  function burst(power: number) {
    const now = performance.now();
    blocks.forEach((b) => {
      const d = Math.hypot(b.spec.x - at.x, b.spec.z - at.z);
      b.popAt = now + d * 42;
      b.popV = power * Math.max(0.35, 1 - d / 13);
      // 누른 자리에서 바깥으로 흩어졌다가 제자리로 돌아옵니다.
      b.popX = ((b.spec.x - at.x) / (d || 1)) * b.popV * 0.7;
      b.popZ = ((b.spec.z - at.z) / (d || 1)) * b.popV * 0.7;
    });
    kick();
  }

  /** 서랍에서 돌아온 블록이 내려앉을 때 둘레 블록이 한 번 들썩입니다. */
  function settle(card: number) {
    const from = blocks.find((b) => b.spec.card === card);
    if (!from) return;
    const now = performance.now();
    blocks.forEach((b) => {
      if (b === from) return;
      const dx = b.spec.x - from.spec.x;
      const dz = b.spec.z - from.spec.z;
      const d = Math.hypot(dx, dz);
      if (d > 4.6) return;
      b.popAt = now + 200 + d * 45;
      b.popV = 2.6 * (1 - d / 4.6);
      b.popX = (dx / (d || 1)) * b.popV * 0.4;
      b.popZ = (dz / (d || 1)) * b.popV * 0.4;
    });
    kick();
  }

  /** 아직 아무것도 건드리지 않았으면, 누를 수 있는 이름 블록이 차례로 한 번 들썩입니다. */
  let touched = false;
  const invite = window.setTimeout(() => {
    if (touched || !active || !inView || focused !== null) return;
    const now = performance.now();
    blocks.forEach((b) => {
      if (b.spec.card === undefined) return;
      b.popAt = now + b.spec.card * 85;
      b.popV = 4;
      b.popX = 0;
      b.popZ = 0;
    });
    kick();
  }, 2800);

  const onMove = (e: PointerEvent) => {
    if (!active || !aim(e)) return;
    touched = true;
    const now = performance.now();
    if (e.pointerType === 'mouse') {
      const r = cv.getBoundingClientRect();
      tilt.tx = (e.clientY - r.top) / r.height - 0.5;
      tilt.ty = (e.clientX - r.left) / r.width - 0.5;
    }
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > TAP_SLOP) {
      if (!down.moved && down.b && e.pointerType === 'mouse') {
        held = { b: down.b, dx: down.b.p.x, dz: down.b.p.z };
        held.dx -= at.x;
        held.dz -= at.z;
        cv.style.cursor = 'grabbing';
        cv.setPointerCapture?.(e.pointerId);
      }
      down.moved = true;
    }
    if (!held && e.pointerType === 'mouse') setHovered(hit());
    const dt = (now - prevT) / 1000;
    if (hasPrev && dt > 0 && dt < 0.12) push((at.x - prev.x) / dt, (at.z - prev.z) / dt);
    prev.copy(at);
    prevT = now;
    hasPrev = true;
    kick();
  };
  const onDown = (e: PointerEvent) => {
    if (!active || e.button !== 0 || !aim(e)) return;
    touched = true;
    down = { x: e.clientX, y: e.clientY, b: hit(), moved: false };
  };
  const onUp = (e: PointerEvent) => {
    const d = down;
    down = null;
    if (held) {
      held = null;
      cv.style.cursor = hovered ? 'grab' : '';
      kick();
      return;
    }
    if (!d || d.moved || !aim(e)) return;
    if (d.b?.spec.card !== undefined) {
      // 눌린 블록이 먼저 튀어 오르고 서랍이 따라 나옵니다.
      d.b.v.y += 4.5;
      kick();
      o.onPick?.(d.b.spec.card);
    } else burst(d.b ? 10 : 14);
  };
  const onLeave = () => {
    down = null;
    held = null;
    hasPrev = false;
    tilt.tx = 0;
    tilt.ty = 0;
    setHovered(null);
    kick();
  };
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', onLeave);
  cv.addEventListener('pointerleave', onLeave);

  /* ── 한 걸음 */
  function step(dt: number, now: number) {
    let busy = false;
    blocks.forEach((b) => {
      if (b.holdUntil) {
        busy = true;
        if (now < b.holdUntil) return;
        b.holdUntil = 0;
      }
      if (b.popAt) {
        busy = true;
        if (now >= b.popAt) {
          b.popAt = 0;
          b.v.y += b.popV;
          b.v.x += b.popX;
          b.v.z += b.popZ;
          b.wx += (Math.random() - 0.5) * b.popV * 0.9;
          b.wz += (Math.random() - 0.5) * b.popV * 0.9;
        }
      }
      const grabbed = held?.b === b;
      const isCard = b.spec.card !== undefined;
      const up = grabbed || hovered === b || (focused !== null && b.spec.card === focused);
      const goalY = !up ? 0 : grabbed ? 1.1 : isCard ? LIFT : NUDGE;
      const tx = grabbed && held ? MathUtils.clamp(at.x + held.dx, -9, 9) : 0;
      const tz = grabbed && held ? MathUtils.clamp(at.z + held.dz, -7, 7) : 0;
      const k = grabbed ? 260 : 88;
      const c = grabbed ? 26 : 11;
      b.v.x += (k * (tx - b.p.x) - c * b.v.x) * dt;
      b.v.z += (k * (tz - b.p.z) - c * b.v.z) * dt;
      if (up) b.v.y += (190 * (goalY - b.p.y) - 21 * b.v.y) * dt;
      else if (b.p.y > 0 || b.v.y > 0) b.v.y -= 25 * dt;
      b.p.addScaledVector(b.v, dt);
      if (b.p.y < 0) {
        b.p.y = 0;
        b.v.y = b.v.y < -1.1 ? -b.v.y * 0.3 : 0;
      }
      // 바닥에 가까울수록 빨리 반듯해집니다.
      const flat = b.p.y > 0.3 ? 0.2 : 1;
      b.wx += (-150 * flat * b.rx - 12 * b.wx) * dt;
      b.wz += (-150 * flat * b.rz - 12 * b.wz) * dt;
      b.rx += b.wx * dt;
      b.rz += b.wz * dt;

      const heat = up && isCard ? 1 : 0;
      b.heat += (heat - b.heat) * Math.min(1, dt * 14);
      if (Math.abs(heat - b.heat) < 0.004) b.heat = heat;
      b.mat.color.copy(b.base).lerp(ACCENT, b.heat);

      const still =
        b.v.lengthSq() < 4e-4 &&
        Math.abs(b.p.x - tx) + Math.abs(b.p.y - goalY) + Math.abs(b.p.z - tz) < 6e-3 &&
        Math.abs(b.rx) + Math.abs(b.rz) + Math.abs(b.wx) + Math.abs(b.wz) < 6e-3 &&
        b.heat === heat;
      if (!still) busy = true;
      place(b);
    });
    tilt.x += (tilt.tx - tilt.x) * Math.min(1, dt * 4);
    tilt.y += (tilt.ty - tilt.y) * Math.min(1, dt * 4);
    if (Math.abs(tilt.tx - tilt.x) + Math.abs(tilt.ty - tilt.y) > 2e-3) busy = true;
    board.rotation.set(tilt.x * 0.09, BASE_Y + tilt.y * 0.14, 0);
    return busy;
  }
  function place(b: Block) {
    b.g.position.set(b.spec.x + b.p.x, b.p.y, b.spec.z + b.p.z);
    b.g.rotation.set(b.rx, 0, b.rz);
    b.g.visible = !b.holdUntil;
  }

  /* ── 그리는 고리 — 다 가라앉으면 멈추고, 손대면 다시 돕니다. */
  let running = false;
  let raf = 0;
  let last = 0;
  let quiet = 0;
  let active = true;
  /** 서랍이 막 닫혔는지 — 다음에 블록이 내려앉을 때 한 번 씁니다. */
  let landing = false;
  let inView = true;
  const render = () => renderer.render(scene, camera);
  const canRun = () => inView && !document.hidden;
  function frame(now: number) {
    const dt = Math.min(1 / 30, Math.max(0, (now - last) / 1000));
    last = now;
    // 두 번에 나눠 셈해 센 스프링이 흔들리지 않게 합니다.
    const t = performance.now();
    step(dt / 2, t);
    const busy = step(dt / 2, t);
    render();
    quiet = busy ? 0 : quiet + 1;
    if (quiet > 2) {
      running = false;
      return;
    }
    if (running) raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (running || !canRun()) return;
    running = true;
    quiet = 0;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function pause() {
    running = false;
    cancelAnimationFrame(raf);
  }
  const onVis = () => (document.hidden ? pause() : kick());
  document.addEventListener('visibilitychange', onVis);
  const io = new IntersectionObserver(
    (es) => {
      inView = es[es.length - 1].isIntersecting;
      if (inView) kick();
      else pause();
    },
    { threshold: 0.02 },
  );
  io.observe(host);
  const ro = new ResizeObserver(() => {
    layout();
    if (!running && canRun()) render();
  });
  ro.observe(host);

  layout();
  blocks.forEach(place);
  render();
  o.onReady?.();
  kick();

  return {
    setActive(next) {
      if (next === active) return;
      active = next;
      // 서랍이 열려 있는 동안에는 포인터를 받지 않고, 열린 블록만 뜬 채로 가라앉으면 멈춥니다.
      if (next) landing = true;
      else {
        down = null;
        held = null;
        hasPrev = false;
        tilt.tx = 0;
        tilt.ty = 0;
        setHovered(null);
      }
      kick();
    },
    setFocus(card) {
      if (card === focused) return;
      if (card === null && landing && focused !== null) settle(focused);
      landing = false;
      focused = card;
      kick();
    },
    dispose() {
      window.clearTimeout(invite);
      pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      cv.remove();
    },
  };
}
