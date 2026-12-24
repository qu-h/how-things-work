import { LED_VF, positive, type CircuitElement } from './netlist';

// Solve U = Vj + Rs * Is * expm1(Vj / nVt). Bracket Newton steps to avoid overflow.
function shockley(u: number, vf: number, r: number, thermal: number) {
  const saturation = 0.01 / Math.expm1(positive(vf) / thermal);
  let lo = Math.min(u, 0);
  let hi = Math.max(u, 0);
  let v = u <= 0 ? u : Math.min(u, thermal * Math.log1p(u / (r * saturation)));
  for (let k = 0; k < 60; k++) {
    const i = saturation * Math.expm1(v / thermal);
    const g = (i + saturation) / thermal;
    const error = v + r * i - u;
    if (Math.abs(error) < 1e-12 * (1 + Math.abs(u))) return { i, g: g / (1 + r * g) };
    if (error > 0) hi = v;
    else lo = v;
    const next = v - error / (1 + r * g);
    v = next > lo && next < hi ? next : (lo + hi) / 2;
  }
  return { i: NaN, g: NaN };
}

export function junction(e: Extract<CircuitElement, { kind: 'diode' | 'led' | 'zener' }>, u: number) {
  const r = positive(e.series ?? (e.kind === 'led' ? 5 : 1));
  const forward = shockley(u, e.forward ?? (e.kind === 'led' ? LED_VF[e.color] : 0.7), r, 0.05);
  if (e.kind !== 'zener') return forward;
  // Shift the reverse knee instead of exponentiating the full breakdown voltage.
  const reverse = shockley(-u - positive(e.breakdown) + 0.7, 0.7, r, 0.03);
  return { i: forward.i - reverse.i, g: forward.g + reverse.g };
}
