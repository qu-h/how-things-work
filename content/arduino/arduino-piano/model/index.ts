import { createSketch, type UnoBoard } from '@htw/simulation-engine/core/arduino';
import { low, patterns } from '../../arduino-sound/model';

const high = [523,587,659,698,784,880,988,1047];
const scale = [...patterns.scale!,6,5,4,3,2,1];
function keys(p: typeof defaults) {
  return { notes: p.octave === 'low' ? low : high,
    labels: (p.names === 'letters' ? 'C D E F G A B C' : 'Do Re Mi Fa Sol La Si Do').split(' ') };
}

export function code(p: typeof defaults) {
  const { notes, labels } = keys(p);
  return `const int BUZZER = 10;
const int NOTES[] = {${notes.join(', ')}};
const char* NAMES[] = {${labels.map(x => JSON.stringify(x)).join(', ')}};
int playing = -1;
void setup() {
  Serial.begin(9600);
  for (int i=2; i<=9; i++) pinMode(i, INPUT_PULLUP);
}
void loop() {
  int pressed = -1;
  for (int i=0; i<8; i++)
    if (digitalRead(i+2) == LOW) pressed = i;
  if (pressed != playing) {
    playing = pressed;
    if (playing >= 0) {
      tone(BUZZER, NOTES[playing]);
      Serial.println(NAMES[playing]);
    } else {
      noTone(BUZZER);
    }
  }
}`;
}

function scan(board: UnoBoard, p: typeof defaults, previous: number) {
  const ms = board.millis();
  const seq = p.tune === 'scale' ? scale : patterns[p.tune];
  const down = seq ? (ms % 400 < 300 ? seq[Math.floor(ms / 400) % seq.length]! : -1) : p.key;
  let playing = -1;
  for (let i = 0; i < 8; i++) {
    board.setInput(i + 2, down !== i);
    if (!board.digitalRead(i + 2)) playing = i;
  }
  const changed = previous !== playing;
  if (changed && playing >= 0) board.Serial.println(keys(p).labels[playing]!);
  return { playing, line: !changed ? 12 : playing < 0 ? 19 : 16 };
}

export const defaults = { tune: 'off', octave: 'low', names: 'solfege', key: -1 };

export function createModel() {
  return createSketch({
    validate(p) {
      const checks = { tune: p.tune === 'off' || Object.hasOwn(patterns, p.tune),
        octave: ['low','high'].includes(p.octave), names: ['solfege','letters'].includes(p.names),
        key: Number.isInteger(p.key) && p.key >= -1 && p.key <= 7 };
      const issues = Object.entries(checks).filter(([, valid]) => !valid)
        .map(([key]) => ({ path: [key], message: 'Invalid ' + key }));
      return issues.length ? { ok: false, issues } : { ok: true };
    },
    setup(board, p) {
      for (let pin = 2; pin <= 9; pin++) board.pinMode(pin, 'INPUT_PULLUP');
      board.pinMode(10, 'OUTPUT');
      return scan(board, p, -1);
    },
    loop: (board, p, previous) => scan(board, p, previous.playing),
    line: (_, frame) => frame.line,
    read(_, p, { playing }) {
      const { notes, labels } = keys(p);
      return { ...p, playing, labels, hz: notes[playing] ?? 0 };
    },
  }, defaults);
}
