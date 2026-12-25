"use client";

import { createCourse } from "@htw/renderer-graph/designed-to-scale";
import { StepPlayer, type StepPlayerProps } from "@htw/renderer-graph/step-player";
import { lessonLoaders, viLoaders } from "./player-lessons.js";

const course = createCourse({ lessonLoaders, viLoaders });

export default function ScaleCourse(props: StepPlayerProps) { return <StepPlayer {...props} course={course} />; }
