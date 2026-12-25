import { createSketch } from '@htw/simulation-engine/core/arduino';

export const defaults = { from: 0, to: 180, wait: 12 };
export function code({ low, high, wait }: { low: number; high: number; wait: number }) {
  return `#include <Servo.h>
Servo arm;
void setup() {
  arm.attach(9);
}
void loop() {
  for (int a = ${low}; a <= ${high}; a++) {
    arm.write(a);
    delay(${wait});
  }
  for (int a = ${high}; a >= ${low}; a--) {
    arm.write(a);
    delay(${wait});
  }
}`;
}

function sample(ms: number, p: typeof defaults) {
  const low = Math.min(p.from, p.to);
  const high = Math.max(p.from, p.to);
  const count = high - low + 1;
  const phase = Math.floor(ms / p.wait) % (2 * count);
  const rising = phase < count;
  const angle = rising ? low + phase : high - (phase - count);
  return { low, high, angle, period: 2 * count * p.wait,
    pulse: 544 + Math.floor(angle * 1856 / 180),
    line: (rising ? 8 : 12) + Number(ms % p.wait !== 0) };
}

export function createServoModel() {
  return createSketch({
    validate(p) {
      const checks = {
        from: Number.isInteger(p.from) && p.from >= 0 && p.from <= 175 && p.from % 5 === 0,
        to: Number.isInteger(p.to) && p.to >= 5 && p.to <= 180 && p.to % 5 === 0,
        wait: Number.isInteger(p.wait) && p.wait >= 2 && p.wait <= 40,
      };
      const issues = Object.entries(checks).filter(([, ok]) => !ok)
        .map(([key]) => ({ path: [key], message: 'Invalid ' + key }));
      return issues.length ? { ok: false, issues } : { ok: true };
    },
    setup(board, p) {
      board.pinMode(9, 'OUTPUT');
      return sample(0, p);
    },
    loop: (board, p) => sample(board.millis(), p),
    line: (_, frame) => frame.line,
    read: (_, p, frame) => ({ ...p, ...frame }),
  }, defaults);
}
