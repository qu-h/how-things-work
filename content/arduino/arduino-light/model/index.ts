import { createSketch, type UnoBoard } from '@htw/simulation-engine/core/arduino';

export interface Parameters { dist: number; lamp: boolean; threshold: number }
export const defaults: Parameters = { dist: 18, lamp: true, threshold: 400 };

export function code(p: Parameters) {
  return `const int SENSOR = A0, LED = 9;
void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
}
void loop() {
  int light = analogRead(SENSOR);
  Serial.println(light);
  digitalWrite(LED, light < ${p.threshold} ? HIGH : LOW);
  delay(100);
}`;
}

function sample(board: UnoBoard, p: Parameters) {
  // Illustrative resistance curve in kΩ, not a lux calibration.
  const resistance = p.lamp ? (p.dist / 5) ** 2 : 1000;
  const volts = 50 / (10 + resistance);
  board.setVoltage('A0', volts);
  const raw = board.analogRead('A0');
  board.Serial.println(raw);
  board.digitalWrite(9, raw < p.threshold);
  return { resistance, volts, raw };
}

export function createModel() {
  return createSketch({
    validate(p) {
      const integer = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;
      const checks = {
        dist: integer(p.dist, 5, 50), lamp: typeof p.lamp === 'boolean',
        threshold: integer(p.threshold, 50, 1000) && p.threshold % 10 === 0,
      };
      const issues = Object.entries(checks).filter(([, ok]) => !ok)
        .map(([key]) => ({ path: [key], message: 'Invalid ' + key }));
      return issues.length ? { ok: false, issues } : { ok: true };
    },
    setup(board, p) {
      board.pinMode(9, 'OUTPUT');
      return sample(board, p);
    },
    loop: (board, p, last) => board.millis() % 100 === 0 ? sample(board, p) : last,
    line: board => board.millis() % 100 === 0 ? 9 : 10,
    read: (board, p, last) => ({ ...p, ...last, lit: board.digitalRead(9) }),
  }, defaults);
}
