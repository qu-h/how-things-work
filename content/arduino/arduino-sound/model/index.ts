import { createSketch } from '@htw/simulation-engine/core/arduino';

// Silent key indices for the scale and opening phrases of the traditional
// Ah! vous dirai-je, maman and Beethoven's Ninth (1824).
export const patterns: Record<string, readonly number[]> = {
  scale: [0,1,2,3,4,5,6,7],
  twinkle: [0,0,4,4,5,5,4,3,3,2,2,1,1,0],
  ode: [2,2,3,4,4,3,2,1,0,0,1,2,2,1,1],
};
export const low = [262,294,330,349,392,440,494,523];

export function code(p: typeof defaults) {
  return `const int BUZZER = 8;
const int melody[] = {${patterns[p.melody]!.map(i => low[i]).join(', ')}};
const int N = sizeof(melody) / sizeof(int);

void setup() {}

void loop() {
  for (int i = 0; i < N; i++) {
    tone(BUZZER, melody[i], ${p.note});
    delay(${p.note} + 50);
  }
  delay(1000);
}`;
}

function sample(ms: number, p: typeof defaults) {
  const keys = patterns[p.melody]!;
  const interval = p.note + 50;
  const period = keys.length * interval + 1000;
  const phase = ms % period;
  const index = Math.floor(phase / interval);
  const waiting = index >= keys.length;
  const offset = phase % interval;
  const hz = waiting || offset >= p.note ? 0 : low[keys[index]!]!;
  return { hz, interval, period, position: waiting ? 0 : index + 1,
    line: waiting ? 12 : offset < 50 ? 9 : 10 };
}

export const defaults = { melody: 'twinkle', note: 220, volume: 40 };

export function createModel() {
  return createSketch({
    validate(p) {
      const checks = { melody: Object.hasOwn(patterns, p.melody),
        note: p.note >= 80 && p.note <= 500 && p.note % 10 === 0,
        volume: p.volume >= 0 && p.volume <= 100 && p.volume % 5 === 0 };
      const issues = Object.entries(checks).filter(([, valid]) => !valid)
        .map(([key]) => ({ path: [key], message: 'Invalid ' + key }));
      return issues.length ? { ok: false, issues } : { ok: true };
    },
    setup(board, p) {
      board.pinMode(8, 'OUTPUT');
      return sample(0, p);
    },
    loop: (board, p) => sample(board.millis(), p),
    line: (_, frame) => frame.line,
    read: (_, p, frame) => ({ ...p, ...frame }),
  }, defaults);
}
