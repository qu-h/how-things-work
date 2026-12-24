import type { LessonManifest, QuizQuestion } from "@htw/content-schema";
import type { ParameterValues } from "@htw/simulation-engine";

export interface LessonState {
  stepId: string;
  parameters: ParameterValues;
}

export type LessonAction =
  | { type: "next" | "previous" | "reset" }
  | { type: "go"; stepId: string }
  | { type: "parameters"; patch: ParameterValues };

export function initialLessonState(lesson: LessonManifest, resume?: string): LessonState {
  return {
    stepId: resume && lesson.steps.includes(resume) ? resume : lesson.steps[0]!,
    parameters: Object.fromEntries(lesson.parameters.map(p => [p.id, p.default])),
  };
}

export function transitionLesson(lesson: LessonManifest, state: LessonState, action: LessonAction): LessonState {
  if (action.type === "reset") return initialLessonState(lesson);
  if (action.type === "parameters") {
    const parameters = { ...state.parameters };
    for (const p of lesson.parameters) {
      if (!Object.hasOwn(action.patch, p.id)) continue;
      const value = action.patch[p.id];
      if (p.type === "slider" && typeof value === "number" && Number.isFinite(value)) {
        const ticks = (value - p.min) / p.step;
        if (value >= p.min && value <= p.max && Number.isFinite(ticks)
          && Math.abs(ticks - Math.round(ticks)) <= 1e-7) parameters[p.id] = value;
      } else if (p.type === "toggle" && typeof value === "boolean") {
        parameters[p.id] = value;
      } else if (p.type === "select" && typeof value === "string" && p.options.some(o => o.value === value)) {
        parameters[p.id] = value;
      }
    }
    return { ...state, parameters };
  }
  const index = lesson.steps.indexOf(state.stepId);
  const stepId = action.type === "go" ? action.stepId : lesson.steps[index + (action.type === "next" ? 1 : -1)];
  return stepId && lesson.steps.includes(stepId) ? { ...state, stepId } : state;
}

export function isCorrectAnswer(question: QuizQuestion, selected: readonly string[]) {
  return selected.length === question.correctAnswers.length &&
    question.correctAnswers.every(id => selected.includes(id));
}
