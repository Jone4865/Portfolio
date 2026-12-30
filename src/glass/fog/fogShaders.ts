export const VERTEX = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

/**
 * 김 서린 유리. 닦인 자리는 투명하게 내보내 아래의 실제 글과 타일이 그대로 보입니다.
 * uFog: 흐린 장면(글 · 타일의 얼룩 포함), uScene: 물방울에 맺히는 장면, uMask: 닦인 정도, uDrops: 물방울 기울기.
 */
export const FRAGMENT = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uFog;
uniform sampler2D uScene;
uniform sampler2D uMask;
uniform sampler2D uDrops;
uniform vec2 uSize;
uniform vec2 uTexel;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y);
}

/* 김을 이루는 자잘한 물방울 — xy 기울기, z 덮는 정도 */
vec3 beads(vec2 p, float cell, float chance) {
  vec2 id = floor(p / cell);
  vec2 f = fract(p / cell) - 0.5;
  float keep = step(1.0 - chance, hash(id + cell));
  vec2 off = vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5;
  float r = 0.14 + 0.24 * hash(id + 11.3);
  vec2 d = (f - off * (1.0 - 2.0 * r)) / r;
  float a = keep * smoothstep(1.0, 0.72, length(d));
  return vec3(d, a);
}

vec3 lens(vec2 n) {
  return texture2D(uScene, clamp(vUv - n * vec2(0.09, 0.16), 0.01, 0.99)).rgb;
}

vec3 wet(vec2 n, vec3 under) {
  float len = length(n);
  vec3 c = mix(lens(n), under, 0.18);
  c *= 1.0 - 0.42 * smoothstep(0.55, 1.0, len) * smoothstep(-0.6, 0.6, -n.y);
  c += 0.16 * smoothstep(0.3, 1.0, n.y);
  c += 0.85 * smoothstep(0.3, 0.06, length(n - vec2(-0.36, -0.42)));
  return c;
}

void main() {
  vec2 p = vUv * uSize;
  float m = texture2D(uMask, vUv).r;
  float grain = noise(p * 0.55) * 0.55 + noise(p * 0.12) * 0.45;
  float clean = smoothstep(0.4, 0.6, m + (grain - 0.5) * 0.34 * (1.0 - abs(m * 2.0 - 1.0)));
  float fog = 1.0 - clean;

  vec3 col = texture2D(uFog, vUv).rgb;
  float cloud = noise(p * 0.006 + 4.0) * 0.6 + noise(p * 0.018) * 0.4;
  col = mix(col, vec3(0.945, 0.957, 0.962), 0.34 + 0.2 * cloud);
  col += (hash(floor(p * 1.5)) - 0.5) * 0.035;

  vec3 b = beads(p, 5.0, 0.55);
  col = mix(col, wet(b.xy, col), b.z * 0.2);
  b = beads(p + 31.0, 11.0, 0.4);
  col = mix(col, wet(b.xy, col), b.z * 0.42);
  b = beads(p + 73.0, 26.0, 0.16);
  col = mix(col, wet(b.xy, col), b.z * 0.62);

  /* 닦인 자리 가장자리에 밀려 모인 물 */
  float gx = texture2D(uMask, vUv + vec2(uTexel.x, 0.0)).r - texture2D(uMask, vUv - vec2(uTexel.x, 0.0)).r;
  float gy = texture2D(uMask, vUv + vec2(0.0, uTexel.y)).r - texture2D(uMask, vUv - vec2(0.0, uTexel.y)).r;
  vec2 g = vec2(gx, gy);
  float rim = 4.0 * clean * fog;
  float lit = dot(g / (length(g) + 0.001), vec2(-0.55, -0.83));
  col += rim * (0.05 + 0.2 * lit);
  float alpha = max(fog, rim * 0.75);

  vec4 d = texture2D(uDrops, vUv);
  float da = smoothstep(0.35, 0.65, d.a);
  if (da > 0.0) {
    vec2 n = d.rg * 2.0 - 1.0;
    col = mix(col, wet(n, lens(n)), da);
    alpha = max(alpha, da);
  }

  gl_FragColor = vec4(clamp(col, 0.0, 1.0) * alpha, alpha);
}`;
