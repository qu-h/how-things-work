"use client";

import "./generated/style.css";
import { StepPlayer, type StepPlayerProps } from "../step-player";
import type { StepCourse } from "../step-player/types";
import { engine } from "./generated/engine.js";
import { lessonLoaders, viLoaders } from "./generated/loaders.js";

const course: StepCourse = {
  rootClass: "dts", engine, lessonLoaders, viLoaders, ui: () => import("./generated/vi/ui.json"),
  nav: [
    { label: "Learn", icon: "book" },
    { label: "Practice", icon: "settings", link: "practice" },
    { label: "Blueprints", icon: "window", link: "blueprints" },
    { label: "Cheatsheets", icon: "sheets", link: "cheatsheets" },
  ],
};

export default function ScaleCourse(props: StepPlayerProps) { return <StepPlayer {...props} course={course} />; }
