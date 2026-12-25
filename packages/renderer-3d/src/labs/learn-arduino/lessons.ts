import type { LabLesson } from "../lab";

export const arduinoLessons: readonly LabLesson[] = [
  "board", "blink", "button", "knob", "rgb", "light", "sensor", "sound",
  "piano", "motor", "heat", "servo", "stepper", "plant", "force", "project",
].map(id => ({ source: id, lesson: `arduino-${id}` }));
