import { createSketch, type UnoBoard } from '@htw/simulation-engine/core/arduino';

export interface ProjectParameters {
  obstacle: 'car' | 'box' | 'ball' | 'wall';
  gap: number;
  sweep: boolean;
  near: number;
  far: number;
}

export const defaults: ProjectParameters = { obstacle: 'car', gap: 30, sweep: true, near: 15, far: 30 };

export function constrain(p: ProjectParameters, previousNear: number) {
  if (p.near < p.far) return p;
  return p.near !== previousNear ? { ...p, far: p.near + 1 } : { ...p, near: p.far - 1 };
}

export function projectCode(p: ProjectParameters) {
  return `const int TRIG = 9, ECHO = 10;
const int RED = 4, YLW = 3, GRN = 2;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  for (int p = 2; p <= 4; p++)
    pinMode(p, OUTPUT);
}

void loop() {
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long cm = pulseIn(ECHO, HIGH) / 58;

  digitalWrite(GRN, cm > ${p.far});
  digitalWrite(YLW, cm > ${p.near} && cm <= ${p.far});
  digitalWrite(RED, cm <= ${p.near});
  delay(60);
}`;
}

// Echo and trigger fit inside one tick. Carry the sub-tick deadline forward
// so the 60 ms delay does not round up to 100 ms on every pass.
function measure(board: UnoBoard, p: ProjectParameters, startUs: number) {
  const phase = (p.gap - 5 + (p.sweep ? startUs / 100000 : 0)) % 90;
  const distance = 50 - Math.abs(45 - phase);
  board.digitalWrite(9, true);
  board.digitalWrite(9, false);
  const echoUs = Math.round(distance * 58);
  board.setInput(10, true);
  const cm = Math.floor(echoUs / 58);
  board.setInput(10, false);
  board.digitalWrite(2, cm > p.far);
  board.digitalWrite(3, cm > p.near && cm <= p.far);
  board.digitalWrite(4, cm <= p.near);
  return { cm, echoUs, nextUs: startUs + 10 + echoUs + 60000 };
}

export function createProjectModel() {
  return createSketch({
    validate(p) {
      const inRange = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;
      const checks = {
        obstacle: ['car', 'box', 'ball', 'wall'].includes(p.obstacle),
        gap: inRange(p.gap, 5, 50), sweep: typeof p.sweep === 'boolean',
        near: inRange(p.near, 3, 45) && p.near < p.far, far: inRange(p.far, 10, 50),
      };
      const issues = Object.entries(checks).filter(([, valid]) => !valid)
        .map(([key]) => ({ path: [key], message: 'Invalid ' + key }));
      return issues.length ? { ok: false, issues } : { ok: true };
    },
    setup(board, p) {
      for (const pin of [2, 3, 4, 9]) board.pinMode(pin, 'OUTPUT');
      board.pinMode(10, 'INPUT');
      return measure(board, p, 0);
    },
    loop(board, p, last) {
      return board.millis() * 1000 >= last.nextUs ? measure(board, p, last.nextUs) : last;
    },
    line: board => board.digitalRead(2) ? 17 : board.digitalRead(3) ? 18 : 19,
    read(board, p, last) {
      return { ...p, cm: last.cm, echoUs: last.echoUs,
        green: board.digitalRead(2), yellow: board.digitalRead(3), red: board.digitalRead(4) };
    },
  }, defaults);
}
