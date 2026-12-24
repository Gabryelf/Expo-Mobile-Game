import { DIVIDER_END, ROAD_HALF } from '../game/config';
import { rgb, type Vec3 } from './math';

export const Part = { Body: 0, LegL: 1, LegR: 2, ArmL: 3, ArmR: 4, Head: 5, Roll: 6 } as const;

export type Geometry = { vertices: Float32Array; indices: Uint16Array };
export const VERTEX_SIZE = 12;

type Style = { part?: number; pivot?: number; tint?: boolean; turn?: Vec3; at?: Vec3 };

class Builder {
  private v: number[] = [];
  private i: number[] = [];

  constructor(private readonly quality = 0.8) {}

  blob(center: Vec3, size: Vec3, color: string, round = 0.5, style: Style = {}, smoothness = 10) {
    const detail = Math.max(6, Math.round(smoothness * this.quality));
    const rows = Math.max(4, Math.round(detail * 0.75));
    const power = (value: number) => Math.sign(value) * Math.pow(Math.abs(value), round);
    const normalPower = (value: number) => Math.sign(value) * Math.pow(Math.abs(value), 2 - round);
    const start = this.v.length / VERTEX_SIZE;
    for (let r = 0; r <= rows; r++) {
      const a = (r / rows - 0.5) * Math.PI;
      for (let s = 0; s <= detail; s++) {
        const b = (s / detail) * Math.PI * 2 + Math.PI / detail;
        const cx = Math.cos(a) * 1;
        const x = power(cx) * power(Math.cos(b));
        const y = power(Math.sin(a));
        const z = power(cx) * power(Math.sin(b));
        const nx = (normalPower(cx) * normalPower(Math.cos(b))) / size[0];
        const ny = normalPower(Math.sin(a)) / size[1];
        const nz = (normalPower(cx) * normalPower(Math.sin(b))) / size[2];
        this.push(
          [center[0] + (x * size[0]) / 2, center[1] + (y * size[1]) / 2, center[2] + (z * size[2]) / 2],
          [nx, ny, nz],
          color,
          style
        );
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let s = 0; s < detail; s++) {
        const p = start + r * (detail + 1) + s;
        const q = p + detail + 1;
        this.i.push(p, q, p + 1, p + 1, q, q + 1);
      }
    }
    return this;
  }

