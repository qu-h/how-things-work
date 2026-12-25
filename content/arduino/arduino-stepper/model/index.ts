import { createSketch, UNO_TICK_MS } from '@htw/simulation-engine/core/arduino';

export const defaults = { speed: 24, accel: 1200, turns: 1, dir: 'cw', round: 0 };
export const prizes = ['50', '100', '200', 'AGAIN', '500', 'x2', '1000', 'JACKPOT'];
const sequence = [0, 3, 7, 2, 4, 1, 6, 5];
const pins = [8, 9, 10, 11];

export function code(p: typeof defaults) {
  return `#include <AccelStepper.h>
AccelStepper wheel(AccelStepper::FULL4WIRE, 8, 10, 9, 11);
const char* prizes[] = {"50","100","200","AGAIN","500","x2","1000","JACKPOT"};
int at = 0;
void setup() {
  pinMode(2, INPUT);
  Serial.begin(9600);
  wheel.setMaxSpeed(${p.speed} * 2048.0 / 60);
  wheel.setAcceleration(${p.accel});
  randomSeed(analogRead(A0));
}
void loop() {
  if (digitalRead(2) == HIGH) {
    int prize = random(8);
    int ahead = (${p.dir === 'cw' ? 'prize - at' : 'at - prize'} + 8) % 8;
    wheel.move(${p.dir === 'cw' ? '' : '-'}(${p.turns} * 8 + ahead) * 256L);
    wheel.runToPosition();
    at = prize;
    Serial.println(prizes[at]);
  }
}`;
}

// Integrate a symmetric ramp analytically, then sample whole steps at the Uno tick.
function sample(p: typeof defaults, ms: number) {
  const at = sequence[Math.max(0, p.round - 1) % 8]!;
  const target = sequence[p.round % 8]!;
  const sign = p.dir === 'cw' ? 1 : -1;
  const ahead = (sign * (target - at) + 8) % 8;
  const total = p.round ? (p.turns * 8 + ahead) * 256 : 0;
  const peak = Math.min(p.speed * 2048 / 60, Math.sqrt(total * p.accel));
  const ramp = peak / p.accel;
  const duration = peak ? total / peak + ramp : 0;
  const t = Math.min(duration, Math.max(0, ms - UNO_TICK_MS) / 1000);
  const left = duration - t;
  const done = p.round > 0 && left <= 0;
  const distance = t < ramp ? p.accel * t * t / 2
    : left < ramp ? total - p.accel * left * left / 2 : peak * (t - ramp / 2);
  const steps = done ? total : Math.floor(distance);
  const position = (at * 256 + sign * steps % 2048 + 2048) % 2048;
  const rate = Math.min(peak, t * p.accel, left * p.accel);
  return { target, total, steps, position, done, rate, duration };
}

export function createStepperModel() {
  return createSketch({
    validate(p) {
      const checks = {
        speed: Number.isInteger(p.speed) && p.speed >= 6 && p.speed <= 28,
        accel: Number.isInteger(p.accel) && p.accel >= 200 && p.accel <= 3000 && p.accel % 100 === 0,
        turns: Number.isInteger(p.turns) && p.turns >= 0 && p.turns <= 3,
        dir: p.dir === 'cw' || p.dir === 'ccw',
        round: Number.isSafeInteger(p.round) && p.round >= 0,
      };
      const issues = Object.entries(checks).filter(([, ok]) => !ok)
        .map(([key]) => ({ path: [key], message: 'Invalid ' + key }));
      return issues.length ? { ok: false, issues } : { ok: true };
    },
    setup(board, p) {
      board.pinMode(2, 'INPUT');
      board.setInput(2, p.round > 0);
      pins.forEach(pin => board.pinMode(pin, 'OUTPUT'));
      return { ...sample(p, 0), line: 13 };
    },
    loop(board, p, previous) {
      const pressed = board.digitalRead(2);
      board.setInput(2, false);
      if (!p.round || previous.done) return { ...previous, line: 13 };
      const frame = sample(p, board.millis());
      pins.forEach((pin, i) => board.digitalWrite(pin, (i - frame.position % 4 + 4) % 4 < 2));
      if (frame.done) board.Serial.println(prizes[frame.target]!);
      return { ...frame, line: pressed ? 16 : frame.done ? 19 : 17 };
    },
    line: (_, frame) => frame.line,
    read: (board, p, frame) => ({ ...p, ...frame, coils: pins.map(pin => board.digitalRead(pin)) }),
  }, defaults);
}
