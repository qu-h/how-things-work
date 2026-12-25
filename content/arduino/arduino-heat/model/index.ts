import { createSketch, type UnoBoard, UNO_TICK_MS } from '@htw/simulation-engine/core/arduino';

export interface Parameters { dist: number; dryer: boolean; threshold: number; fan: 'switch' | 'ramp' }
export const defaults: Parameters = { dist: 14, dryer: true, threshold: 30, fan: 'switch' };

export function code(p: Parameters) {
  const speed = p.fan === 'switch' ? `tempC > ${p.threshold} ? 255 : 0`
    : `constrain(int((tempC - ${p.threshold}) * 32), 0, 255)`;
  return `const int SENSOR = A0, FAN = 6;
void setup() {
  Serial.begin(9600);
  pinMode(FAN, OUTPUT);
}
void loop() {
  int raw = analogRead(SENSOR);
  float volts = raw * 5.0 / 1023.0;
  float tempC = (volts - 0.5) * 100;
  Serial.println(tempC);
  analogWrite(FAN, ${speed});
  delay(200);
}`;
}

function sample(board: UnoBoard, p: Parameters, temperature: number) {
  const volts = 0.5 + temperature / 100;
  board.setVoltage('A0', volts);
  const raw = board.analogRead('A0');
  const measured = (raw * 5 / 1023 - 0.5) * 100;
  board.Serial.println(measured.toFixed(2));
  const excess = measured - p.threshold;
  const pwm = p.fan === 'switch' ? (excess > 0 ? 255 : 0)
    : Math.min(255, Math.max(0, Math.trunc(excess * 32)));
  board.analogWrite(6, pwm);
  return { temperature, volts, raw, measured, pwm };
}

export function createModel() {
  return createSketch({
    validate(p) {
      const integer = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;
      const checks = {
        dist: integer(p.dist, 5, 40), dryer: typeof p.dryer === 'boolean',
        threshold: integer(p.threshold, 24, 45), fan: ['switch', 'ramp'].includes(p.fan),
      };
      const issues = Object.entries(checks).filter(([, ok]) => !ok)
        .map(([key]) => ({ path: [key], message: 'Invalid ' + key }));
      return issues.length ? { ok: false, issues } : { ok: true };
    },
    setup(board, p) {
      board.pinMode(6, 'OUTPUT');
      return sample(board, p, 25);
    },
    loop(board, p, last) {
      // Lumped thermal balance around 25 °C. Fan increases heat loss.
      const heating = p.dryer ? 50 / p.dist : 0;
      const cooling = (last.temperature - 25) * (0.15 + board.brightness(6));
      const temperature = last.temperature + (heating - cooling) * UNO_TICK_MS / 1000;
      return board.millis() % 200 === 0 ? sample(board, p, temperature) : { ...last, temperature };
    },
    line: board => board.millis() % 200 === 0 ? 11 : 12,
    read: (_, p, last) => ({ ...p, ...last }),
  }, defaults);
}