  box(center: Vec3, size: Vec3, color: string, style: Style = {}) {
    const faces: [Vec3, Vec3, Vec3][] = [
      [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
      [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
      [[0, 1, 0], [0, 0, 1], [1, 0, 0]],
      [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
      [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
      [[0, 0, -1], [0, 1, 0], [1, 0, 0]],
    ];
    for (const [n, u, w] of faces) {
      const start = this.v.length / VERTEX_SIZE;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const p = [0, 1, 2].map((k) => center[k] + ((n[k] + u[k] * a + w[k] * b) * size[k]) / 2);
        this.push(p as Vec3, n, color, style);
      }
      this.i.push(start, start + 1, start + 2, start, start + 2, start + 3);
    }
    return this;
  }

  tube(center: Vec3, bottom: number, top: number, height: number, color: string, style: Style = {}, sides = 10) {
    const at: Vec3 = style.at ?? center;
    const s = { ...style, at };
    const slope = (bottom - top) / height;
    const start = this.v.length / VERTEX_SIZE;
    for (let k = 0; k <= sides; k++) {
      const a = (k / sides) * Math.PI * 2;
      const x = Math.cos(a);
      const z = Math.sin(a);
      this.push([center[0] + x * bottom, center[1] - height / 2, center[2] + z * bottom], [x, slope, z], color, s);
      this.push([center[0] + x * top, center[1] + height / 2, center[2] + z * top], [x, slope, z], color, s);
    }
    for (let k = 0; k < sides; k++) {
      const p = start + k * 2;
      this.i.push(p, p + 1, p + 2, p + 2, p + 1, p + 3);
    }
    for (const [y, r, ny] of [[-height / 2, bottom, -1], [height / 2, top, 1]]) {
      if (r <= 0.001) continue;
      const middle = this.v.length / VERTEX_SIZE;
      this.push([center[0], center[1] + y, center[2]], [0, ny, 0], color, s);
      for (let k = 0; k <= sides; k++) {
        const a = (k / sides) * Math.PI * 2;
        this.push([center[0] + Math.cos(a) * r, center[1] + y, center[2] + Math.sin(a) * r], [0, ny, 0], color, s);
      }
      for (let k = 0; k < sides; k++) this.i.push(middle, middle + 1 + k, middle + 2 + k);
    }
    return this;
  }

  private push(p: Vec3, n: Vec3, color: string, style: Style) {
    let q = p;
    let m = n;
    if (style.turn) {
      const at = style.at ?? [0, 0, 0];
      q = rotate([p[0] - at[0], p[1] - at[1], p[2] - at[2]], style.turn);
      q = [q[0] + at[0], q[1] + at[1], q[2] + at[2]];
      m = rotate(n, style.turn);
    }
    const l = Math.hypot(m[0], m[1], m[2]) || 1;
    const c = palette(color);
    this.v.push(q[0], q[1], q[2], m[0] / l, m[1] / l, m[2] / l, c[0], c[1], c[2]);
    this.v.push(style.part ?? 0, style.pivot ?? 0, style.tint ? 1 : 0);
  }

  done(): Geometry {
    if (this.v.length / VERTEX_SIZE > 65535) throw new Error('Модель слишком большая');
    return { vertices: new Float32Array(this.v), indices: new Uint16Array(this.i) };
  }
}

const colorCache = new Map<string, Vec3>();
function palette(hex: string): Vec3 {
  let c = colorCache.get(hex);
  if (!c) colorCache.set(hex, (c = rgb(hex)));
  return c;
}

function rotate(p: Vec3, turn: Vec3): Vec3 {
  let [x, y, z] = p;
  const [a, b, c] = turn;
  [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
  [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
  [x, y] = [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)];
  return [x, y, z];
}

const X_AXIS: Vec3 = [0, 0, Math.PI / 2];
const Z_AXIS: Vec3 = [Math.PI / 2, 0, 0];

const SKIN = '#F2B48C';
const HELMET = '#1C6FE8';
const VEST = '#FF7A1A';
const STRIPE = '#E9FF4F';
const JEANS = '#2F3E63';
const BOOT = '#2A2420';

export function soldier(): Geometry {
  const b = new Builder();
  const legs = { pivot: 0.42 };
  for (const [x, part] of [[-0.12, Part.LegL], [0.12, Part.LegR]]) {
    b.blob([x, 0.26, 0], [0.19, 0.36, 0.2], JEANS, 0.6, { ...legs, part }, 8);
    b.blob([x, 0.08, 0.04], [0.2, 0.16, 0.3], BOOT, 0.55, { ...legs, part }, 8);
  }
  b.blob([0, 0.62, 0], [0.5, 0.48, 0.36], VEST, 0.55);
  b.blob([0, 0.56, 0], [0.52, 0.07, 0.38], STRIPE, 0.5);
  for (const x of [-0.13, 0.13]) b.blob([x, 0.66, 0], [0.07, 0.42, 0.385], STRIPE, 0.5, {}, 8);
  for (const [x, part, bend] of [[-0.27, Part.ArmL, 0.5], [0.27, Part.ArmR, -0.35]]) {
    const style = { part, pivot: 0.74, turn: [-1.25, bend, 0] as Vec3, at: [x, 0.74, 0] as Vec3 };
    b.blob([x, 0.6, 0], [0.16, 0.42, 0.16], VEST, 0.7, style, 8);
    b.blob([x, 0.37, 0], [0.14, 0.14, 0.14], SKIN, 0.9, style, 6);
  }
  const head = { part: Part.Head };
  b.blob([0, 0.98, 0.01], [0.36, 0.34, 0.34], SKIN, 0.8, head);
  b.blob([0, 1.09, -0.01], [0.46, 0.32, 0.46], HELMET, 0.85, head, 12);
  b.blob([0, 1.02, 0.06], [0.5, 0.06, 0.58], HELMET, 0.8, head, 12);
  b.blob([0, 1.13, -0.01], [0.1, 0.3, 0.5], '#FFFFFF', 0.8, head, 8);
  return b.done();
}

export function gun(index: number): Geometry {
  const b = new Builder();
  gunShape(b, index, [0.02, 0.68, 0.42], 1, '#39424E', '#8D9AA8', '#7A4B2A');
  return b.done();
}

export function prizeGun(index: number): Geometry {
  const b = new Builder();
  gunShape(b, index, [0, 0, 0], 2.7, '#F0A800', '#FFD84A', '#B86E00');
  return b.done();
}

function gunShape(b: Builder, index: number, at: Vec3, k: number, body: string, metal: string, grip: string) {
  const p = (x: number, y: number, z: number): Vec3 => [at[0] + x * k, at[1] + y * k, at[2] + z * k];
  const s = (x: number, y: number, z: number): Vec3 => [x * k, y * k, z * k];
  const barrel = (x: number, y: number, z: number, r: number, l: number, c: string) =>
    b.tube(p(x, y, z), r * k, r * k, l * k, c, { turn: Z_AXIS }, 8);
  switch (index) {
    case 0:
      b.blob(p(0, 0, 0.04), s(0.08, 0.09, 0.28), body, 0.35, {}, 8);
      b.blob(p(0, -0.09, -0.05), s(0.07, 0.15, 0.09), grip, 0.4, {}, 8);
      break;
    case 1:
      b.blob(p(0, 0, 0), s(0.1, 0.13, 0.42), body, 0.35, {}, 8);
      barrel(0, 0.01, 0.3, 0.025, 0.26, metal);
      b.blob(p(0, -0.14, 0.06), s(0.07, 0.22, 0.1), metal, 0.35, {}, 8);
      b.blob(p(0, -0.02, -0.28), s(0.07, 0.13, 0.18), grip, 0.4, {}, 8);
      break;
    case 2:
      barrel(-0.03, 0.02, 0.22, 0.035, 0.5, metal);
      barrel(0.03, 0.02, 0.22, 0.035, 0.5, metal);
      b.blob(p(0, -0.02, 0.18), s(0.12, 0.1, 0.24), grip, 0.4, {}, 8);
      b.blob(p(0, -0.03, -0.18), s(0.09, 0.15, 0.36), grip, 0.45, {}, 8);
      break;
    case 3:
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        barrel(Math.cos(a) * 0.055, Math.sin(a) * 0.055, 0.28, 0.022, 0.52, metal);
      }
      barrel(0, 0, 0.44, 0.09, 0.05, body);
      barrel(0, 0, -0.04, 0.11, 0.22, body);
      b.blob(p(0, -0.14, -0.02), s(0.16, 0.16, 0.2), '#C8452B', 0.35, {}, 8);
      break;
    default:
      barrel(0, 0.06, 0.05, 0.085, 0.8, body);
      barrel(0, 0.06, 0.46, 0.11, 0.08, metal);
      barrel(0, 0.06, -0.38, 0.11, 0.1, metal);
      b.tube(p(0, 0.06, 0.56), 0.075 * k, 0.005, 0.18 * k, '#D7261E', { turn: Z_AXIS }, 8);
      b.blob(p(0, -0.08, 0.02), s(0.07, 0.18, 0.09), grip, 0.4, {}, 8);
  }
}

const ROT = '#86B94C';
const ROT_DARK = '#5E8C34';
const CLOTH = '#FFFFFF';

export function zombie(kind: 'walker' | 'runner' | 'armored' | 'brute'): Geometry {
  const b = new Builder();
  const fat = kind === 'brute';
  const thin = kind === 'runner';
  const legs = { pivot: 0.42 };
  const width = fat ? 0.82 : thin ? 0.38 : 0.46;
  const legX = fat ? 0.2 : 0.12;
  for (const [x, part] of [[-legX, Part.LegL], [legX, Part.LegR]]) {
    b.blob([x, 0.25, 0], [fat ? 0.28 : 0.18, 0.36, fat ? 0.28 : 0.19], '#4A4458', 0.6, { ...legs, part }, 8);
    b.blob([x, 0.07, 0.05], [fat ? 0.26 : 0.18, 0.14, 0.28], ROT_DARK, 0.7, { ...legs, part }, 8);
  }
  const lean: Style = { turn: [thin ? 0.35 : 0.12, 0, 0], at: [0, 0.42, 0] };
  b.blob([0, 0.63, 0], [width, 0.5, fat ? 0.74 : 0.32], CLOTH, fat ? 0.8 : 0.6, { ...lean, tint: true }, fat ? 12 : 10);
  b.blob([width * 0.12, 0.56, fat ? 0.17 : 0.06], [width * 0.45, 0.22, fat ? 0.46 : 0.24], ROT, 0.8, lean, 8);

  const armX = width / 2 + 0.05;
  const thick = fat ? 0.24 : 0.14;
  for (const [x, part, lift] of [[-armX, Part.ArmL, -1.5], [armX, Part.ArmR, -1.32]]) {
    const style = { part, pivot: 0.78, turn: [lift, 0, 0] as Vec3, at: [x, 0.78, 0.04] as Vec3 };
    b.blob([x, 0.7, 0.04], [thick + 0.04, 0.24, thick + 0.04], CLOTH, 0.7, { ...style, tint: true }, 8);
    b.blob([x, 0.5, 0.04], [thick, 0.4, thick], ROT, 0.75, style, 8);
    b.blob([x, 0.28, 0.04], [thick + 0.05, 0.16, thick + 0.02], ROT_DARK, 0.8, style, 8);
  }

  const head: Style = { part: Part.Head };
  const hy = thin ? 0.98 : 1.03;
  const hz = thin ? 0.2 : fat ? 0.12 : 0.07;
  const size = fat ? 0.36 : 0.42;
  b.blob([0, hy, hz], [size, size * 0.95, size * 0.92], ROT, 0.8, head, 12);
  b.blob([0, hy - size * 0.36, hz + size * 0.2], [size * 0.62, size * 0.24, size * 0.62], ROT_DARK, 0.7, head, 8);
  b.blob([0, hy - size * 0.24, hz + size * 0.38], [size * 0.5, size * 0.12, size * 0.24], '#3A1418', 0.6, head, 8);
  for (const x of [-1, 1]) {
    b.blob([x * size * 0.23, hy + size * 0.08, hz + size * 0.4], [size * 0.3, size * 0.32, size * 0.2], '#FFF6D8', 0.95, head, 8);
    b.blob([x * size * 0.2, hy + size * 0.06, hz + size * 0.5], [size * 0.11, size * 0.13, size * 0.08], '#C21F1F', 1, head, 6);
    b.blob([x * size * 0.5, hy, hz - 0.02], [size * 0.14, size * 0.26, size * 0.18], ROT_DARK, 0.9, head, 6);
  }
  if (kind === 'armored') {
    b.blob([0, hy + 0.1, hz - 0.02], [0.52, 0.34, 0.52], '#69737F', 0.75, head, 12);
    b.blob([0, hy + 0.02, hz + 0.02], [0.56, 0.07, 0.58], '#49525C', 0.7, head, 12);
    b.blob([0, 0.66, 0.02], [0.54, 0.42, 0.44], '#5B6570', 0.45, lean);
    b.blob([0, 0.66, 0.2], [0.3, 0.12, 0.1], '#D9DEE3', 0.4, lean, 8);
    for (const x of [-0.3, 0.3]) b.blob([x, 0.84, 0], [0.24, 0.16, 0.28], '#69737F', 0.8, lean, 8);
  } else {
    b.blob([-0.04, hy + size * 0.42, hz - 0.03], [size * 0.62, size * 0.24, size * 0.7], '#4B3A4F', 0.8, head, 8);
  }
  if (fat) {
    for (const x of [-0.12, 0.1]) b.blob([x, 0.36 + x, 0.33], [0.1, 0.1, 0.08], '#D3E86A', 1, {}, 6);
  }
  return b.done();
}

export function boss(): Geometry {
  const b = new Builder(1.4);
  for (const [x, part] of [[-0.21, Part.LegL], [0.21, Part.LegR]]) {
    b.blob([x, 0.24, 0], [0.32, 0.42, 0.34], '#3A3550', 0.6, { part, pivot: 0.42 });
    b.blob([x, 0.07, 0.07], [0.34, 0.16, 0.44], '#4C7A2C', 0.7, { part, pivot: 0.42 });
  }
  b.blob([0, 0.68, 0], [0.86, 0.62, 0.66], '#7C3F8C', 0.75, {}, 14);
  b.blob([0, 0.58, 0.12], [0.6, 0.46, 0.52], '#7FB247', 0.85, {}, 12);
  b.blob([0, 0.42, 0], [0.74, 0.12, 0.62], '#2A2420', 0.6, {}, 12);
  b.blob([0, 0.42, 0.28], [0.18, 0.14, 0.1], '#FFC700', 0.4, {}, 8);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    b.blob([Math.cos(a) * 0.33, 0.93, Math.sin(a) * 0.3], [0.21, 0.18, 0.21], i % 2 ? '#2B2F36' : '#373C45', 0.7, {}, 7);
  }
  for (const [x, part, lift] of [[-0.5, Part.ArmL, -0.55], [0.5, Part.ArmR, -0.95]]) {
    const style = { part, pivot: 0.84, turn: [lift, 0, x * 0.35] as Vec3, at: [x, 0.84, 0] as Vec3 };
    b.blob([x, 0.8, 0], [0.34, 0.34, 0.34], '#7C3F8C', 0.8, style);
    b.blob([x, 0.56, 0], [0.24, 0.48, 0.24], '#86B94C', 0.75, style);
    b.blob([x, 0.28, 0], [0.32, 0.3, 0.32], '#6EA03C', 0.75, style);
    if (part === Part.ArmR) {
      const sign = { ...style, turn: [lift - 0.5, 0, 0.1] as Vec3 };
      b.tube([x, 0.26, 0.3], 0.035, 0.035, 1.3, '#AEB8C2', { ...sign, turn: [lift + 1.2, 0, 0] });
      const tip: Style = { ...sign, turn: [lift + 1.2, 0, 0] };
      b.blob([x, 1.0, 0.3], [0.62, 0.62, 0.07], '#FFFFFF', 0.35, tip, 12);
      b.blob([x, 1.0, 0.3], [0.54, 0.54, 0.1], '#D7261E', 0.35, tip, 12);
      b.box([x, 1.0, 0.3], [0.36, 0.11, 0.13], '#FFFFFF', tip);
    }
  }
  const head: Style = { part: Part.Head };
  b.blob([0, 1.16, 0.1], [0.46, 0.44, 0.44], '#86B94C', 0.8, head, 14);
  b.blob([0, 1.02, 0.18], [0.42, 0.18, 0.4], '#6EA03C', 0.6, head);
  b.blob([0, 1.06, 0.33], [0.32, 0.08, 0.14], '#3A1418', 0.5, head, 8);
  for (const x of [-0.1, -0.03, 0.04, 0.11]) b.blob([x, 1.03, 0.39], [0.05, 0.07, 0.04], '#FFF6D8', 0.5, head, 6);
  for (const x of [-0.1, 0.1]) {
    b.blob([x, 1.2, 0.3], [0.14, 0.12, 0.1], '#FFE14A', 0.9, head, 8);
    b.blob([x * 0.95, 1.19, 0.35], [0.05, 0.06, 0.04], '#C21F1F', 1, head, 6);
    b.blob([x, 1.28, 0.3], [0.18, 0.06, 0.12], '#4C7A2C', 0.6, { part: Part.Head, turn: [0, 0, x * 3.2], at: [x, 1.28, 0.3] }, 8);
  }
  return b.done();
}

export function barrel(): Geometry {
  const b = new Builder();
  const style = { part: Part.Roll, pivot: 0.75, turn: X_AXIS };
  const at = (x: number): Vec3 => [x, 0.75, 0];
  b.tube([0, 0.75, 0], 0.72, 0.72, 3.5, '#C8402E', style, 18);
  for (const x of [-1.72, -0.95, 0.95, 1.72]) b.tube(at(x), 0.78, 0.78, 0.16, '#8E2A1F', { ...style, at: at(x) }, 18);
  for (const x of [-1.33, 1.33]) {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      b.box([x, 0.75 + Math.cos(a) * 0.72, Math.sin(a) * 0.72], [0.5, 0.05, 0.27], i % 2 ? '#FFC700' : '#22262C', {
        part: Part.Roll,
        pivot: 0.75,
        turn: [a, 0, 0],
        at: [x, 0.75 + Math.cos(a) * 0.72, Math.sin(a) * 0.72],
      });
    }
  }
  return b.done();
}

export function gateFrame(): Geometry {
  const b = new Builder();
  for (const x of [-2.25, 2.25]) {
    for (let i = 0; i < 5; i++) {
      b.tube([x, 0.25 + i * 0.5, 0], 0.13, 0.13, 0.5, i % 2 ? '#22262C' : '#FFC700', {}, 10);
    }
    b.blob([x, 2.6, 0], [0.34, 0.34, 0.34], '#FFFFFF', 1, { tint: true });
    b.blob([x, 0.08, 0], [0.6, 0.18, 0.7], '#3A414B', 0.5);
  }
  b.box([0, 2.42, 0], [4.4, 0.14, 0.14], '#FFFFFF', { tint: true });
  return b.done();
}

export function rock(): Geometry {
  const b = new Builder();
  b.blob([0, 0, 0], [1, 0.86, 0.94], '#8B8580', 0.55, {}, 7);
  b.blob([0.2, 0.2, 0.1], [0.62, 0.6, 0.66], '#9C958F', 0.6, {}, 6);
  return b.done();
}

export function cube(): Geometry {
  return new Builder().box([0, 0, 0], [1, 1, 1], '#FFFFFF', { tint: true }).done();
}

export function bullet(): Geometry {
  return new Builder().blob([0, 0, 0], [0.1, 0.1, 0.8], '#FFFFFF', 0.8, { tint: true }, 6).done();
}

export function rocket(): Geometry {
  const b = new Builder();
  b.blob([0, 0, 0.05], [0.16, 0.16, 0.5], '#EDEFF2', 0.7, {}, 8);
  b.blob([0, 0, -0.2], [0.17, 0.17, 0.2], '#D7261E', 0.9, {}, 8);
  b.blob([0, 0, 0.36], [0.16, 0.16, 0.36], '#FFB020', 1, {}, 6);
  return b.done();
}

export function bridge(): Geometry {
  const b = new Builder();
  const from = 14;
  const to = -66;
  const concrete = '#D5D9DD';
  const length = from - to;
  const middle = (from + to) / 2;

  for (const side of [-1, 1]) {
    const x = side * (ROAD_HALF + 0.3);
    b.box([x, 0.22, middle], [0.42, 0.44, length], concrete);
    b.box([x + side * 0.3, -0.6, middle], [0.5, 1.6, length], '#98A2AD');
    b.box([x, 0.98, middle], [0.12, 0.1, length], '#E4572E');
    b.box([x, 0.7, middle], [0.08, 0.07, length], '#B9C1C9');
    for (let z = from; z > to; z -= 2.25) b.box([x, 0.7, z], [0.1, 0.6, 0.1], '#8B96A1');
  }

  const start = DIVIDER_END + 0.4;
  b.box([0, 0.3, (start + to) / 2], [0.5, 0.6, start - to], concrete);
  b.box([0, 0.64, (start + to) / 2], [0.3, 0.1, start - to], '#AEB6BE');
  for (let i = 0; i < 4; i++) {
    b.box([0, 0.12 + i * 0.2, start + 0.06], [0.72, 0.2, 0.3], i % 2 ? '#FFFFFF' : '#D7261E');
  }
  b.blob([0, 1.02, start + 0.06], [0.26, 0.26, 0.26], '#FFB020', 1);

  for (let z = -4; z > to; z -= 15) {
    for (const side of [-1, 1]) {
      const x = side * (ROAD_HALF + 0.75);
      b.tube([x, 2.2, z], 0.09, 0.06, 4.6, '#5C6772', {}, 6);
      b.box([x - side * 0.5, 4.5, z], [1.1, 0.08, 0.1], '#5C6772');
      b.blob([x - side * 1, 4.42, z], [0.5, 0.12, 0.24], '#FFF3C4', 0.6, {}, 6);
    }
  }

  for (const pz of [-34]) {
    for (const side of [-1, 1]) {
      const x = side * (ROAD_HALF + 1.5);
      b.box([x, 7, pz], [0.9, 18, 1.2], '#E4572E');
      for (let k = 1; k <= 7; k++) {
        for (const dir of [-1, 1]) {
          const reach = k * 3.4;
          const top = 5 + k * 1.45;
          const l = Math.hypot(reach, top);
          const c: Vec3 = [x - side * 0.4, top / 2, pz + (dir * reach) / 2];
          b.tube(c, 0.045, 0.045, l, '#F3D9CF', { turn: [-dir * Math.atan2(reach, top), 0, 0] }, 4);
        }
      }
    }
  }
  return b.done();
}
