import { FRAGMENT, VERTEX } from './fogShaders';

type Rect = { x: number; y: number; w: number; h: number };
type Drop = {
  x: number;
  y: number;
  r: number;
  v: number;
  wait: number;
  runs: boolean;
  left: number;
};
type Texture = { tex: WebGLTexture; unit: number };

type FogOptions = {
  canvas: HTMLCanvasElement;
  host: HTMLElement;
  scene: HTMLImageElement;
  /** 김 뒤에서 어렴풋이 비칠 것 — 글과 타일 */
  smudges: () => HTMLElement[];
  /** 드러났는지 지켜볼 것 */
  watch: () => HTMLElement[];
  onReveal: (index: number) => void;
  onCleared: () => void;
};

const MASK_SCALE = 0.5;
const CELL = 14;
const MAX_DROPS = 150;
const FOG_WIDTH = 220;
const SPRITE = 64;
/** 이만큼 닦으면 나머지는 저절로 걷힙니다. */
const ENOUGH = 0.34;
const TILE_ENOUGH = 0.45;
const SWEEP_MS = 1050;
const REFOG_MS = 900;

/** 물방울 그림 — 빨강 · 초록에 표면 기울기, 알파에 모양 */
function makeDropSprite() {
  const c = document.createElement('canvas');
  c.width = SPRITE;
  c.height = SPRITE;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const img = ctx.createImageData(SPRITE, SPRITE);
  for (let y = 0; y < SPRITE; y += 1)
    for (let x = 0; x < SPRITE; x += 1) {
      const nx = ((x + 0.5) / SPRITE) * 2 - 1;
      const ny = ((y + 0.5) / SPRITE) * 2 - 1;
      const len = Math.hypot(nx, ny);
      const i = (y * SPRITE + x) * 4;
      img.data[i] = (nx * 0.5 + 0.5) * 255;
      img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      img.data[i + 2] = 255;
      img.data[i + 3] = len < 0.94 ? 255 : Math.max(0, (1 - len) / 0.06) * 255;
    }
  ctx.putImageData(img, 0, 0);
  return c;
}

/** 가장자리가 부드러운 손자국 */
function makeBrush() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.62, 'rgba(255,255,255,0.9)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return c;
}

