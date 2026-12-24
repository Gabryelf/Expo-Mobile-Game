/**
 * Simple top-down renderer for Magic Survival core.
 * Uses solid-color circles/rects via WebGL instancing-lite (immediate mode).
 * Visual polish comes later.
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
out vec2 vUV;
void main() {
  vec2 world = aPos;
  vec2 screen = (world - uCam) * uZoom;
  vec2 ndc = vec2(screen.x / uRes.x * 2.0, screen.y / uRes.y * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);
  vUV = aPos;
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
  const n = parseInt(hex.slice(1), 16);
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
  private w = 1;
  private h = 1;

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

  private circle(cx: number, cy: number, r: number, segments = 20) {
    const verts: number[] = [];
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      verts.push(cx, cy, cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, cx + Math.cos(a1) * r, cy + Math.sin(a1) * r);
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

  render(game: Game, _dt: number, _dim = 0) {
    const gl = this.gl;
    const w = gl.drawingBufferWidth;
    const h = gl.drawingBufferHeight;
    this.w = w;
    this.h = h;

    gl.viewport(0, 0, w, h);
    gl.clearColor(0.08, 0.1, 0.12, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.prog);

    const zoom = Math.min(w, h) / 28; // world units visible
    gl.uniform2f(this.uRes, w, h);
    gl.uniform2f(this.uCam, game.player.x, game.player.y);
    gl.uniform1f(this.uZoom, zoom);

    // ground grid (subtle)
    const gx = Math.floor(game.player.x / 4) * 4;
    const gy = Math.floor(game.player.y / 4) * 4;
    for (let ix = -6; ix <= 6; ix++) {
      for (let iy = -6; iy <= 6; iy++) {
        const x = gx + ix * 4;
        const y = gy + iy * 4;
        this.drawCircle(x, y, 0.08, '#1A2228', 0.5);
      }
    }

    // auras
    for (const a of game.auras) {
      const col = MAGICS[a.magic]?.color ?? '#88CCFF';
      this.drawCircle(a.x, a.y, a.radius, col, 0.18);
    }

    // orbs
    for (const o of game.orbs) {
      const c = o.size === 'large' ? '#C77DFF' : o.size === 'medium' ? '#FFAA44' : '#55AAFF';
      this.drawCircle(o.x, o.y, ORB_RADIUS[o.size], c, 0.95);
    }

    // hearts
    for (const h of game.hearts) {
      this.drawCircle(h.x, h.y, 0.28, '#FF4466', 0.9);
    }

    // enemies
    for (const e of game.enemies) {
      const def = ENEMIES[e.kind];
      const col = e.flash > 0 ? '#FFFFFF' : def.color;
      this.drawCircle(e.x, e.y, e.radius, col, 1);
      // tiny hp bar for elites/bosses
      if (e.kind === 'elite' || e.kind === 'boss') {
        const pct = e.hp / e.maxHp;
        this.drawCircle(e.x - e.radius * 0.5 + e.radius * pct, e.y + e.radius + 0.25, 0.12, '#44FF66', 0.9);
      }
    }

    // projectiles
    for (const pr of game.projectiles) {
      const col = MAGICS[pr.magic]?.color ?? '#FFFFFF';
      this.drawCircle(pr.x, pr.y, pr.radius, col, 0.95);
    }

    // orbits
    for (const o of game.orbits) {
      const ox = game.player.x + Math.cos(o.angle) * o.dist;
      const oy = game.player.y + Math.sin(o.angle) * o.dist;
      this.drawCircle(ox, oy, o.radius, MAGICS.satellite.color, 0.9);
    }

    // summons
    for (const s of game.summons) {
      this.drawCircle(s.x, s.y, s.radius, MAGICS.spirit.color, 0.85);
    }

    // particles
    for (const p of game.particles) {
      this.drawCircle(p.x, p.y, p.size, p.color, Math.min(1, p.life * 3));
    }

    // player
    const inv = game.player.iframe > 0 && Math.floor(game.player.iframe * 12) % 2 === 0;
    this.drawCircle(game.player.x, game.player.y, PLAYER_RADIUS, inv ? '#FFFFFF' : '#E8E0D0', 1);
    // facing indicator
    const fx = game.player.x + Math.cos(game.player.facing) * 0.55;
    const fy = game.player.y + Math.sin(game.player.facing) * 0.55;
    this.drawCircle(fx, fy, 0.12, '#222', 0.8);

    gl.endFrameEXP();
  }
}
