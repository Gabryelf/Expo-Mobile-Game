const LIGHT = `
uniform vec3 uSun;
uniform vec3 uSunColor;
uniform vec3 uSky;
uniform vec3 uGround;
uniform vec3 uEye;
vec3 lit(vec3 base, vec3 n, vec3 p) {
  float sun = clamp(dot(n, uSun) * 0.75 + 0.25, 0.0, 1.0);
  vec3 ambient = mix(uGround, uSky, n.y * 0.5 + 0.5);
  vec3 toEye = normalize(uEye - p);
  float rim = pow(1.0 - clamp(dot(n, toEye), 0.0, 1.0), 3.0);
  return base * (ambient + uSunColor * sun) + uSky * rim * 0.28;
}`;

const FOG = `
uniform vec3 uFog;
vec3 fogged(vec3 color, float z) {
  float f = 1.0 - smoothstep(-60.0, -26.0, z);
  return mix(color, uFog, f);
}`;

export const MESH_VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec3 aColor;
layout(location=3) in vec3 aMeta;
layout(location=4) in vec4 iPlace;
layout(location=5) in vec4 iPose;
layout(location=6) in vec4 iTint;
uniform mat4 uView;
uniform float uShadow;
uniform float uUnlit;
out vec3 vColor;
out float vZ;
${LIGHT}

void turnX(inout vec3 p, inout vec3 n, float pivot, float angle) {
  float s = sin(angle), c = cos(angle);
  p.y -= pivot;
  p = vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
  p.y += pivot;
  n = vec3(n.x, c * n.y - s * n.z, s * n.y + c * n.z);
}

void main() {
  vec3 p = aPos;
  vec3 n = aNormal;
  float part = aMeta.x;
  float walk = min(iPose.w, 1.0);
  float fall = max(iPose.w - 2.0, 0.0);
  float swing = sin(iPose.y);

  if (part == 1.0) turnX(p, n, aMeta.y, swing * 0.85 * walk);
  else if (part == 2.0) turnX(p, n, aMeta.y, -swing * 0.85 * walk);
  else if (part == 3.0) turnX(p, n, aMeta.y, swing * 0.22 * walk - iTint.w);
  else if (part == 4.0) turnX(p, n, aMeta.y, -swing * 0.22 * walk - iTint.w);
  else if (part == 5.0) { p.x += sin(iPose.y * 0.5) * 0.05 * walk; }
  else if (part == 6.0) turnX(p, n, aMeta.y, iPose.y);
  if (part != 6.0) p.y += abs(cos(iPose.y)) * 0.06 * walk;

  if (fall > 0.0) {
    float down = min(fall * 2.6, 1.0);
    turnX(p, n, 0.0, -1.5 * down * down);
    p.y += sin(down * 3.14) * 0.35 + 0.12 * down - max(fall - 0.55, 0.0) * 1.6;
  }

  float s = sin(iPose.x), c = cos(iPose.x);
  p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
  n = vec3(c * n.x + s * n.z, n.y, -s * n.x + c * n.z);
  p = p * iPlace.w + iPlace.xyz;

  if (uShadow > 0.5) {
    p -= uSun * (max(p.y, 0.0) / uSun.y);
    vColor = vec3(0.0);
  } else {
    vec3 base = mix(aColor, aColor * iTint.rgb, aMeta.z);
    vColor = uUnlit > 0.5 ? base : lit(base, n, p);
    vColor = mix(vColor, vec3(1.0, 0.96, 0.9), clamp(iPose.z, 0.0, 1.0) * 0.42);
  }
  vZ = p.z;
  gl_Position = uView * vec4(p, 1.0);
}`;

export const MESH_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vColor;
in float vZ;
uniform float uShadow;
uniform vec3 uShadowColor;
out vec4 color;
${FOG}
void main() {
  color = vec4(fogged(uShadow > 0.5 ? uShadowColor : vColor, vZ), 1.0);
}`;

