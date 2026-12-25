import { createSketch, type UnoBoard } from '@htw/simulation-engine/core/arduino';

export const defaults = { thirsty: 30, soggy: 85, dry: 520, wet: 260, sun: 'window', water: '' };
export type Parameters = typeof defaults;
const loss = new Map([['shade', 1], ['window', 5], ['sun', 10]]);

function sample(board: UnoBoard, p: Parameters, soil: number) {
  const code = Math.round(520 - soil * 2.6);
  board.setVoltage('A0', (code + 0.5) * 5 / 1024);
  const raw = board.analogRead('A0');
  const moisture = p.dry === p.wet ? null :
    Math.max(0, Math.min(100, Math.trunc((p.dry - raw) * 100 / (p.dry - p.wet))));
  if (moisture !== null) board.Serial.println(moisture);
  const line = moisture === null ? 17 : moisture < p.thirsty ? 33 : moisture > p.soggy ? 35 : 37;
  return { soil, raw, moisture, line };
}

export function createModel() {
  return createSketch({
    validate(p) {
      const range = (n: number, min: number, max: number, step: number) =>
        Number.isInteger(n) && n >= min && n <= max && n % step === 0;
      const checks = { thirsty: range(p.thirsty, 10, 50, 5), soggy: range(p.soggy, 60, 95, 5),
        dry: range(p.dry, 400, 700, 10), wet: range(p.wet, 150, 400, 10),
        sun: loss.has(p.sun), water: typeof p.water === 'string' && /^(?:\d+,)*$/.test(p.water) };
      const issues = Object.entries(checks).filter(([, ok]) => !ok)
        .map(([key]) => ({ path: [key], message: 'Invalid ' + key }));
      return issues.length ? { ok: false, issues } : { ok: true };
    },
    setup(board, p) { return sample(board, p, 50); },
    loop(board, p, m) {
      if (board.millis() % 500) return m;
      const doses = p.water.split(',').filter(t => Number(t) === board.millis()).length;
      return sample(board, p, Math.min(100, Math.max(0, m.soil - (loss.get(p.sun) ?? 0) + doses * 25)));
    },
    line: (board, m) => m.moisture !== null && board.millis() % 500 ? 40 : m.line,
    read: (_, p, m) => ({ ...p, ...m }),
  }, defaults);
}

export function sketchCode(p: Parameters) {
  return `#include <Wire.h>
#include <Adafruit_SSD1306.h>

const int SENSOR = A0;
const int DRY = ${p.dry};  // the reading in dry air
const int WET = ${p.wet};  // the reading in water
Adafruit_SSD1306 screen(128, 64, &Wire);

void setup() {
  Serial.begin(9600);
  screen.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  screen.setTextColor(SSD1306_WHITE);
}

void loop() {
  int raw = analogRead(SENSOR);
  if (DRY == WET) return;
  int moisture = map(raw, DRY, WET, 0, 100);
  moisture = constrain(moisture, 0, 100);
  Serial.println(moisture);

  screen.clearDisplay();
  screen.setTextSize(3);
  screen.setCursor(0, 0);
  screen.print(moisture);
  screen.print("%");
  screen.drawRect(0, 28, 128, 8, SSD1306_WHITE);
  screen.fillRect(0, 28, moisture * 128 / 100, 8, SSD1306_WHITE);

  screen.setTextSize(2);
  screen.setCursor(0, 46);
  if (moisture < ${p.thirsty}) {
    screen.print("Water me!");
  } else if (moisture > ${p.soggy}) {
    screen.print("Too wet!");
  } else {
    screen.print("Happy :)");
  }
  screen.display();
  delay(500);
}`;
}
