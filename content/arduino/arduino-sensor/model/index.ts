import { createSketch, type UnoBoard } from '@htw/simulation-engine/core/arduino';

export interface Parameters { obstacle: 'car' | 'box' | 'ball' | 'wall'; gap: number; sweep: boolean; interval: number }
export const defaults: Parameters = { obstacle: 'car', gap: 30, sweep: true, interval: 100 };

export function code(p: Parameters) {
  return `const int TRIG = 9, ECHO = 10;
void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}
void loop() {
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long cm = pulseIn(ECHO, HIGH) / 58;
  Serial.println(cm);
  delay(${p.interval});
}`;
}

function distance(p: Parameters, ms: number) {
  const phase = (p.gap - 5 + (p.sweep ? ms / 100 : 0)) % 90;
  return 50 - Math.abs(45 - phase);
}

function ping(board: UnoBoard, p: Parameters) {
  board.digitalWrite(9, true);
  board.digitalWrite(9, false);
  // One complete pulse fits inside a tick. A curved target can miss at long range.
  const gap = distance(p, board.millis());
  const echoUs = p.obstacle === 'ball' && gap > 40 ? 0 : Math.round(gap * 58);
  board.setInput(10, echoUs > 0);
  const cm = board.digitalRead(10) ? Math.floor(echoUs / 58) : 0;
  board.setInput(10, false);
  board.Serial.println(cm);
  return { echoUs, cm, interval: p.interval };
}

export function createModel() {
  return createSketch({
    validate(p) {
      const integer = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;
      const checks = {
        gap: integer(p.gap, 5, 50), sweep: typeof p.sweep === 'boolean',
        obstacle: ['car', 'box', 'ball', 'wall'].includes(p.obstacle),
        interval: integer(p.interval, 50, 1000) && p.interval % 50 === 0,
      };
      const issues = Object.entries(checks).filter(([, ok]) => !ok)
        .map(([key]) => ({ path: [key], message: 'Invalid ' + key }));
      return issues.length ? { ok: false, issues } : { ok: true };
    },
    setup(board, p) {
      board.pinMode(9, 'OUTPUT');
      board.pinMode(10, 'INPUT');
      return ping(board, p);
    },
    loop: (board, p, last) => board.millis() % last.interval === 0 ? ping(board, p) : last,
    line: (board, memory) => board.millis() % memory.interval === 0 ? 12 : 13,
    read: (board, p, last) => ({ ...p, ...last, distance: distance(p, board.millis()) }),
  }, defaults);
}
