import { Symbol, Resistor, type SymbolProps } from './circuit';

function Junction({ bent = false }: { bent?: boolean }) {
  return <>
    <path d="M-24 0H-8V-9L8 0 -8 9V0 M8 0H24" />
    <path d={bent ? 'M4 -12L8 -9V9L12 12' : 'M8 -9V9'} />
  </>;
}
export function Diode(props: SymbolProps) {
  return <Symbol {...props}><Junction /></Symbol>;
}
export function Zener(props: SymbolProps) {
  return <Symbol {...props}><Junction bent /></Symbol>;
}

function Rays() {
  return <path d="M-5 -12l8 -8m-5 0h5v5 M4 -12l8 -8m-5 0h5v5" />;
}
export function LED({ glow = 0, glowColor = 'var(--accent)', ...props }: SymbolProps & {
  glow?: number; glowColor?: string;
}) {
  return <Symbol {...props}>
    <circle r={15} stroke="none" fill={glowColor} opacity={Math.max(0, Math.min(1, glow))} />
    <Junction /><Rays />
    <path d="M-20 10h6m-3 -3v6 M14 10h6" />
  </Symbol>;
}

export function Potentiometer(props: SymbolProps) {
  return <Symbol {...props}><Resistor /><path d="M0 -24V-6m-4 -4l4 4 4 -4" /></Symbol>;
}
export function LDR(props: SymbolProps) {
  return <Symbol {...props}>
    <Resistor /><circle r={16} />
    <g transform="translate(0 -33) rotate(180)"><Rays /></g>
  </Symbol>;
}
export function Thermistor(props: SymbolProps) {
  return <Symbol {...props}><Resistor /><path d="M-17 12h7L10 -12" /></Symbol>;
}
export function Transistor({ kind, ...props }: SymbolProps & { kind: 'npn' | 'pnp' }) {
  return <Symbol {...props}>
    <path d="M-24 0H-6 M-6 -13V13 M-6 -6L12 -18V-24 M-6 6L12 18V24" />
    <path fill="currentColor" d={kind === 'npn' ? 'M11 17L3 16 7 10Z' : 'M-4 7L4 8 0 14Z'} />
  </Symbol>;
}
export function OpAmp(props: SymbolProps) {
  return <Symbol {...props}>
    <path d="M-16 -20V20L18 0Z M18 0H24 M-24 -9H-16 M-24 9H-16 M-13 -9h6 M-13 9h6m-3 -3v6" />
  </Symbol>;
}
export function Ground(props: SymbolProps) {
  return <Symbol {...props}><path d="M0 0V9 M-12 9H12 M-7 14H7 M-3 19H3" /></Symbol>;
}
