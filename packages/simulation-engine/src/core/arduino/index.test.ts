import { expect, it } from 'vitest';
import { UnoBoard } from './index';

it('models pull-ups and all fourteen digital channels', () => {
  const b = new UnoBoard();
  for (let i = 0; i < 14; i++) {
    b.pinMode(i, 'INPUT_PULLUP');
    expect(b.digitalRead(i)).toBe(true);
    b.setInput(i, false);
    expect(b.digitalRead(i)).toBe(false);
    expect(() => b.digitalWrite(i, true)).toThrow();
  }
  expect(() => b.digitalRead(14)).toThrow();
  expect(() => b.digitalRead(-1)).toThrow();
});

it('maps PWM to normalized brightness', () => {
  const b = new UnoBoard();
  for (const pin of [3, 5, 6, 9, 10, 11]) {
    for (const duty of [0, 128, 255]) {
      b.analogWrite(pin, duty);
      expect(b.brightness(pin)).toBeCloseTo(duty / 255);
    }
  }
  expect(() => b.analogWrite(13, 128)).toThrow();
  expect(() => b.analogWrite(6, 256)).toThrow();
});

it('quantizes independent analog inputs and saturates at the rails', () => {
  const b = new UnoBoard();
  b.setVoltage('A5', 2.5);
  for (const [v, code] of [[-1, 0], [0, 0], [1.25, 256], [5, 1023], [6, 1023]] as const) {
    b.setVoltage('A0', v);
    expect(b.analogRead('A0')).toBe(code);
    expect(b.analogRead('A5')).toBe(512);
  }
});

it('retains the last 100 complete lines independently of old frames', () => {
  const b = new UnoBoard();
  b.Serial.println('ready');
  const first = b.serialLines;
  for (let i = 0; i < 100; i++) { b.tick(); b.Serial.println(b.millis()); }
  expect(first).toEqual(['ready']);
  expect(b.serialLines).toHaveLength(100);
  expect(b.serialLines[0]).toBe('50');
  expect(b.serialLines.at(-1)).toBe('5000');
});
