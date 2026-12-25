"use client";

import "./generated/style.css";
import type { StepCourse } from "../step-player/types";
import { engine } from "./generated/engine.js";

/** The frame and engine of this course. Its lessons live with the content, in `content/system-design/<id>/player/`. */
export const createCourse = ({ lessonLoaders, viLoaders }: Pick<StepCourse, "lessonLoaders" | "viLoaders">): StepCourse => ({
  rootClass: "dts", engine, lessonLoaders, viLoaders, ui: () => import("./generated/vi/ui.json"),
  nav: [
    { label: "Learn", icon: "book" },
    { label: "Practice", icon: "settings", link: "practice" },
    { label: "Blueprints", icon: "window", link: "blueprints" },
    { label: "Cheatsheets", icon: "sheets", link: "cheatsheets" },
  ],
});
