import { positive, type CircuitOptions, type CircuitResult, type Netlist } from './netlist';
import { eliminate } from './matrix';
import { junction } from './junction';

type Term = [node: string, coefficient: number];

export function solveCircuit(net: Netlist, options: CircuitOptions = {}): CircuitResult {
  const { ground, elements } = net;
  const nodes = net.nodes.filter(name => name !== ground);
  const index = new Map(nodes.map((name, i) => [name, i]));
  if (new Set(net.nodes).size !== net.nodes.length ||
      new Set(elements.map(e => e.id)).size !== elements.length) throw new Error('Duplicate node or element');
  const at = (name: string) => {
    if (name === ground) return -1;
    const i = index.get(name);
    if (i === undefined) throw new Error('Unknown node ' + name);
    return i;
  };
  const { dt, previous, maxIterations = 100 } = options;
  if (dt !== undefined) positive(dt);
  if (!Number.isSafeInteger(maxIterations) || maxIterations < 1) throw new RangeError('Invalid iteration limit');
  const n = nodes.length + elements.length;
  const x = new Float64Array(n);
  const v = (node: string) => x[at(node)] ?? 0;
  const result: CircuitResult = { converged: false, iterations: 0,
    voltages: Object.create(null), currents: Object.create(null),
    baseCurrents: Object.create(null), power: Object.create(null) };

  for (let iteration = 1; iteration <= maxIterations; iteration++) {
    result.iterations = iteration;
    const rows = Array.from({ length: n }, () => new Float64Array(n + 1));
    function add(row: number, col: number, value: number) {
      if (row < 0 || col < 0) return;
      const line = rows[row]!;
      line[col] = line[col]! + value;
    }
    let nonlinear = false;
    elements.forEach((e, j) => {
      const { a, b } = e;
      const k = nodes.length + j;
      const u = v(a) - v(b);
      // One branch unknown per component, positive from a to b.
      add(at(a), k, 1);
      add(at(b), k, -1);
      function equation(rhs: number, currentCoefficient: number, ...terms: Term[]) {
        add(k, n, rhs);
        add(k, k, currentCoefficient);
        for (const [name, coefficient] of terms) add(k, at(name), coefficient);
      }
      function conductance(g: number, offset = 0) {
        equation(offset, 1, [a, -g], [b, g]);
      }
      switch (e.kind) {
        case 'resistor': conductance(1 / positive(e.ohms)); break;
        case 'current': equation(e.amps, 1); break;
        case 'voltage': equation(e.volts, 0, [a, 1], [b, -1]); break;
        case 'wire': equation(0, 0, [a, 1], [b, -1]); break;
        case 'switch':
          if (e.closed) equation(0, 0, [a, 1], [b, -1]);
          else equation(0, 1);
          break;
        case 'capacitor': {
          const c = positive(e.farads);
          const g = dt ? c / dt : 0;
          const last = previous && Object.hasOwn(previous, e.id) ? previous[e.id]! : e.initial ?? 0;
          conductance(g, -g * last);
          break;
        }
        case 'diode': case 'led': case 'zener': {
          nonlinear = true;
          const { i, g } = junction(e, u);
          conductance(g, i - g * u);
          break;
        }
        case 'npn': case 'pnp': {
          nonlinear = true;
          const sign = e.kind === 'npn' ? 1 : -1;
          const drive = sign * (v(e.base) - v(b)) - 0.65;
          const beta = positive(e.beta ?? 100);
          result.baseCurrents[e.id] = sign * Math.max(0, drive) / 100;
          if (drive <= 0) { equation(0, 1); break; }
          // Piecewise BE input with 100 ohms slope resistance, stamped into both KCL rows.
          for (const [node, scale] of [[e.base, 0.01], [b, -0.01]] as const) {
            add(at(node), at(e.base), scale);
            add(at(node), at(b), -scale);
            add(at(node), n, scale * sign * 0.65);
          }
          // An active-region Newton step can overshoot the knee with positive current.
          // Try the saturation slope before cutting off an actually reverse-biased load.
          if (sign * u < 0.2 && sign * x[k]! <= 0) equation(0, 1);
          else if (sign * u - 0.2 < beta * drive / 100) conductance(1, -sign * 0.2);
          else equation(-sign * 0.65 * beta / 100, 1, [e.base, -beta / 100], [b, beta / 100]);
          break;
        }
        case 'opamp': {
          if (!(e.low < e.high)) throw new RangeError('Invalid rails');
          const gain = positive(e.gain ?? 100000);
          const difference = v(e.plus) - v(e.minus);
          const target = e.mode === 'comparator' ? (difference > 0 ? e.high : e.low) : gain * difference;
          // Start with feedback intact even when zero lies outside the supply rails.
          if (e.mode === 'comparator' || (iteration > 1 && (target < e.low || target > e.high))) {
            equation(Math.min(e.high, Math.max(e.low, target)), 0, [a, 1], [b, -1]);
          } else equation(0, 0, [a, 1], [b, -1], [e.plus, -gain], [e.minus, gain]);
          break;
        }
      }
    });
    const next = eliminate(rows);
    if (!next) return result;
    let delta = 0;
    let settled = true;
    for (let i = 0; i < n; i++) {
      const change = Math.abs(next[i]! - x[i]!);
      if (i < nodes.length) delta = Math.max(delta, change);
      if (change > 1e-10 * (1 + Math.abs(next[i]!))) settled = false;
    }
    const factor = nonlinear && delta > 1 ? 1 / delta : 1;
    for (let i = 0; i < n; i++) x[i] = factor === 1 ? next[i]! : x[i]! + factor * (next[i]! - x[i]!);
    if (!settled || (iteration === 1 && elements.some(e => e.kind === 'opamp'))) continue;
    result.converged = true;
    for (const node of [ground, ...nodes]) result.voltages[node] = v(node);
    elements.forEach((e, j) => {
      const current = x[nodes.length + j]!;
      result.currents[e.id] = current;
      result.power[e.id] = current * (v(e.a) - v(e.b)) +
        ('base' in e ? result.baseCurrents[e.id]! * (v(e.base) - v(e.b)) : 0);
    });
    return result;
  }
  return result;
}
