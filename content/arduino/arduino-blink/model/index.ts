import { createSketch } from '@htw/simulation-engine/core/arduino';

export const colors = {
  red: ['#ff5148', 2], yellow: ['#ffd447', 2.1], green: ['#49ed98', 2.2],
  blue: ['#509aff', 3.2], white: ['#ffffff', 3.2],
} as const;
export interface BlinkParameters {
  color: keyof typeof colors;
  on: number;
  off: number;
  ohms: string;
}
export const blinkDefaults: BlinkParameters = { color: 'red', on: 500, off: 500, ohms: '220' };
export function blinkCode(p: BlinkParameters) {
  return `const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(${p.on});
  digitalWrite(LED_PIN, LOW);
  delay(${p.off});
}`;
}

export function createBlinkModel() {
  return createSketch({
    validate(p) {
      const validDelay = (ms: number) => ms >= 50 && ms <= 2000 && ms % 50 === 0;
      const checks = { on: validDelay(p.on), off: validDelay(p.off),
        color: Object.hasOwn(colors, p.color), ohms: ['220', '1000', '10000'].includes(p.ohms) };
      const issues = Object.entries(checks).filter(([, ok]) => !ok)
        .map(([key]) => ({ path: [key], message: 'Invalid ' + key }));
      return issues.length ? { ok: false, issues } : { ok: true };
    },
    setup(board) {
      board.pinMode(13, 'OUTPUT');
      board.digitalWrite(13, true);
      return 8;
    },
    loop(board, p) {
      const phase = board.millis() % (p.on + p.off);
      board.digitalWrite(13, phase < p.on);
      return phase === 0 ? 8 : phase < p.on ? 9 : phase === p.on ? 10 : 11;
    },
    line: (_, line) => line,
    read(board, p) {
      const [fill, drop] = colors[p.color];
      const mA = board.digitalRead(13) ? (5 - drop) * 1000 / Number(p.ohms) : 0;
      return { ...p, fill, mA, brightness: mA / (3000 / 220), period: p.on + p.off };
    },
  }, blinkDefaults);
}
