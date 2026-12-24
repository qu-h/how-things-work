export type ParameterValue = number | boolean | string;
export type ParameterValues = Readonly<Record<string, ParameterValue>>;

/**
 * Props every lesson view (default export of `views/<id>`) receives from the web shell.
 * The shell owns parameter values and the current lesson step; the view owns its model session,
 * mirrors `parameters` into the model and renders its own playback controls when it has a timeline.
 */
export interface LessonViewProps {
  readonly locale: 'vi' | 'en';
  /** Complete values keyed by the parameter ids declared in lesson.json. */
  readonly parameters: ParameterValues;
  /** Current entry of `steps` in lesson.json. */
  readonly stepId: string;
  /** Report direct manipulation inside the diagram; the shell merges the patch and passes it back. */
  readonly onParametersChange: (patch: ParameterValues) => void;
}