/** 세 번 겹친 상자 흐림. 작은 그림이라 한 번에 몇 ms 입니다(ctx.filter 는 Safari 에서 못 씁니다). */
function boxBlur(ctx: CanvasRenderingContext2D, w: number, h: number, radius: number) {
  const img = ctx.getImageData(0, 0, w, h);
  let src = new Float32Array(img.data);
  let out = new Float32Array(src.length);
  /* eslint-disable no-loop-func -- 줄마다 바로 쓰고 버리는 함수입니다. */
  const pass = (stepIn: number, stepOut: number, inner: number, outer: number) => {
    for (let o = 0; o < outer; o += 1)
      for (let ch = 0; ch < 3; ch += 1) {
        const at = (i: number) =>
          src[o * stepOut + Math.max(0, Math.min(inner - 1, i)) * stepIn + ch];
        let sum = 0;
        for (let i = -radius; i <= radius; i += 1) sum += at(i);
        for (let i = 0; i < inner; i += 1) {
          out[o * stepOut + i * stepIn + ch] = sum / (radius * 2 + 1);
          sum += at(i + radius + 1) - at(i - radius);
        }
      }
    [src, out] = [out, src];
  };
  /* eslint-enable no-loop-func */
  for (let n = 0; n < 3; n += 1) {
    pass(4, w * 4, w, h);
    pass(w * 4, 4, h, w);
  }
  for (let i = 0; i < src.length; i += 4) {
    img.data[i] = src[i];
    img.data[i + 1] = src[i + 1];
    img.data[i + 2] = src[i + 2];
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) {
  const [px, py] = getComputedStyle(img)
    .objectPosition.split(' ')
    .map((v) => (parseFloat(v) || 0) / 100);
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const iw = img.naturalWidth * s;
  const ih = img.naturalHeight * s;
  ctx.drawImage(img, (w - iw) * px, (h - ih) * py, iw, ih);
}

/**
 * 문지르면 닦이는 김 서린 유리. 화면에 얹는 캔버스 한 장이고, 아래 글과 타일은 실제 DOM 입니다.
 * 닦거나 물방울이 흐를 때만 그리고, 가만히 있으면 멈춥니다.
 */
export class FogPane {
  static create(options: FogOptions): FogPane | null {
    try {
      const gl = options.canvas.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
      });
      return gl ? new FogPane(gl, options) : null;
    } catch {
      return null;
    }
  }

  cleared = false;

  private w = 0;

  private h = 0;

  private cols = 0;

  private rows = 0;

  private cells = new Uint8Array(0);

  private cellCount = 0;

  private revealed: boolean[] = [];

  private mask = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

  private dropLayer = document.createElement('canvas').getContext('2d');

  private dropScale = 1;

  private sprite = makeDropSprite();

  private brush = makeBrush();

  private drops: Drop[] = [];

  private travel = 0;

  private raf = 0;

  private last = 0;

  private maskDirty = true;

  private sweep: { x: number; y: number; start: number } | null = null;

  private refogStart = 0;

  private textures: Record<string, Texture> = {};

  private program: WebGLProgram;

  private lost = false;

  constructor(
    private gl: WebGLRenderingContext,
    private o: FogOptions,
  ) {
    if (!this.mask || !this.dropLayer) throw new Error('2d canvas');
    this.program = this.link();
    ['uFog', 'uScene', 'uMask', 'uDrops'].forEach((name, unit) => {
      const tex = gl.createTexture();
      if (!tex) throw new Error('texture');
      this.textures[name] = { tex, unit };
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform1i(gl.getUniformLocation(this.program, name), unit);
    });
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
    o.canvas.addEventListener('webglcontextlost', this.onLost);
    this.layout();
  }

  private onLost = (e: Event) => {
    e.preventDefault();
    this.lost = true;
    cancelAnimationFrame(this.raf);
    this.o.canvas.style.display = 'none';
    this.finish();
  };

  private link() {
    const { gl } = this;
    const program = gl.createProgram();
    if (!program) throw new Error('program');
    [[gl.VERTEX_SHADER, VERTEX] as const, [gl.FRAGMENT_SHADER, FRAGMENT] as const].forEach(
      ([type, source]) => {
        const shader = gl.createShader(type);
        if (!shader) throw new Error('shader');
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
          throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
        gl.attachShader(program, shader);
      },
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('link');
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    return program;
  }

  private upload(name: string, source: TexImageSource) {
    const { gl } = this;
    const { tex, unit } = this.textures[name];
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  }

  /** 크기가 바뀌면 다시 재고, 닦던 자국은 늘려서 잇습니다. */
  layout() {
    const { gl, mask, dropLayer } = this;
    if (this.lost || !mask || !dropLayer) return;
    const box = this.o.host.getBoundingClientRect();
    const w = Math.round(box.width);
    const h = Math.round(box.height);
    if (!w || !h) return;
    const before = this.w ? { w: mask.canvas.width, h: mask.canvas.height } : null;
    const keep = before && mask.getImageData(0, 0, before.w, before.h);
    this.w = w;
    this.h = h;

    const { canvas } = this.o;
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2_600_000 / (w * h)));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);

    mask.canvas.width = Math.ceil(w * MASK_SCALE);
    mask.canvas.height = Math.ceil(h * MASK_SCALE);
    mask.fillStyle = '#000';
    mask.fillRect(0, 0, mask.canvas.width, mask.canvas.height);
    if (keep && before) {
      const c = document.createElement('canvas');
      c.width = before.w;
      c.height = before.h;
      c.getContext('2d')?.putImageData(keep, 0, 0);
      mask.drawImage(c, 0, 0, mask.canvas.width, mask.canvas.height);
    }

    this.dropScale = Math.min(1.5, 1100 / w);
    dropLayer.canvas.width = Math.round(w * this.dropScale);
    dropLayer.canvas.height = Math.round(h * this.dropScale);

    gl.uniform2f(gl.getUniformLocation(this.program, 'uSize'), w, h);
    gl.uniform2f(gl.getUniformLocation(this.program, 'uTexel'), 5 / w, 5 / h);

    this.cols = Math.ceil(w / CELL);
    this.rows = Math.ceil(h / CELL);
    this.cells = new Uint8Array(this.cols * this.rows);
    this.cellCount = 0;
    if (keep) this.recount();

    this.paintBehind(box);
    this.maskDirty = true;
    this.wake();
  }

  /** 흐린 장면 — 풍경에 글과 타일의 얼룩을 얹어 흐립니다. */
  private paintBehind(box: DOMRect) {
    const { scene } = this.o;
    const make = (width: number) => {
      const c = document.createElement('canvas');
      c.width = width;
      c.height = Math.max(1, Math.round((width * this.h) / this.w));
      const ctx = c.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.fillStyle = '#dfe6e8';
        ctx.fillRect(0, 0, c.width, c.height);
        if (scene.naturalWidth) drawCover(ctx, scene, c.width, c.height);
      }
      return ctx;
    };
    const sharp = make(Math.min(900, this.w));
    if (sharp) this.upload('uScene', sharp.canvas);

    const soft = make(FOG_WIDTH);
    if (!soft) return;
    const s = FOG_WIDTH / this.w;
    this.o.smudges().forEach((el) => {
      const style = getComputedStyle(el);
      if (el.dataset.smudge === 'pane') {
        const r = el.getBoundingClientRect();
        soft.fillStyle = 'rgba(255,255,255,0.75)';
        soft.fillRect((r.left - box.left) * s, (r.top - box.top) * s, r.width * s, r.height * s);
        return;
      }
      const range = document.createRange();
      range.selectNodeContents(el);
      soft.fillStyle = '#14171a';
      if (el.dataset.smudge === 'title') {
        const r = range.getBoundingClientRect();
        soft.font = `${style.fontWeight} ${parseFloat(style.fontSize) * s}px ${style.fontFamily}`;
        soft.textBaseline = 'middle';
        soft.fillText(
          el.textContent ?? '',
          (r.left - box.left) * s,
          (r.top - box.top + r.height / 2) * s,
          r.width * s,
        );
        return;
      }
      soft.globalAlpha = 0.45;
      Array.from(range.getClientRects()).forEach((r) =>
        soft.fillRect(
          (r.left - box.left) * s,
          (r.top - box.top + r.height * 0.28) * s,
          r.width * s,
          r.height * 0.44 * s,
        ),
      );
      soft.globalAlpha = 1;
    });
    boxBlur(soft, soft.canvas.width, soft.canvas.height, Math.max(1, Math.round(6.5 * s)));
    this.upload('uFog', soft.canvas);
  }

  private mark(x: number, y: number, r: number) {
    const c0 = Math.max(0, Math.floor((x - r) / CELL));
    const c1 = Math.min(this.cols - 1, Math.floor((x + r) / CELL));
    const r0 = Math.max(0, Math.floor((y - r) / CELL));
    const r1 = Math.min(this.rows - 1, Math.floor((y + r) / CELL));
    for (let j = r0; j <= r1; j += 1)
      for (let i = c0; i <= c1; i += 1) {
        const dx = (i + 0.5) * CELL - x;
        const dy = (j + 0.5) * CELL - y;
        const at = j * this.cols + i;
        if (!this.cells[at] && dx * dx + dy * dy < r * r) {
          this.cells[at] = 1;
          this.cellCount += 1;
        }
      }
  }

  private recount() {
    const { mask } = this;
    if (!mask) return;
    const { width, height } = mask.canvas;
    const { data } = mask.getImageData(0, 0, width, height);
    for (let j = 0; j < this.rows; j += 1)
      for (let i = 0; i < this.cols; i += 1) {
        const x = Math.min(width - 1, Math.round((i + 0.5) * CELL * MASK_SCALE));
        const y = Math.min(height - 1, Math.round((j + 0.5) * CELL * MASK_SCALE));
        if (data[(y * width + x) * 4] > 128) {
          this.cells[j * this.cols + i] = 1;
          this.cellCount += 1;
        }
      }
  }

  private ratio(rect: Rect) {
    const c0 = Math.max(0, Math.floor(rect.x / CELL));
    const c1 = Math.min(this.cols - 1, Math.floor((rect.x + rect.w) / CELL));
    const r0 = Math.max(0, Math.floor(rect.y / CELL));
    const r1 = Math.min(this.rows - 1, Math.floor((rect.y + rect.h) / CELL));
    let on = 0;
    let all = 0;
    for (let j = r0; j <= r1; j += 1)
      for (let i = c0; i <= c1; i += 1) {
        all += 1;
        on += this.cells[j * this.cols + i];
      }
    return all ? on / all : 0;
  }

  private check() {
    if (this.cleared) return;
    const box = this.o.host.getBoundingClientRect();
    this.o.watch().forEach((el, i) => {
      if (this.revealed[i]) return;
      const r = el.getBoundingClientRect();
      const rect = { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
      if (this.ratio(rect) >= TILE_ENOUGH) {
        this.revealed[i] = true;
        this.o.onReveal(i);
      }
    });
  }

  isClearAt(x: number, y: number) {
    if (this.cleared || this.sweep) return true;
    const i = Math.floor(x / CELL);
    const j = Math.floor(y / CELL);
    return this.cells[j * this.cols + i] === 1;
  }

  private stamp(x: number, y: number, r: number) {
    if (!this.mask || !this.brush) return;
    const s = MASK_SCALE;
    this.mask.drawImage(this.brush, (x - r) * s, (y - r) * s, r * 2 * s, r * 2 * s);
    this.maskDirty = true;
  }

  private addDrop(x: number, y: number, r: number, runs: boolean) {
    if (this.drops.length >= MAX_DROPS) {
      const at = this.drops.findIndex((d) => !d.runs);
      if (at < 0) return;
      this.drops.splice(at, 1);
    }
    this.drops.push({ x, y, r, v: 0, wait: runs ? 150 + Math.random() * 900 : 0, runs, left: 0 });
  }

  /** 앞자리에서 지금 자리까지 닦습니다. */
  wipe(x0: number, y0: number, x1: number, y1: number, r: number) {
    if (this.cleared || this.sweep || this.refogStart) return;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(len / (r * 0.22)));
    for (let i = 1; i <= steps; i += 1) {
      const x = x0 + ((x1 - x0) * i) / steps;
      const y = y0 + ((y1 - y0) * i) / steps;
      this.stamp(x, y, r);
      this.mark(x, y, r * 0.85);
    }
    this.travel += len;
    // 손이 지나간 자리에 자잘한 물기가 남고, 아래쪽으로 밀린 물은 흘러내립니다.
    if (Math.random() < len / 120)
      this.addDrop(
        x1 + (Math.random() - 0.5) * r * 1.5,
        y1 + (Math.random() - 0.5) * r * 1.4,
        1.8 + Math.random() * 2,
        false,
      );
    if (this.travel > 150) {
      this.travel = 0;
      this.addDrop(x1 + (Math.random() - 0.5) * r, y1 + r * 0.86, 3.6 + Math.random() * 3.4, true);
    }
    this.check();
    if (this.cellCount / this.cells.length > ENOUGH) this.clearFrom(x1, y1);
    this.wake();
  }

  /** 그 자리에서부터 한 번에 걷힙니다. */
  clearFrom(x: number, y: number) {
    if (this.cleared || this.sweep) return;
    this.refogStart = 0;
    this.sweep = { x, y, start: performance.now() };
    this.wake();
  }

  private finish() {
    this.sweep = null;
    this.cleared = true;
    this.cells.fill(1);
    this.o.onCleared();
  }

  refog() {
    if (this.lost) return;
    this.cleared = false;
    this.sweep = null;
    this.drops = [];
    this.cells.fill(0);
    this.cellCount = 0;
    this.revealed = [];
    this.refogStart = performance.now();
    this.paintBehind(this.o.host.getBoundingClientRect());
    this.wake();
  }

  private wake() {
    if (this.raf || this.lost) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.raf = 0;
    const dt = Math.min(now - this.last, 40);
    this.last = now;
    let busy = this.moveDrops(dt);

    if (this.sweep && this.mask) {
      const t = Math.min(1, (now - this.sweep.start) / SWEEP_MS);
      const far = Math.hypot(
        Math.max(this.sweep.x, this.w - this.sweep.x),
        Math.max(this.sweep.y, this.h - this.sweep.y),
      );
      const r = far * 1.75 * t * t * (3 - 2 * t);
      this.stamp(this.sweep.x, this.sweep.y, Math.max(1, r));
      this.mark(this.sweep.x, this.sweep.y, r * 0.7);
      this.check();
      if (t === 1) {
        this.mask.fillStyle = '#fff';
        this.mask.fillRect(0, 0, this.mask.canvas.width, this.mask.canvas.height);
        this.finish();
      }
      busy = true;
    }
    if (this.refogStart && this.mask) {
      this.mask.fillStyle = 'rgba(0,0,0,0.075)';
      this.mask.fillRect(0, 0, this.mask.canvas.width, this.mask.canvas.height);
      this.maskDirty = true;
      if (now - this.refogStart > REFOG_MS) {
        this.mask.fillStyle = '#000';
        this.mask.fillRect(0, 0, this.mask.canvas.width, this.mask.canvas.height);
        this.refogStart = 0;
      }
      busy = true;
    }
    this.draw();
    if (busy) this.wake();
  };

  private moveDrops(dt: number) {
    let busy = false;
    const k = dt / 16.7;
    const born: Drop[] = [];
    this.drops.forEach((d) => {
      // 다 걷힌 뒤에는 글 위에 얼룩이 남지 않게 말라 없어집니다.
      if (this.cleared) {
        d.r *= 0.955 ** k;
        busy = true;
      }
      if (!d.runs) return;
      busy = true;
      if (d.wait > 0) {
        d.wait -= dt;
        return;
      }
      // 물방울은 멈칫거리며 내려갑니다.
      const goal = Math.random() < 0.035 ? 0.2 : d.r * 0.62;
      d.v += (goal - d.v) * 0.07 * k;
      const y0 = d.y;
      d.y += d.v * k;
      d.x += (Math.random() - 0.5) * 0.5 * d.v * k;
      d.left += d.y - y0;
      if (!this.cleared) {
        this.stamp(d.x, d.y, d.r * 1.5);
        this.mark(d.x, d.y, d.r);
      }
      if (!this.cleared && d.left > 26 + Math.random() * 40) {
        d.left = 0;
        d.r *= 0.93;
        born.push({
          x: d.x,
          y: d.y - d.r * 2.6,
          r: d.r * (0.2 + Math.random() * 0.22),
          v: 0,
          wait: 0,
          runs: false,
          left: 0,
        });
      }
      this.drops.forEach((e) => {
        if (e !== d && !e.runs && e.r > 0 && Math.hypot(e.x - d.x, e.y - d.y) < d.r + e.r) {
          if (e.y > d.y - d.r) {
            d.r = Math.min(9, Math.cbrt(d.r ** 3 + e.r ** 3));
            e.r = 0;
          }
        }
      });
    });
    this.drops = this.drops.filter(
      (d) => d.r > (d.runs || this.cleared ? 1.5 : 0.9) && d.y < this.h + 20,
    );
    if (this.drops.length + born.length < MAX_DROPS) this.drops.push(...born);
    return busy;
  }

  private draw() {
    const { gl, dropLayer, mask, sprite } = this;
    if (!dropLayer || !mask || !sprite) return;
    const s = this.dropScale;
    dropLayer.clearRect(0, 0, dropLayer.canvas.width, dropLayer.canvas.height);
    this.drops.forEach((d) => {
      const long = 1 + Math.min(0.55, d.v * 0.16);
      dropLayer.drawImage(
        sprite,
        (d.x - d.r) * s,
        (d.y - d.r * long) * s,
        d.r * 2 * s,
        d.r * 2 * long * s,
      );
    });
    this.upload('uDrops', dropLayer.canvas);
    if (this.maskDirty) {
      this.upload('uMask', mask.canvas);
      this.maskDirty = false;
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.lost = true;
    this.o.canvas.removeEventListener('webglcontextlost', this.onLost);
  }
}
