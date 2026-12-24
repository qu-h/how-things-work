import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { usePrefersReducedMotion } from './prefers-reduced-motion';

interface WireProps extends Omit<ComponentPropsWithoutRef<'path'>, 'd' | 'children'> {
  readonly d: string;
  /** Signed illustration speed in SVG units/second. Physical electron drift has its own units. */
  readonly flowSpeed?: number;
  readonly flowColor?: string;
}

const dashPeriod = 18;

export function Wire({
  d,
  flowSpeed = 0,
  flowColor = 'var(--htw-current-color, #2563eb)',
  stroke = 'currentColor',
  strokeWidth = 2,
  ...pathProps
}: WireProps) {
  const reducedMotion = usePrefersReducedMotion();
  const duration = dashPeriod / Math.abs(flowSpeed);
  const flowing = Number.isFinite(duration) && duration > 0;

  return (
    <g>
      <path fill="none" d={d} stroke={stroke} strokeWidth={strokeWidth} {...pathProps} />
      {flowing && (
        <path
          aria-hidden="true"
          pointerEvents="none"
          fill="none"
          d={d}
          stroke={flowColor}
          strokeWidth={strokeWidth}
          strokeDasharray="6 12"
        >
          {!reducedMotion && (
            <animate
              attributeName="stroke-dashoffset"
              from={0}
              to={flowSpeed > 0 ? -dashPeriod : dashPeriod}
              dur={`${duration}s`}
              repeatCount="indefinite"
            />
          )}
        </path>
      )}
    </g>
  );
}

export interface SymbolProps extends Omit<ComponentPropsWithoutRef<'g'>, 'children'> {
  readonly x?: number;
  readonly y?: number;
  readonly rotation?: number;
}

export function Symbol({
  x = 0,
  y = 0,
  rotation = 0,
  transform,
  children,
  ...props
}: SymbolProps & { children: ReactNode }) {
  const position = `translate(${x} ${y}) rotate(${rotation})`;
  return (
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
      transform={transform ? `${position} ${transform}` : position}
    >
      {children}
    </g>
  );
}

export function Battery(props: SymbolProps) {
  return (
    <Symbol {...props}>
      <path d="M-24 0H-4 M-4 -12V12 M4 -7V7 M4 0H24" />
    </Symbol>
  );
}

export function Resistor(props: SymbolProps) {
  return (
    <Symbol {...props}>
      <path d="M-24 0H-16 L-12 -6 -6 6 0 -6 6 6 12 -6 16 0 H24" />
    </Symbol>
  );
}

export function Switch({ closed, ...props }: SymbolProps & { readonly closed: boolean }) {
  return (
    <Symbol {...props}>
      <path d="M-24 0H-12 M12 0H24" />
      <path d={closed ? 'M-10 0H10' : 'M-10 0L9 -10'} />
      <circle cx={-10} r={2} />
      <circle cx={10} r={2} />
    </Symbol>
  );
}

export function Lamp({ lit = false, ...props }: SymbolProps & { readonly lit?: boolean }) {
  return (
    <Symbol {...props}>
      <path d="M-24 0H-12 M12 0H24" />
      <circle r={12} fill={lit ? 'var(--htw-lamp-color, #fde68a)' : 'none'} />
      <path d="M-8 -8L8 8 M-8 8L8 -8" />
    </Symbol>
  );
}

export function Capacitor({ polarised = false, ...props }: SymbolProps & { polarised?: boolean }) {
  return (
    <Symbol {...props}>
      <path d="M-24 0H-4 M-4 -10V10 M4 -10V10 M4 0H24" />
      {polarised && <path d="M-17 -9h8 M-13 -13v8" />}
    </Symbol>
  );
}

interface MeterLabelProps extends Omit<ComponentPropsWithoutRef<'text'>, 'children'> {
  readonly value: number | string;
  readonly unit: string;
}

export function MeterLabel({ value, unit, ...props }: MeterLabelProps) {
  return (
    <text fill="currentColor" {...props}>
      {value}{unit && `\u00a0${unit}`}
    </text>
  );
}
