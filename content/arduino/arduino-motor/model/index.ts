import { createSketch, type UnoBoard } from '@htw/simulation-engine/core/arduino';

export function code(p: typeof defaults) {
  return `const int MOTOR = 6;

void setup() {
  pinMode(MOTOR, OUTPUT);
}

void loop() {
  for (int s = 0; s <= ${p.top}; s += ${p.step}) {
    analogWrite(MOTOR, s);
    delay(40);
  }
  delay(1500);
  analogWrite(MOTOR, 0);
  delay(1500);
}`;
}

// Sample the original 40 ms schedule directly, even across skipped writes.
function drive(board: UnoBoard, p: typeof defaults) {
  const last = Math.floor(p.top / p.step);
  const ramp = (last + 1) * 40;
  const period = ramp + 3000;
  const t = board.millis() % period;
  const phase = t < ramp ? 'ramp' : t < ramp + 1500 ? 'hold' : 'off';
  const pwm = phase === 'off' ? 0 : Math.min(last, Math.floor(t / 40)) * p.step;
  board.analogWrite(6, pwm);
  const line = phase === 'off' ? (t === ramp + 1500 ? 13 : 14)
    : phase === 'hold' ? 12 : t % 40 === 0 ? 9 : 10;
  return { pwm, period, phase, line };
}

export const defaults = { top: 255, step: 5 };

export function createModel() {
  return createSketch({
    validate(p) {
      const checks = { top: p.top >= 50 && p.top <= 255 && p.top % 5 === 0,
        step: Number.isInteger(p.step) && p.step >= 1 && p.step <= 25 };
      const issues = Object.entries(checks).filter(([, valid]) => !valid)
        .map(([key]) => ({ path: [key], message: 'Invalid ' + key }));
      return issues.length ? { ok: false, issues } : { ok: true };
    },
    setup(board, p) {
      board.pinMode(6, 'OUTPUT');
      return drive(board, p);
    },
    loop: drive,
    line: (_, frame) => frame.line,
    read: (board, p, frame) => ({ ...p, ...frame, duty: board.brightness(6) }),
  }, defaults);
}
