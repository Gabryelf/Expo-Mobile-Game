/**
 * Top-down renderer — Magic Survival inspired dark sketch look.
 */

import type { ExpoWebGLRenderingContext } from 'expo-gl';
import type { Game } from '../game/engine';
import { ENEMIES, MAGICS, ORB_RADIUS, PLAYER_RADIUS } from '../game/config';

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
uniform vec2 uRes;
uniform vec2 uCam;
uniform float uZoom;
void main() {
  vec2 screen = (aPos - uCam) * uZoom;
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
  const n = parseInt(hex.replace('#', ''), 16);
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

  private circle(cx: number, cy: number, r: number, segments = 22) {
    const verts: number[] = [];
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      verts.push(cx, cy, cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, cx + Math.cos(a1) * r, cy + Math.sin(a1) * r);
    }
    return new Float32Array(verts);
  }

  private ring(cx: number, cy: number, rInner: number, rOuter: number, segments = 28) {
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

  private drawCircle(x: number, y: number, r: number, color: string, alpha = 1) {
    this.drawPoly(this.circle(x, y, r), color, alpha);
  }

  private drawRing(x: number, y: number, ri: number, ro: number, color: string, alpha = 1) {
    this.drawPoly(this.ring(x, y, ri, ro), color, alpha);
  }

  render(game: Game, _dt: number, _dim = 0) {
    const gl = this.gl;
    const w = gl.drawingBufferWidth;
    const h = gl.drawingBufferHeight;

    gl.viewport(0, 0, w, h);
    // deep ink teal-black
    gl.clearColor(0.035, 0.045, 0.055, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.prog);

    const zoom = Math.min(w, h) / 26;
    gl.uniform2f(this.uRes, w, h);
    gl.uniform2f(this.uCam, game.player.x, game.player.y);
    gl.uniform1f(this.uZoom, zoom);

    const px = game.player.x;
    const py = game.player.y;

    // subtle grid
    const step = 3.5;
    const gx0 = Math.floor((px - 20) / step) * step;
    const gy0 = Math.floor((py - 20) / step) * step;
    for (let ix = 0; ix < 14; ix++) {
      for (let iy = 0; iy < 14; iy++) {
        const x = gx0 + ix * step;
        const y = gy0 + iy * step;
        this.drawCircle(x, y, 0.05, '#1A2A28', 0.55);
      }
    }

    // auras (soft glow)
    for (const a of game.auras) {
      const col = MAGICS[a.magic]?.color ?? '#88CCFF';
      this.drawCircle(a.x, a.y, a.radius, col, 0.1);
      this.drawRing(a.x, a.y, a.radius * 0.92, a.radius, col, 0.28);
    }

    // orbs — bright XP
    for (const o of game.orbs) {
      const c = o.size === 'large' ? '#C77DFF' : o.size === 'medium' ? '#FFAA44' : '#55AAFF';
      this.drawCircle(o.x, o.y, ORB_RADIUS[o.size] * 1.6, c, 0.15);
      this.drawCircle(o.x, o.y, ORB_RADIUS[o.size], c, 0.95);
    }

    // hearts
    for (const ht of game.hearts) {
      this.drawCircle(ht.x, ht.y, 0.38, '#FF4466', 0.2);
      this.drawCircle(ht.x, ht.y, 0.26, '#FF6688', 0.95);
    }

    // chests
    for (const c of game.chests) {
      if (c.open) continue;
      this.drawCircle(c.x, c.y, 0.7, '#F5D76E', 0.2);
      this.drawCircle(c.x, c.y, 0.45, '#C4A035', 1);
      this.drawCircle(c.x, c.y, 0.2, '#FFE9A0', 0.9);
    }

    // altars
    for (const a of game.altars) {
      if (a.claimed) continue;
      const col = a.kind === 'elite' ? '#C77DFF' : '#5EEAD4';
      this.drawRing(a.x, a.y, 0.7, 0.95, col, 0.45);
      this.drawCircle(a.x, a.y, 0.35, col, 0.85);
    }

    // enemies — black silhouettes with slight color tint by kind
    for (const e of game.enemies) {
      const def = ENEMIES[e.kind];
      if (e.flash > 0) {
        this.drawCircle(e.x, e.y, e.radius * 1.05, '#FFFFFF', 0.95);
      } else {
        // soft outline
        this.drawCircle(e.x, e.y, e.radius * 1.08, '#0A0A0A', 0.5);
        this.drawCircle(e.x, e.y, e.radius, def.color, 1);
        // eye gleam for elites/boss
        if (e.kind === 'elite' || e.kind === 'boss') {
          this.drawCircle(e.x - e.radius * 0.25, e.y - e.radius * 0.15, e.radius * 0.15, '#FF4466', 0.9);
          this.drawCircle(e.x + e.radius * 0.25, e.y - e.radius * 0.15, e.radius * 0.15, '#FF4466', 0.9);
          // hp ring
          const pct = Math.max(0, e.hp / e.maxHp);
          this.drawRing(e.x, e.y, e.radius + 0.18, e.radius + 0.28, '#44FF88', 0.35 + pct * 0.4);
        }
      }
    }

    // projectiles with glow
    for (const pr of game.projectiles) {
      const col = MAGICS[pr.magic]?.color ?? '#FFFFFF';
      this.drawCircle(pr.x, pr.y, pr.radius * 1.8, col, 0.18);
      this.drawCircle(pr.x, pr.y, pr.radius, col, 0.95);
    }

    // orbits
    for (const o of game.orbits) {
      const ox = px + Math.cos(o.angle) * o.dist;
      const oy = py + Math.sin(o.angle) * o.dist;
      this.drawCircle(ox, oy, o.radius * 1.5, MAGICS.satellite.color, 0.15);
      this.drawCircle(ox, oy, o.radius, MAGICS.satellite.color, 0.95);
    }

    // summons
    for (const s of game.summons) {
      this.drawCircle(s.x, s.y, s.radius * 1.4, MAGICS.spirit.color, 0.2);
      this.drawCircle(s.x, s.y, s.radius, MAGICS.spirit.color, 0.85);
    }

    // particles
    for (const p of game.particles) {
      this.drawCircle(p.x, p.y, p.size, p.color, Math.min(1, p.life * 3));
    }

    // player — chalk body + cyan accent ring
    const inv = game.player.iframe > 0 && Math.floor(game.player.iframe * 14) % 2 === 0;
    if (!inv) {
      this.drawRing(px, py, PLAYER_RADIUS * 1.15, PLAYER_RADIUS * 1.45, '#5EEAD4', 0.35);
    }
    this.drawCircle(px, py, PLAYER_RADIUS, inv ? '#FFFFFF' : '#E8F0EE', 1);
    // hat-ish triangle feel via small offset circle
    this.drawCircle(
      px + Math.cos(game.player.facing) * 0.12,
      py + Math.sin(game.player.facing) * 0.12 - 0.2,
      0.22,
      inv ? '#FFFFFF' : '#1A1A1A',
      0.9
    );
    // facing
    const fx = px + Math.cos(game.player.facing) * 0.55;
    const fy = py + Math.sin(game.player.facing) * 0.55;
    this.drawCircle(fx, fy, 0.1, '#5EEAD4', 0.85);

    gl.endFrameEXP();
  }
}
