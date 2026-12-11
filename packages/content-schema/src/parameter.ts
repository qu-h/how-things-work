import { z } from "zod";
import { duplicateIndexes, idSchema, localizedStringSchema, nonBlankStringSchema } from "./common";

const fields = {
  id: idSchema,
  label: localizedStringSchema.optional(),
  unit: nonBlankStringSchema.optional(),
};

const sliderSchema = z.strictObject({
  ...fields,
  type: z.literal("slider"),
  min: z.number(),
  max: z.number(),
  step: z.number().positive(),
  default: z.number(),
}).superRefine((slider, ctx) => {
  const span = slider.max - slider.min;
  if (!(span > 0) || !Number.isFinite(span)) {
    ctx.addIssue({ code: "custom", path: ["max"], message: "Use max > min with a finite span." });
    return;
  }
  if (slider.step > span) {
    ctx.addIssue({ code: "custom", path: ["step"], message: "Use a step no larger than max - min." });
  }
  if (slider.default < slider.min || slider.default > slider.max) {
    ctx.addIssue({ code: "custom", path: ["default"], message: "Choose a default between min and max." });
    return;
  }
  const ticks = (slider.default - slider.min) / slider.step;
  const tolerance = Math.min(1e-7, 8 * Number.EPSILON * Math.max(1, ticks));
  if (!Number.isFinite(ticks) || Math.abs(ticks - Math.round(ticks)) > tolerance) {
    ctx.addIssue({
      code: "custom",
      path: ["default"],
      message: "Choose a default on the slider grid (min + n × step).",
    });
  }
});

const toggleSchema = z.strictObject({
  ...fields,
  type: z.literal("toggle"),
  default: z.boolean(),
});

const parameterOptionSchema = z.strictObject({
  value: idSchema,
  label: localizedStringSchema,
});

const selectSchema = z.strictObject({
  ...fields,
  type: z.literal("select"),
  options: z.array(parameterOptionSchema).min(1),
  default: idSchema,
}).superRefine((select, ctx) => {
  const values = select.options.map(({ value }) => value);
  for (const index of duplicateIndexes(values)) {
    ctx.addIssue({
      code: "custom",
      path: ["options", index, "value"],
      message: "Choose a unique select option value.",
    });
  }
  if (!values.includes(select.default)) {
    ctx.addIssue({ code: "custom", path: ["default"], message: "Choose one of the select option values." });
  }
});

export const parameterSchema = z.discriminatedUnion("type", [sliderSchema, toggleSchema, selectSchema]);

export type Parameter = z.infer<typeof parameterSchema>;
export type SliderParameter = z.infer<typeof sliderSchema>;
export type ToggleParameter = z.infer<typeof toggleSchema>;
export type SelectParameter = z.infer<typeof selectSchema>;
export type ParameterOption = z.infer<typeof parameterOptionSchema>;
