/**
 * Magic Survival–style top-down renderer.
 * Silhouette entities, location-tinted backgrounds, soft glows.
 */

import type { ExpoWebGLRenderingContext } from 'expo-gl';
import type { Game } from '../game/engine';
import { ENEMIES, LOCATIONS, MAGICS, ORB_RADIUS, PLAYER_RADIUS } from '../game/config';

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
uniform vec2 uRes;
uniform vec2 uCam;
uniform float uZoom;
void main() {
  vec2 screen = (aPos - uCam) * uZoom;
  // y flip for typical GL if needed — keep natural
  vec2 ndc = vec2(screen.x / uRes.x * 2.0, screen.y / uRes.y * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);
}`;

const FS = `#version 300 es
precision highp float;
uniform vec3 uColor;
uniform float uAlpha;
out vec4 frag;
void main() {
  frag = vec4(uColor, uAlpha);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s) || 'shader');
  }
  return s;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export class Renderer {
  private gl: ExpoWebGLRenderingContext;
  private prog: WebGLProgram;
  private buf: WebGLBuffer;
  private uRes: WebGLUniformLocation;
  private uCam: WebGLUniformLocation;
  private uZoom: WebGLUniformLocation;
  private uColor: WebGLUniformLocation;
  private uAlpha: WebGLUniformLocation;
  private time = 0;

  constructor(gl: ExpoWebGLRenderingContext) {
    this.gl = gl;
    const vs = compile(gl, gl.VERTEX_SHADER, VS);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FS);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || 'link');
    }
    this.prog = prog;
    this.buf = gl.createBuffer()!;
    this.uRes = gl.getUniformLocation(prog, 'uRes')!;
    this.uCam = gl.getUniformLocation(prog, 'uCam')!;
    this.uZoom = gl.getUniformLocation(prog, 'uZoom')!;
    this.uColor = gl.getUniformLocation(prog, 'uColor')!;
    this.uAlpha = gl.getUniformLocation(prog, 'uAlpha')!;
  }

  private begin(camX: number, camY: number, zoom: number) {
    const gl = this.gl;
    const w = gl.drawingBufferWidth;
    const h = gl.drawingBufferHeight;
    gl.viewport(0, 0, w, h);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.prog);
    gl.uniform2f(this.uRes, w, h);
    gl.uniform2f(this.uCam, camX, camY);
    gl.uniform1f(this.uZoom, zoom);
    return { w, h };
  }

  private drawPoly(data: Float32Array, color: string, alpha = 1) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const [r, g, b] = hexToRgb(color);
    gl.uniform3f(this.uColor, r, g, b);
    gl.uniform1f(this.uAlpha, alpha);
    gl.drawArrays(gl.TRIANGLES, 0, data.length / 2);
  }

  private circle(cx: number, cy: number, r: number, segments = 20) {
    const verts: number[] = [];
    const segs = Math.max(8, segments);
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      verts.push(cx, cy, cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, cx + Math.cos(a1) * r, cy + Math.sin(a1) * r);
    }
    return new Float32Array(verts);
  }

  private ring(cx: number, cy: number, rInner: number, rOuter: number, segments = 24) {
    const verts: number[] = [];
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      const x0i = cx + Math.cos(a0) * rInner;
      const y0i = cy + Math.sin(a0) * rInner;
      const x0o = cx + Math.cos(a0) * rOuter;
      const y0o = cy + Math.sin(a0) * rOuter;
      const x1i = cx + Math.cos(a1) * rInner;
      const y1i = cy + Math.sin(a1) * rInner;
      const x1o = cx + Math.cos(a1) * rOuter;
      const y1o = cy + Math.sin(a1) * rOuter;
      verts.push(x0i, y0i, x0o, y0o, x1o, y1o, x0i, y0i, x1o, y1o, x1i, y1i);
    }
    return new Float32Array(verts);
  }

  /** Simple triangle fan for robe / hat shapes */
  private fan(cx: number, cy: number, pts: [number, number][]) {
    const verts: number[] = [];
    for (let i = 1; i < pts.length - 1; i++) {
      verts.push(cx + pts[0][0], cy + pts[0][1], cx + pts[i][0], cy + pts[i][1], cx + pts[i + 1][0], cy + pts[i + 1][1]);
    }
    // if only 3 points
    if (pts.length === 3) {
      return new Float32Array([
        cx + pts[0][0], cy + pts[0][1],
        cx + pts[1][0], cy + pts[1][1],
        cx + pts[2][0], cy + pts[2][1],
      ]);
    }
    return new Float32Array(verts);
  }

  private drawCircle(x: number, y: number, r: number, color: string, alpha = 1, segs = 20) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(r) || r <= 0) return;
    this.drawPoly(this.circle(x, y, r, segs), color, alpha);
  }

  private drawRing(x: number, y: number, ri: number, ro: number, color: string, alpha = 1) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    this.drawPoly(this.ring(x, y, ri, ro), color, alpha);
  }

  private loc(game: Game) {
    return LOCATIONS.find((l) => l.id === game.locationId) ?? LOCATIONS[0];
  }

  /** Static backdrop while menu is open */
  renderIdle(game: Game) {
    const gl = this.gl;
    const loc = this.loc(game);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(loc.bg[0], loc.bg[1], loc.bg[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.endFrameEXP();
  }

  /** Repeating floor tiles — Kenney-inspired palette per location */
  private drawTileFloor(px: number, py: number, loc: (typeof LOCATIONS)[number]) {
    const TILE = 1.6;
    const palettes: Record<string, string[]> = {
      forest: ['#1A2E24', '#1F352A', '#243D30', '#1C3228', '#274532'],
      ruins: ['#2A2420', '#322C28', '#3A342E', '#2E2824', '#403830'],
      swamp: ['#1A2A1E', '#203028', '#1E2C22', '#243428', '#1C281F'],
      void: ['#1A1A28', '#222230', '#2A2A38', '#1E1E2C', '#262634'],
      citadel: ['#2A1A1A', '#321E1E', '#3A2424', '#2E1C1C', '#402828'],
    };
    const palette = palettes[loc.id] ?? palettes.forest;
    const accent = loc.grid ?? '#3A4A40';

    const half = 30;
    const gx0 = Math.floor((px - half) / TILE);
    const gy0 = Math.floor((py - half) / TILE);
    const count = Math.ceil((half * 2) / TILE) + 2;

    for (let ix = 0; ix < count; ix++) {
      for (let iy = 0; iy < count; iy++) {
        const tx = gx0 + ix;
        const ty = gy0 + iy;
        const x = tx * TILE;
        const y = ty * TILE;
        const h = Math.abs(Math.sin(tx * 127.1 + ty * 311.7) * 43758.5453);
        const vi = Math.floor((h - Math.floor(h)) * palette.length);
        const col = palette[vi];
        const ht = TILE * 0.5 - 0.02;
        const quad = new Float32Array([
          x - ht, y - ht, x + ht, y - ht, x + ht, y + ht,
          x - ht, y - ht, x + ht, y + ht, x - ht, y + ht,
        ]);
        this.drawPoly(quad, col, 1);
        if ((tx + ty) % 3 === 0) {
          const ih = ht * 0.5;
          const inner = new Float32Array([
            x - ih, y - ih, x + ih, y - ih, x + ih, y + ih,
            x - ih, y - ih, x + ih, y + ih, x - ih, y + ih,
          ]);
          this.drawPoly(inner, accent, 0.12);
        }
      }
    }
  }

  private drawPlayer(
    x: number,
    y: number,
    facing: number,
    inv: boolean,
    accent: string,
    moving: boolean,
    attacking: boolean
  ) {
    const body = inv ? '#FFFFFF' : '#E8DCC8';
    const robe = inv ? '#A0A8C0' : '#3A4570';
    const robeDark = inv ? '#707890' : '#2A3050';
    const hat = inv ? '#606880' : '#2A2048';
    // walk cycle phase
    const phase = moving ? Math.floor(this.time * 8) % 4 : 0;
    const legA = moving ? (phase === 0 || phase === 3 ? 0.12 : -0.08) : 0;
    const legB = moving ? -legA : 0;
    const bob = moving ? Math.sin(this.time * 10) * 0.04 : 0;
    const cy = y + bob;

    // aura
    this.drawCircle(x, cy, PLAYER_RADIUS * 1.5, accent, 0.1);
    // legs (pixel blocks)
    this.drawPoly(
      new Float32Array([
        x - 0.22, cy + 0.25 + legA, x - 0.08, cy + 0.25 + legA, x - 0.08, cy + 0.5 + legA,
        x - 0.22, cy + 0.25 + legA, x - 0.08, cy + 0.5 + legA, x - 0.22, cy + 0.5 + legA,
      ]),
      robeDark,
      1
    );
    this.drawPoly(
      new Float32Array([
        x + 0.08, cy + 0.25 + legB, x + 0.22, cy + 0.25 + legB, x + 0.22, cy + 0.5 + legB,
        x + 0.08, cy + 0.25 + legB, x + 0.22, cy + 0.5 + legB, x + 0.08, cy + 0.5 + legB,
      ]),
      robeDark,
      1
    );
    // robe body
    this.drawPoly(
      this.fan(x, cy, [
        [0, -0.15],
        [-0.42, 0.35],
        [0.42, 0.35],
      ]),
      robe,
      1
    );
    this.drawPoly(
      this.fan(x, cy, [
        [0, -0.1],
        [-0.28, 0.28],
        [0.28, 0.28],
      ]),
      robeDark,
      0.5
    );
    // head
    this.drawCircle(x, cy - 0.22, 0.2, body, 1, 12);
    // eyes
    this.drawCircle(x - 0.07, cy - 0.24, 0.04, '#1A1A28', 1, 6);
    this.drawCircle(x + 0.07, cy - 0.24, 0.04, '#1A1A28', 1, 6);
    // hat brim + cone
    this.drawCircle(x, cy - 0.36, 0.28, hat, 1, 12);
    this.drawPoly(
      this.fan(x, cy, [
        [0, -0.85],
        [-0.2, -0.36],
        [0.2, -0.36],
      ]),
      hat,
      1
    );
    // staff / attack flash
    const fx = Math.cos(facing);
    const fy = Math.sin(facing);
    if (attacking) {
      this.drawCircle(x + fx * 0.7, cy + fy * 0.7, 0.18, accent, 0.9, 10);
      this.drawCircle(x + fx * 0.9, cy + fy * 0.9, 0.1, '#FFFFFF', 0.8, 8);
    } else {
      this.drawCircle(x + fx * 0.55, cy + fy * 0.55, 0.08, accent, 0.85, 8);
    }
  }

  private drawEnemy(x: number, y: number, r: number, kind: string, flash: boolean, tint: string) {
    if (flash) {
      this.drawCircle(x, y, r * 1.15, '#FFFFFF', 0.95);
      return;
    }
    const phase = Math.floor(this.time * 6 + x * 2) % 4;
    const bob = (phase % 2 === 0 ? 1 : -1) * r * 0.08;
    const cy = y + bob;

    if (kind === 'runner') {
      // elongated body + head bob
      this.drawPoly(
        new Float32Array([
          x - r * 0.7, cy - r * 0.25, x + r * 0.5, cy - r * 0.35, x + r * 0.7, cy + r * 0.25,
          x - r * 0.7, cy - r * 0.25, x + r * 0.7, cy + r * 0.25, x - r * 0.5, cy + r * 0.3,
        ]),
        tint,
        1
      );
      this.drawCircle(x + r * 0.45, cy - r * 0.15, r * 0.35, tint, 1, 10);
      this.drawCircle(x + r * 0.55, cy - r * 0.2, r * 0.08, '#FFE0E0', 0.9, 6);
      // legs
      this.drawCircle(x - r * 0.3, cy + r * 0.4 + bob * 0.5, r * 0.15, tint, 1, 8);
      this.drawCircle(x + r * 0.1, cy + r * 0.4 - bob * 0.5, r * 0.15, tint, 1, 8);
    } else if (kind === 'tank') {
      this.drawPoly(
        new Float32Array([
          x - r, cy - r * 0.7, x + r, cy - r * 0.7, x + r, cy + r * 0.8,
          x - r, cy - r * 0.7, x + r, cy + r * 0.8, x - r, cy + r * 0.8,
        ]),
        '#1A1A28',
        1
      );
      this.drawPoly(
        new Float32Array([
          x - r * 0.65, cy - r * 0.4, x + r * 0.65, cy - r * 0.4, x + r * 0.65, cy + r * 0.5,
          x - r * 0.65, cy - r * 0.4, x + r * 0.65, cy + r * 0.5, x - r * 0.65, cy + r * 0.5,
        ]),
        '#2A2A48',
        1
      );
      this.drawCircle(x - r * 0.3, cy - r * 0.1, r * 0.16, '#FF3344', 1, 8);
      this.drawCircle(x + r * 0.3, cy - r * 0.1, r * 0.16, '#FF3344', 1, 8);
    } else if (kind === 'spitter') {
      this.drawCircle(x, cy, r, '#1A3A22', 1, 12);
      this.drawCircle(x, cy + r * 0.4, r * 0.4, '#2A4A30', 1, 10);
      this.drawCircle(x, cy - r * 0.05, r * 0.28, '#66FF88', 0.85, 10);
      this.drawCircle(x - r * 0.1, cy - r * 0.05, r * 0.06, '#102010', 1, 6);
      this.drawCircle(x + r * 0.1, cy - r * 0.05, r * 0.06, '#102010', 1, 6);
    } else if (kind === 'elite') {
      this.drawCircle(x, cy, r * 1.05, '#2A1040', 1, 14);
      this.drawCircle(x - r * 0.55, cy - r * 0.35, r * 0.4, '#2A1040', 1, 10);
      this.drawCircle(x + r * 0.55, cy - r * 0.35, r * 0.4, '#2A1040', 1, 10);
      this.drawCircle(x - r * 0.25, cy - r * 0.05, r * 0.14, '#FF44AA', 1, 8);
      this.drawCircle(x + r * 0.25, cy - r * 0.05, r * 0.14, '#FF44AA', 1, 8);
      this.drawRing(x, cy, r * 1.05, r * 1.25, '#C77DFF', 0.3 + 0.1 * Math.sin(this.time * 5));
    } else if (kind === 'boss') {
      this.drawCircle(x, cy, r, '#3A1010', 1, 16);
      this.drawCircle(x - r * 0.55, cy - r * 0.35, r * 0.48, '#2A0A0A', 1, 12);
      this.drawCircle(x + r * 0.55, cy - r * 0.35, r * 0.48, '#2A0A0A', 1, 12);
      this.drawCircle(x, cy + r * 0.35, r * 0.45, '#2A0A0A', 1, 12);
      this.drawCircle(x - r * 0.28, cy - r * 0.1, r * 0.18, '#FF2222', 1, 8);
      this.drawCircle(x + r * 0.28, cy - r * 0.1, r * 0.18, '#FF2222', 1, 8);
      this.drawRing(x, cy, r * 1.05, r * 1.22, '#FF4455', 0.35 + 0.15 * Math.sin(this.time * 3));
    } else {
      // swarm — blobby with limb wobble
      this.drawCircle(x, cy, r, tint, 1, 14);
      this.drawCircle(x - r * 0.4, cy - r * 0.35 + bob, r * 0.4, tint, 1, 10);
      this.drawCircle(x + r * 0.4, cy - r * 0.3 - bob, r * 0.38, tint, 1, 10);
      this.drawCircle(x - r * 0.18, cy - r * 0.05, r * 0.1, '#FF5566', 0.9, 6);
      this.drawCircle(x + r * 0.18, cy - r * 0.05, r * 0.1, '#FF5566', 0.9, 6);
    }
  }

  private drawSkillProj(x: number, y: number, r: number, magic: string, color: string) {
    const pulse = 1 + 0.12 * Math.sin(this.time * 10 + x);
    this.drawCircle(x, y, r * 2.4 * pulse, color, 0.1);
    this.drawCircle(x, y, r * 1.5, color, 0.22);
    this.drawCircle(x, y, r, color, 0.95);
    if (magic === 'fireball' || magic === 'meteor') {
      this.drawCircle(x, y, r * 0.45, '#FFE8A0', 0.85, 10);
      this.drawCircle(x - r * 0.5, y - r * 0.3, r * 0.25, color, 0.5, 8);
    } else if (magic === 'bolt') {
      this.drawCircle(x, y, r * 0.35, '#FFFFFF', 0.8, 8);
      this.drawCircle(x - r * 0.7, y, r * 0.2, color, 0.4, 6);
    } else if (magic === 'laser' || magic === 'arcane') {
      this.drawCircle(x, y, r * 0.4, '#FFFFFF', 0.75, 8);
    } else if (magic === 'orb') {
      this.drawRing(x, y, r * 0.4, r * 0.85, color, 0.7);
      this.drawCircle(x, y, r * 0.25, '#FFFFFF', 0.6, 8);
    } else if (magic === 'satellite') {
      this.drawRing(x, y, r * 0.5, r * 0.95, color, 0.55);
      this.drawCircle(x, y, r * 0.35, '#FFFFFF', 0.5, 8);
    }
  }

  render(game: Game, dt: number) {
    this.time += dt;
    const gl = this.gl;
    const loc = this.loc(game);
    const px = Number.isFinite(game.player.x) ? game.player.x : 0;
    const py = Number.isFinite(game.player.y) ? game.player.y : 0;

    gl.clearColor(loc.bg[0], loc.bg[1], loc.bg[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const w = gl.drawingBufferWidth;
    const h = gl.drawingBufferHeight;
    const zoom = Math.min(w, h) / 26;
    this.begin(px, py, zoom);

    // === TILEMAP FLOOR (repeating tiles, camera-aligned) ===
    this.drawTileFloor(px, py, loc);
    // sparse "trees/ruins" markers by location
    for (let i = 0; i < 18; i++) {
      const seed = Math.sin(i * 12.9898 + (game.locationId?.length ?? 1)) * 43758.5453;
      const fx = (seed - Math.floor(seed)) * 40 - 20;
      const fy = (Math.sin(i * 78.233) * 0.5 + 0.5) * 40 - 20;
      const wx = Math.floor(px / 40) * 40 + fx;
      const wy = Math.floor(py / 40) * 40 + fy;
      if (Math.hypot(wx - px, wy - py) > 22) continue;
      if (game.locationId === 'forest') {
        this.drawCircle(wx, wy, 0.55, '#0A1814', 0.9, 10);
        this.drawCircle(wx, wy - 0.35, 0.7, '#0E221C', 0.85, 10);
      } else if (game.locationId === 'ruins') {
        this.drawPoly(
          this.fan(wx, wy, [
            [-0.4, 0.5],
            [0.4, 0.5],
            [0.35, -0.6],
            [-0.35, -0.55],
          ]),
          '#1A1210',
          0.75
        );
      } else if (game.locationId === 'swamp') {
        this.drawCircle(wx, wy, 0.9, '#0C1A0C', 0.35, 12);
      } else if (game.locationId === 'void') {
        this.drawRing(wx, wy, 0.3, 0.55, '#1A1A40', 0.4);
      } else {
        this.drawCircle(wx, wy, 0.4, '#1A0C12', 0.7, 8);
      }
    }

    // auras
    for (const a of game.auras) {
      const col = MAGICS[a.magic]?.color ?? loc.accent;
      const pulse = 1 + 0.05 * Math.sin(this.time * 8);
      this.drawCircle(a.x, a.y, a.radius * pulse, col, 0.08);
      this.drawRing(a.x, a.y, a.radius * 0.88 * pulse, a.radius * pulse, col, 0.28);
      if (a.magic === 'electric') {
        const ang = this.time * 5;
        for (let k = 0; k < 3; k++) {
          const aa = ang + (k * Math.PI * 2) / 3;
          this.drawCircle(a.x + Math.cos(aa) * a.radius * 0.7, a.y + Math.sin(aa) * a.radius * 0.7, 0.12, col, 0.5, 8);
        }
      }
    }

    // orbs
    for (const o of game.orbs) {
      const c = o.size === 'large' ? '#C77DFF' : o.size === 'medium' ? '#FFAA44' : '#55AAFF';
      this.drawCircle(o.x, o.y, ORB_RADIUS[o.size] * 1.7, c, 0.15);
      this.drawCircle(o.x, o.y, ORB_RADIUS[o.size], c, 0.95);
      this.drawCircle(o.x, o.y, ORB_RADIUS[o.size] * 0.4, '#FFFFFF', 0.5, 8);
    }

    // hearts
    for (const ht of game.hearts) {
      this.drawCircle(ht.x, ht.y, 0.36, '#FF4466', 0.2);
      this.drawCircle(ht.x, ht.y, 0.24, '#FF6688', 0.95);
    }

    // chests
    for (const c of game.chests) {
      if (c.open) continue;
      this.drawCircle(c.x, c.y, 0.75, '#F5D76E', 0.18);
      this.drawPoly(
        this.fan(c.x, c.y, [
          [-0.4, 0.35],
          [0.4, 0.35],
          [0.4, -0.25],
          [-0.4, -0.25],
        ]),
        '#C4A035',
        1
      );
      this.drawCircle(c.x, c.y + 0.05, 0.12, '#FFE9A0', 0.95, 8);
    }

    // altars
    for (const a of game.altars) {
      if (a.claimed) continue;
      const col = a.kind === 'elite' ? '#C77DFF' : loc.accent;
      this.drawRing(a.x, a.y, 0.65, 1.0, col, 0.4);
      this.drawCircle(a.x, a.y, 0.32, col, 0.9);
      this.drawCircle(a.x, a.y, 0.12, '#FFFFFF', 0.5, 8);
    }

    // enemies
    for (const e of game.enemies) {
      this.drawEnemy(e.x, e.y, e.radius, e.kind, e.flash > 0, loc.enemyTint);
      if (e.kind === 'elite' || e.kind === 'boss') {
        const pct = Math.max(0, e.hp / e.maxHp);
        this.drawRing(e.x, e.y, e.radius + 0.15, e.radius + 0.28, '#44FF88', 0.25 + pct * 0.45);
      }
    }

    // projectiles
    for (const pr of game.projectiles) {
      const col = MAGICS[pr.magic]?.color ?? '#FFFFFF';
      this.drawSkillProj(pr.x, pr.y, pr.radius, pr.magic, col);
    }

    // orbits
    for (const o of game.orbits) {
      const ox = px + Math.cos(o.angle) * o.dist;
      const oy = py + Math.sin(o.angle) * o.dist;
      this.drawSkillProj(ox, oy, o.radius, 'satellite', MAGICS.satellite.color);
    }

    // summons
    for (const s of game.summons) {
      this.drawCircle(s.x, s.y, s.radius * 1.5, MAGICS.spirit.color, 0.15);
      this.drawEnemy(s.x, s.y, s.radius * 0.85, 'swarm', false, MAGICS.spirit.color);
    }

    // particles
    for (const p of game.particles) {
      this.drawCircle(p.x, p.y, p.size, p.color, Math.min(1, p.life * 3), 8);
    }

    // player last
    const inv = game.player.iframe > 0 && Math.floor(game.player.iframe * 14) % 2 === 0;
    const moving = Math.hypot(game.player.vx, game.player.vy) > 0.4;
    const attacking =
      game.player.iframe > 0.05 ||
      game.magics.some((m) => {
        const def = MAGICS[m.id];
        return !!def && m.cd > def.cd * 0.55;
      });
    this.drawPlayer(px, py, game.player.facing, inv, loc.accent, moving, attacking);

    gl.endFrameEXP();
  }
}
