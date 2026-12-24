export type Vec3 = [number, number, number];

export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const normalize = (v: Vec3): Vec3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

export function viewProjection(
  out: Float32Array,
  eye: Vec3,
  right: Vec3,
  up: Vec3,
  back: Vec3,
  fov: number,
  aspect: number,
  near: number,
  far: number
) {
  const f = 1 / Math.tan(fov / 2);
  const a = (far + near) / (near - far);
  const b = (2 * far * near) / (near - far);
  const tx = -dot(right, eye);
  const ty = -dot(up, eye);
  const tz = -dot(back, eye);
  for (let i = 0; i < 3; i++) {
    out[i * 4] = (f / aspect) * right[i];
    out[i * 4 + 1] = f * up[i];
    out[i * 4 + 2] = a * back[i];
    out[i * 4 + 3] = -back[i];
  }
  out[12] = (f / aspect) * tx;
  out[13] = f * ty;
  out[14] = a * tz + b;
  out[15] = -tz;
}

export function rgb(hex: string): Vec3 {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
