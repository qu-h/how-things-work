"use client";

import "./generated/style.css";
import { StepPlayer, type StepPlayerProps } from "../step-player";
import type { StepCourse } from "../step-player/types";
import { engine } from "./generated/engine.js";
import { lessonLoaders, viLoaders } from "./generated/loaders.js";

const course: StepCourse = {
  rootClass: "wks", engine, lessonLoaders, viLoaders, ui: () => import("./generated/vi/ui.json"), stepBar: true,
  nav: [
    { label: "Learn", icon: "book" },
    { label: "Challenges", icon: "puzzle", soon: "Challenges are coming soon" },
    { label: "Sandbox", icon: "boxes", soon: "Sandbox is coming soon" },
    { label: "Case Files", icon: "clipboard", soon: "Case Files are coming soon" },
  ],
};

export default function SecretsCourse(props: StepPlayerProps) { return <StepPlayer {...props} course={course} />; }
