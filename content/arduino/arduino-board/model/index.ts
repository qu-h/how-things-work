import { createSketch } from '@htw/simulation-engine/core/arduino';

export const boardCode = `void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(1000);
}`;

export function createBoardModel() {
  return createSketch({
    validate: () => ({ ok: true }),
    setup(board) {
      board.pinMode(13, 'OUTPUT');
      return 2;
    },
    loop(board) {
      if ((board.millis() - 50) % 1000 === 0) {
        board.digitalWrite(13, true);
        return 6;
      }
      return 7;
    },
    line: (_, line) => line,
    read: board => ({ transfer: board.millis() === 0 }),
  }, {});
}
