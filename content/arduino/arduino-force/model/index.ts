import { createSketch, type UnoBoard } from '@htw/simulation-engine/core/arduino';

export const defaults = { ohms: '10000', weight: '0', bell: 880, hold: 1500, press: '' };
type Parameters = typeof defaults;
// Illustrative FSR curve fitted to the four reference readings at 10 kΩ.
const resistance = new Map([['0', Infinity], ['50', 12250], ['100', 6000], ['200', 3470], ['500', 1770]]);
const initial = { best: 0, bestAt: 0, until: 0, rung: false, raw: 0, rings: 0, next: 0 };

function sample(board: UnoBoard, p: Parameters, m: typeof initial, time: number) {
  const active = p.press.split(',').some(t => t !== '' && time >= Number(t) && time < Number(t) + 200);
  const sensor = active ? 500 : resistance.get(p.weight) ?? Infinity;
  const pull = Number(p.ohms);
  board.setVoltage('A0', 5 * pull / (pull + sensor));
  const raw = board.analogRead('A0');
  const replace = raw >= m.best || time - m.bestAt > p.hold;
  const best = replace ? raw : m.best;
  const ring = best > p.bell && !m.rung;
  if (raw > 10) board.Serial.println(raw + '  ' + Math.trunc(pull * (1023 - raw) / raw) + ' ohms');
  return { raw, best, bestAt: replace ? time : m.bestAt, until: ring ? time + 400 : m.until,
    rung: ring || (m.rung && best >= p.bell - 100), rings: m.rings + Number(ring), next: time + 20 };
}

export function createModel() {
  return createSketch({
    validate(p) {
      const checks = { ohms: ['1000', '10000', '100000'].includes(p.ohms), weight: resistance.has(p.weight),
        bell: Number.isInteger(p.bell) && p.bell >= 500 && p.bell <= 1000 && p.bell % 10 === 0,
        hold: Number.isInteger(p.hold) && p.hold >= 0 && p.hold <= 3000 && p.hold % 250 === 0,
        press: typeof p.press === 'string' && /^(?:\d+,)*$/.test(p.press) };
      const issues = Object.entries(checks).filter(([, ok]) => !ok)
        .map(([key]) => ({ path: [key], message: 'Invalid ' + key }));
      return issues.length ? { ok: false, issues } : { ok: true };
    },
    setup(board, p) { return sample(board, p, initial, 0); },
    loop(board, p, memory) {
      let m = memory;
      while (m.next <= board.millis()) m = sample(board, p, m, m.next);
      return m;
    },
    line: (board, m) => m.until > board.millis() + 350 ? 28 : board.millis() % 20 ? 42 : 25,
    read: (board, p, m) => ({ ...p, ...m, angle: Math.trunc(m.best * 180 / 1023),
      ringing: board.millis() < m.until }),
  }, defaults);
}

export function sketchCode(p: Parameters) {
  return `#include <Servo.h>

const int FSR = A0;
const int BELL = 8;
const long PULLDOWN = ${p.ohms};  // ohms, from A0 to GND
Servo needle;

int best = 0;              // the hardest press lately
unsigned long bestAt = 0;  // when it happened
bool rung = false;

void setup() {
  needle.attach(9);
  Serial.begin(9600);
}

void loop() {
  int force = analogRead(FSR);  // higher the harder you press

  // a harder press takes over; after a while the needle lets go
  if (force >= best || millis() - bestAt > ${p.hold}) {
    best = force;
    bestAt = millis();
  }
  needle.write(map(best, 0, 1023, 0, 180));

  if (best > ${p.bell} && !rung) {
    tone(BELL, 1568, 400);  // ding!
    rung = true;
  } else if (best < ${p.bell} - 100) {
    rung = false;
  }

  if (force > 10) {
    // the sensor's resistance, worked out from the divider
    long ohms = PULLDOWN * (1023L - force) / force;
    Serial.print(force);
    Serial.print("  ");
    Serial.print(ohms);
    Serial.println(" ohms");
  }
  delay(20);
}`;
}
