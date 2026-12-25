import { createSketch, type UnoBoard } from '@htw/simulation-engine/core/arduino';

export interface Channels { r: number; g: number; b: number }
export const defaults: Channels = { r: 170, g: 0, b: 255 };
export function rgbCode({ r, g, b }: Channels) {
  return `const int RED = 9, GREEN = 10, BLUE = 11;
void setup() {
  pinMode(RED, OUTPUT);
  pinMode(GREEN, OUTPUT);
  pinMode(BLUE, OUTPUT);
}
void loop() {
  analogWrite(RED, ${r});
  analogWrite(GREEN, ${g});
  analogWrite(BLUE, ${b});
  delay(100);
}`;
}

function mix(board: UnoBoard, p: Channels) {
  board.analogWrite(9, p.r);
  board.analogWrite(10, p.g);
  board.analogWrite(11, p.b);
  return 10;
}

export function createRgbModel() {
  return createSketch({
    validate(p) {
      const issues = (['r', 'g', 'b'] as const)
        .filter(k => !Number.isInteger(p[k]) || p[k] < 0 || p[k] > 255)
        .map(k => ({ path: [k], message: 'Expected 0–255' }));
      return issues.length ? { ok: false, issues } : { ok: true };
    },
    setup: mix,
    loop: (board, p) => board.millis() % 100 === 0 ? mix(board, p) : 11,
    line: (_, line) => line,
    read(board, p) {
      const duties = [9, 10, 11].map(pin => board.brightness(pin));
      const hex = '#' + duties.map(d => Math.round(d * 255).toString(16).padStart(2, '0')).join('');
      return { ...p, hex, duties };
    },
  }, defaults);
}
