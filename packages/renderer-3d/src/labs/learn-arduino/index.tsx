"use client";

import "../embed.css";
import "./generated/style.css";
import { Lab, type LabDefinition, type LabProps } from "../lab";
import { mount } from "./generated/app.js";
import { markup } from "./generated/markup";
import { arduinoLessons } from "./lessons";

const definition: LabDefinition = {
  id: "learn-arduino", rootClass: "lab-arduino", markup, lessons: arduinoLessons, mount,
  dictionary: () => import("./generated/vi.json"), lazyDictionary: false,
};

export default function ArduinoLab(props: LabProps) { return <Lab {...props} definition={definition} />; }
