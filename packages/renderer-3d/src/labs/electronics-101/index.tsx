"use client";

import "../embed.css";
import "./generated/style.css";
import { Lab, type LabDefinition, type LabProps } from "../lab";
import { mount } from "./generated/app.js";
import { markup } from "./generated/markup";
import { electronicsLessons } from "./lessons";

const definition: LabDefinition = {
  id: "electronics-101", rootClass: "lab-electronics", markup, lessons: electronicsLessons, mount,
  dictionary: () => import("./generated/vi.json"), lazyDictionary: true,
};

export default function ElectronicsLab(props: LabProps) { return <Lab {...props} definition={definition} />; }
