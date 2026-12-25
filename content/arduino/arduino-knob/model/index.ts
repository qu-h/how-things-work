import { createSketch, type UnoBoard } from '@htw/simulation-engine/core/arduino';
import { colors } from '../../arduino-blink/model';

export interface KnobParameters { pot: number; color: keyof typeof colors }
export const defaults: KnobParameters = { pot: 620, color: 'red' };
export const knobCode = `const int POT = A0, LED = 9;
void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
}
void loop() {
  int value = analogRead(POT);
  analogWrite(LED, value / 4);
  Serial.println(value);
  delay(50);
}`;

function sample(board: UnoBoard, p: KnobParameters) {
  const volts = 5 * p.pot / 1023;
  board.setVoltage('A0', volts);
  const adc = board.analogRead('A0');
  const pwm = Math.floor(adc / 4);
  board.analogWrite(9, pwm);
  board.Serial.println(adc);
  return { volts, adc, pwm };
}

export function createKnobModel() {
  return createSketch({
    validate(p) {
      if (!Number.isInteger(p.pot) || p.pot < 0 || p.pot > 1023)
        return { ok: false, issues: [{ path: ['pot'], message: 'Expected 0–1023' }] };
      if (!Object.hasOwn(colors, p.color))
        return { ok: false, issues: [{ path: ['color'], message: 'Invalid colour' }] };
      return { ok: true };
    },
    setup: sample,
    loop: sample,
    line: board => board.millis() ? 9 : 8,
    read(board, p, memory) {
      return { ...memory, fill: colors[p.color][0], brightness: board.brightness(9) };
    },
  }, defaults);
}
