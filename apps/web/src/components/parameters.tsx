import type { LessonManifest, LessonState, Locale } from "@htw/learning-engine";
import type { ParameterValues } from "@htw/simulation-engine";
import { Slider, Toggle, Select } from "@htw/ui";

export function Parameters({ manifest, state, locale, change }: {
  manifest: LessonManifest; state: LessonState; locale: Locale; change: (values: ParameterValues) => void;
}) {
  return <div className="grid gap-4">
    {manifest.parameters.map(p => {
      const label = p.label?.[locale] ?? p.id;
      const value = state.parameters[p.id];
      const update = (next: string | number | boolean) => change({ [p.id]: next });
      switch (p.type) {
        case "slider":
          return <Slider key={p.id} label={label} value={Number(value)} unit={p.unit}
            min={p.min} max={p.max} step={p.step} onValueChange={update} />;
        case "toggle":
          return <Toggle key={p.id} label={label} checked={Boolean(value)} onCheckedChange={update} />;
        case "select":
          return <div key={p.id} className="grid gap-2">{label}
            <Select label={label} value={String(value)} onValueChange={update}
              options={p.options.map(o => ({ value: o.value, label: o.label[locale] }))} />
          </div>;
      }
    })}
  </div>;
}
