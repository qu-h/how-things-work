import type { LabLesson } from "../lab";

const same = [
  "closed-loop", "conductors", "ohms-law", "circuit-types", "cells", "ac-dc", "breadboard", "multimeter", "kirchhoff",
  "resistor", "colour-code", "e12", "divider", "pot", "pullup", "power", "bridge",
  "led-polarity", "led-colours", "led-burn", "diode", "zener", "rectifier", "led-series", "rgb",
  "cap-tank", "cap-flash", "cap-pair", "cap-smooth", "cap-delay", "cap-code", "flasher",
  "push-button", "slide-switch", "and-or", "two-way",
  "transistor-control", "transistor-switch", "transistor-gain", "npn-pnp", "darlington", "transistor-not",
  "ldr-meter", "night-light", "thermistor", "reed", "heat-alarm", "night-set", "hall",
  "opamp-compare", "follower", "amplifier", "comparator", "schmitt", "monostable", "astable", "tone", "pwm",
  "nand", "logic-levels", "latch", "counter", "display",
];

/** 68 source lessons on 66 pages. */
export const electronicsLessons: readonly LabLesson[] = [
  ...same.map(id => ({ source: id, lesson: id })),
  { source: "series", lesson: "series-parallel" },
  { source: "parallel", lesson: "series-parallel", part: "parallel" },
  { source: "cap-charge", lesson: "rc-circuit" },
  { source: "cap-fade", lesson: "rc-circuit", part: "discharge" },
  { source: "gates", lesson: "logic-gates" },
];
