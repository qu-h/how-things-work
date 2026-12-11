"use client";

import { Select as PrimitiveSelect, Slider as PrimitiveSlider, Switch } from "radix-ui";
import { useId, type ComponentProps } from "react";
import { cn } from "./primitives";

type SliderProps = {
  label: string;
  value: number;
  unit?: string;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  formatValue?: (value: number) => string;
  onValueChange: (value: number) => void;
};

export function Slider({
  label, value, unit, min, max, step, disabled, formatValue = String, onValueChange,
}: SliderProps) {
  const id = useId();
  const display = [formatValue(value), unit].filter(Boolean).join(" ");
  return (
    <div>
      <div className="flex flex-wrap justify-between gap-2 font-medium">
        <span id={id}>{label}</span>
        <span aria-hidden="true" className="tabular-nums">{display}</span>
      </div>
      <PrimitiveSlider.Root
        className="relative flex h-11 touch-none select-none items-center px-3 data-[disabled]:opacity-50"
        value={[value]}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onValueChange={([next]) => { if (next !== undefined) onValueChange(next); }}
      >
        <PrimitiveSlider.Track className="relative h-2 grow rounded-full bg-tint">
          <PrimitiveSlider.Range className="absolute h-full rounded-full bg-accent" />
        </PrimitiveSlider.Track>
        <PrimitiveSlider.Thumb
          aria-labelledby={id}
          aria-valuetext={display}
          className="grid size-11 place-items-center rounded-full after:size-5 after:rounded-full after:border-2 after:border-surface after:bg-accent after:shadow"
        />
      </PrimitiveSlider.Root>
    </div>
  );
}

export function Toggle({
  label, className, ...props
}: Omit<ComponentProps<typeof Switch.Root>, "children"> & { label: string }) {
  const id = useId();
  return (
    <Switch.Root
      {...props}
      aria-labelledby={id}
      className={cn("group inline-flex min-h-11 items-center gap-3 rounded-lg px-1 text-left disabled:opacity-50", className)}
    >
      <span aria-hidden="true" className="inline-flex h-6 w-11 items-center rounded-full border border-line bg-tint p-0.5 group-data-[state=checked]:bg-accent">
        <Switch.Thumb className="size-4 rounded-full bg-ink transition-transform group-data-[state=checked]:translate-x-5 group-data-[state=checked]:bg-on-accent" />
      </span>
      <span id={id}>{label}</span>
    </Switch.Root>
  );
}

type SelectProps = {
  label: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
};

export function Select({ label, options, value, onValueChange, disabled }: SelectProps) {
  const id = useId();
  return (
    <PrimitiveSelect.Root value={value} onValueChange={onValueChange} disabled={disabled}>
      <PrimitiveSelect.Trigger aria-label={label} aria-describedby={id} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-3 disabled:opacity-50">
        <PrimitiveSelect.Value />
        <PrimitiveSelect.Icon aria-hidden="true">▾</PrimitiveSelect.Icon>
      </PrimitiveSelect.Trigger>
      <span id={id} hidden>{options.find((option) => option.value === value)?.label}</span>
      <PrimitiveSelect.Portal>
        <PrimitiveSelect.Content position="popper" sideOffset={6} className="z-50 max-h-[var(--radix-select-content-available-height)] min-w-[var(--radix-select-trigger-width)] overflow-auto rounded-lg border border-line bg-surface p-1 text-ink shadow-lg">
          <PrimitiveSelect.Viewport>
            {options.map((option) => (
              <PrimitiveSelect.Item key={option.value} value={option.value} className="flex min-h-11 cursor-default items-center justify-between gap-3 rounded-md px-3 data-[highlighted]:bg-tint">
                <PrimitiveSelect.ItemText>{option.label}</PrimitiveSelect.ItemText>
                <PrimitiveSelect.ItemIndicator aria-hidden="true">✓</PrimitiveSelect.ItemIndicator>
              </PrimitiveSelect.Item>
            ))}
          </PrimitiveSelect.Viewport>
        </PrimitiveSelect.Content>
      </PrimitiveSelect.Portal>
    </PrimitiveSelect.Root>
  );
}
