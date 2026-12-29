export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (x) => x * x * (3 - 2 * x);
export const out3 = (x) => 1 - (1 - x) ** 3;
export const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

/** Sample a list of [time, value|array] keyframes. */
export function keys(list, t, ease = (x) => x) {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) {
    const [t1, v1] = list[i];
    if (t > t1) continue;
    const [t0, v0] = list[i - 1];
    const k = ease((t - t0) / (t1 - t0));
    return Array.isArray(v0) ? v0.map((v, j) => lerp(v, v1[j], k)) : lerp(v0, v1, k);
  }
  return list[list.length - 1][1];
}

/** Sample a list of [time, number] keyframes with C1-continuous cubic Hermite interpolation (no overshoot). */
export function splineKeys(list, t) {
  const n = list.length;
  if (t <= list[0][0]) return list[0][1];
  if (t >= list[n - 1][0]) return list[n - 1][1];
  let i = 1;
  while (i < n && t > list[i][0]) i++;
  const [t0, v0] = list[i - 1];
  const [t1, v1] = list[i];
  const dt = t1 - t0;
  const x = (t - t0) / dt;
  const secant = (a, b) => (list[b][1] - list[a][1]) / (list[b][0] - list[a][0]);
  const m0 = i - 1 === 0 ? secant(0, 1) : 0.5 * (secant(i - 2, i - 1) + secant(i - 1, i));
  const m1 = i === n - 1 ? secant(n - 2, n - 1) : 0.5 * (secant(i - 1, i) + secant(i, i + 1));
  const d = v1 - v0;
  // Fritsch-Carlson clamp prevents overshoot around flat holds
  const clampM = (m) => (d === 0 ? 0 : Math.sign(m) === Math.sign(d) ? Math.sign(m) * Math.min(Math.abs(m), 3 * Math.abs(d / dt)) : 0);
  const c0 = clampM(m0) * dt;
  const c1 = clampM(m1) * dt;
  const x2 = x * x;
  const x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * v0 + (x3 - 2 * x2 + x) * c0 + (-2 * x3 + 3 * x2) * v1 + (x3 - x2) * c1;
}