export const GROUND_VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
uniform mat4 uView;
out vec3 vPos;
void main() {
  vPos = aPos;
  gl_Position = uView * vec4(aPos, 1.0);
}`;

export const GROUND_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vPos;
uniform float uTime;
uniform float uWater;
uniform vec3 uBase;
uniform vec3 uMark;
out vec4 color;
${FOG}
float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec3 c = uBase;
  if (uWater > 0.5) {
    vec2 p = vPos.xz * vec2(0.42, 0.75);
    float a = noise(p + vec2(uTime * 0.35, uTime * 0.2));
    float b = noise(p * 2.1 - vec2(uTime * 0.3, uTime * 0.5));
    float w = a * 0.6 + b * 0.4;
    c *= 0.78 + w * 0.5;
    float crest = 1.0 - smoothstep(0.0, 0.035, abs(b - 0.5));
    c = mix(c, uMark, crest * smoothstep(0.55, 0.78, a) * 0.32);
  } else {
    float x = vPos.x, z = vPos.z;
    float grain = noise(vPos.xz * 7.0) * 0.5 + noise(vPos.xz * 0.6) * 0.5;
    c *= 0.93 + grain * 0.14;
    float lane = abs(abs(x) - 2.75);
    c *= 1.0 - 0.07 * (1.0 - smoothstep(0.0, 0.45, abs(lane - 1.05)));
    float joint = abs(fract(z / 9.0) - 0.5) * 9.0;
    c *= 1.0 - 0.35 * (1.0 - smoothstep(0.04, 0.1, abs(joint - 4.5)));
    float wear = smoothstep(0.2, 0.55, noise(vPos.xz * 3.0));
    float dash = step(fract(z / 4.5), 0.5) * step(abs(abs(x) - 2.75), 0.07);
    float edge = step(abs(abs(x) - 5.0), 0.06);
    float stop = step(abs(z + 8.2), 0.16) * step(abs(x), 4.9);
    float mark = max(max(dash, edge), stop) * (0.55 + 0.45 * wear);
    c = mix(c, uMark, mark);
  }
  color = vec4(fogged(c, vPos.z), 1.0);
}`;

export const SPRITE_VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec2 aCorner;
layout(location=1) in vec4 iPlace;
layout(location=2) in vec4 iSize;
layout(location=3) in vec4 iColor;
layout(location=4) in vec4 iCell;
uniform mat4 uView;
uniform vec3 uRight;
uniform vec3 uUp;
out vec2 vUv;
out vec4 vColor;
out vec2 vCell;
flat out float vKind;
flat out float vParam;
out float vZ;
void main() {
  vec2 q = aCorner * iSize.xy;
  vec3 p = iPlace.xyz;
  if (iSize.z < 0.5) p += uRight * (q.x + iCell.z) + uUp * (q.y + iCell.w);
  else if (iSize.z < 1.5) p += vec3(q.x, q.y, 0.0);
  else p += vec3(q.x, 0.0, -q.y);
  vUv = aCorner + 0.5;
  vColor = iColor;
  vCell = iCell.xy;
  vKind = iPlace.w;
  vParam = iSize.w;
  vZ = iPlace.z;
  gl_Position = uView * vec4(p, 1.0);
}`;

export const SPRITE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
in vec4 vColor;
in vec2 vCell;
flat in float vKind;
flat in float vParam;
in float vZ;
uniform sampler2D uGlyphs;
uniform float uTime;
out vec4 color;
void main() {
  vec4 c = vColor;
  if (vKind < 0.5) {
  } else if (vKind < 1.5) {
    vec2 uv = (vCell + vec2(vUv.x, 1.0 - vUv.y)) * 0.25;
    float d = texture(uGlyphs, uv).r;
    float w = clamp(fwidth(d), 0.01, 0.25);
    float fill = smoothstep(0.5 - w, 0.5 + w, d);
    float line = smoothstep(0.27 - w, 0.27 + w, d);
    c.rgb = mix(vec3(0.09, 0.11, 0.14), c.rgb, fill);
    c.a *= line;
  } else if (vKind < 2.5) {
    float d = length(vUv - 0.5) * 2.0;
    c.a *= pow(max(1.0 - d, 0.0), 2.0);
  } else if (vKind < 3.5) {
    vec2 e = min(vUv, 1.0 - vUv);
    float rim = 1.0 - smoothstep(0.0, 0.16, min(e.x * 2.2, e.y));
    float sheen = 1.0 - smoothstep(0.0, 0.08, abs(fract(vUv.x * 0.9 + vUv.y * 0.35 - uTime * 0.28) - 0.5));
    c.rgb = mix(c.rgb, vec3(1.0), rim * 0.35 + sheen * 0.3 + vParam * 0.35);
    c.a *= 0.55 + rim * 0.4 + sheen * 0.15 + vParam * 0.2;
  } else {
    float d = length(vUv - 0.5) * 2.0;
    float ring = smoothstep(0.78, 0.82, d) * (1.0 - smoothstep(0.96, 1.0, d));
    float inside = step(d, vParam) * 0.45;
    c.a *= clamp(ring + inside, 0.0, 1.0);
  }
  if (c.a < 0.01) discard;
  c.a *= smoothstep(-58.0, -42.0, vZ);
  color = c;
}`;
