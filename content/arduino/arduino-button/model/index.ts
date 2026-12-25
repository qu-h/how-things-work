import { createSketch } from '@htw/simulation-engine/core/arduino';
import { colors } from '../../arduino-blink/model';

export interface ButtonParameters {
  mode: 'hold' | 'toggle';
  color: keyof typeof colors;
  // Alternating press/release ticks, kept flat for snapshot replay.
  edges: string;
}
export const defaults: ButtonParameters = { mode: 'hold', color: 'red', edges: '' };

export function buttonCode(mode: ButtonParameters['mode']) {
  return `const int BUTTON = 2, LED = 13;
bool previous = LOW, lit = LOW;
void setup() {
  pinMode(BUTTON, INPUT);
  pinMode(LED, OUTPUT);
}
void loop() {
  bool down = digitalRead(BUTTON);
  ${mode === 'hold' ? 'lit = down;' : 'if (down && !previous) lit = !lit;'}
  previous = down;
  digitalWrite(LED, lit);
  delay(50);
}`;
}

export function createButtonModel() {
  return createSketch({
    validate(p) {
      const ticks = typeof p.edges === 'string' ? p.edges.split(',').map(Number) : [];
      const valid = { mode: p.mode === 'hold' || p.mode === 'toggle',
        color: Object.hasOwn(colors, p.color),
        edges: p.edges === '' || (ticks.length > 0 && ticks.every((t, i) =>
          Number.isSafeInteger(t) && t > (ticks[i - 1] ?? 0))) };
      const issues = Object.entries(valid).filter(([, ok]) => !ok)
        .map(([key]) => ({ path: [key], message: 'Invalid ' + key }));
      return issues.length ? { ok: false, issues } : { ok: true };
    },
    setup(board, p) {
      board.pinMode(2, 'INPUT');
      board.pinMode(13, 'OUTPUT');
      return { ticks: p.edges ? p.edges.split(',').map(Number) : [], cursor: 0, line: 5 };
    },
    loop(board, p, memory) {
      const previous = board.digitalRead(2);
      const edge = memory.ticks[memory.cursor] === board.millis() / 50;
      if (edge) board.setInput(2, !previous);
      const down = board.digitalRead(2);
      const lit = board.digitalRead(13);
      board.digitalWrite(13, p.mode === 'hold' ? down : down && !previous ? !lit : lit);
      return { ...memory, cursor: memory.cursor + Number(edge), line: edge ? 9 : 11 };
    },
    line: (_, memory) => memory.line,
    read(board, p, memory) {
      return { ...p, down: board.digitalRead(2), fill: colors[p.color][0],
        past: memory.ticks.slice(0, memory.cursor).join(',') };
    },
  }, defaults);
}
