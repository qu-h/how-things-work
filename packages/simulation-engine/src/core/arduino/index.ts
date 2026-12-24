import type { ParameterResult, StepBasedModel } from '../model';

export const UNO_TICK_MS = 50;
export const PWM_PINS: readonly number[] = [3, 5, 6, 9, 10, 11];
export type AnalogPin = 'A0' | 'A1' | 'A2' | 'A3' | 'A4' | 'A5';
type Mode = 'INPUT' | 'INPUT_PULLUP' | 'OUTPUT';

function channel(pin: number) {
  if (!Number.isInteger(pin) || pin < 0 || pin > 13) throw new RangeError('Expected D0–D13');
  return pin;
}

export class UnoBoard {
  private time = 0;
  private modes = Array<Mode>(14).fill('INPUT');
  private levels = Array<number>(14).fill(0);
  private inputs = new Map<AnalogPin, number>();
  private lines: string[] = [];
  millis() { return this.time; }
  tick() { this.time += UNO_TICK_MS; }
  pinMode(pin: number, mode: Mode) {
    this.modes[channel(pin)] = mode;
    this.levels[pin] = mode === 'INPUT_PULLUP' ? 1 : 0;
  }
  digitalWrite(pin: number, high: boolean) {
    if (this.modes[channel(pin)] !== 'OUTPUT') throw new Error('Expected OUTPUT');
    this.levels[pin] = Number(high);
  }
  setInput(pin: number, high: boolean) {
    if (this.modes[channel(pin)] === 'OUTPUT') throw new Error('Expected input');
    this.levels[pin] = Number(high);
  }
  digitalRead(pin: number) { return this.brightness(pin) >= 0.5; }
  analogWrite(pin: number, duty: number) {
    if (!PWM_PINS.includes(pin) || !Number.isInteger(duty) || duty < 0 || duty > 255)
      throw new RangeError('Expected PWM pin and duty 0–255');
    this.pinMode(pin, 'OUTPUT');
    this.levels[pin] = duty / 255;
  }
  brightness(pin: number) { return this.levels[channel(pin)] ?? 0; }
  setVoltage(pin: AnalogPin, volts: number) {
    if (!Number.isFinite(volts)) throw new RangeError('Invalid voltage');
    this.inputs.set(pin, Math.min(5, Math.max(0, volts)));
  }
  analogRead(pin: AnalogPin) {
    return Math.min(1023, Math.floor((this.inputs.get(pin) ?? 0) * 1024 / 5));
  }
  readonly Serial = {
    println: (value: string | number) => {
      this.lines.push(String(value));
      if (this.lines.length > 100) this.lines.shift();
    },
  };
  get serialLines(): readonly string[] { return this.lines.slice(); }
}

export interface SketchFrame {
  readonly ms: number;
  readonly line: number;
  readonly led: boolean;
  readonly serial: readonly string[];
}

export interface Sketch<P, Memory, Output> {
  validate(parameters: P): ParameterResult;
  setup(board: UnoBoard, parameters: P): Memory;
  loop(board: UnoBoard, parameters: P, memory: Memory): Memory;
  line(board: UnoBoard, memory: Memory): number;
  read(board: UnoBoard, parameters: P, memory: Memory): Output;
}

// Replay from setup on rewind. Sketches must be deterministic and parameters flat.
export function createSketch<P extends object, M, O extends object>(
  program: Sketch<P, M, O>, defaults: P,
): StepBasedModel<P, SketchFrame & O, { parameters: P; step: number }> {
  let board: UnoBoard;
  let memory: M;
  let parameters: P;
  let step: number;
  function restart(next: P) {
    const result = program.validate(next);
    if (!result.ok) throw new RangeError(result.issues[0]?.message);
    parameters = { ...next };
    board = new UnoBoard();
    step = 0;
    memory = program.setup(board, parameters);
  }
  function seek(target: number) {
    if (!Number.isSafeInteger(target) || target < 0) throw new RangeError('Invalid tick');
    if (target < step) restart(parameters);
    while (step < target) {
      board.tick();
      memory = program.loop(board, parameters, memory);
      step++;
    }
  }
  restart(defaults);
  return {
    kind: 'step-based',
    get state() {
      return { ...program.read(board, parameters, memory), ms: board.millis(),
        line: program.line(board, memory), led: board.digitalRead(13), serial: board.serialLines };
    },
    init: restart,
    reset() { restart(parameters); },
    stepTo: seek,
    snapshot() { return { parameters: { ...parameters }, step }; },
    restore(snapshot) {
      if (!Number.isSafeInteger(snapshot.step) || snapshot.step < 0) throw new RangeError('Invalid tick');
      restart(snapshot.parameters);
      seek(snapshot.step);
    },
    setParameters(next) {
      const result = program.validate(next);
      if (result.ok) {
        const target = step;
        restart(next);
        seek(target);
      }
      return result;
    },
    dispose() { /* No resources outside the model. */ },
  };
}
