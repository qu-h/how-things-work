"use client";

import { createCourse } from "@htw/renderer-graph/well-kept-secrets";
import { StepPlayer, type StepPlayerProps } from "@htw/renderer-graph/step-player";
import { lessonLoaders, viLoaders } from "./player-lessons.js";

const course = createCourse({ lessonLoaders, viLoaders });

export default function SecretsCourse(props: StepPlayerProps) { return <StepPlayer {...props} course={course} />; }
