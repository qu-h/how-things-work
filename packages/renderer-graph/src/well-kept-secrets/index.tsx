"use client";

import "./generated/style.css";
import type { StepCourse } from "../step-player/types";
import { engine } from "./generated/engine.js";

/** The frame and engine of this course. Its lessons live with the content, in `content/security/<id>/player/`. */
export const createCourse = ({ lessonLoaders, viLoaders }: Pick<StepCourse, "lessonLoaders" | "viLoaders">): StepCourse => ({
  rootClass: "wks", engine, lessonLoaders, viLoaders, ui: () => import("./generated/vi/ui.json"), stepBar: true,
  nav: [
    { label: "Learn", icon: "book" },
    { label: "Challenges", icon: "puzzle", soon: "Challenges are coming soon" },
    { label: "Sandbox", icon: "boxes", soon: "Sandbox is coming soon" },
    { label: "Case Files", icon: "clipboard", soon: "Case Files are coming soon" },
  ],
});
