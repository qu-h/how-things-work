import { CurveChart } from '@htw/renderer-2d/core/curve-chart';
import { Stage } from '@htw/renderer-2d/core/stage';

interface Props {
  points: readonly (readonly [number, number])[];
  x: number;
  output: number;
  axis: string;
  reading: string;
  locale: string;
}

export function Transfer({ points, x, output, axis, reading, locale }: Props) {
  const maxX = Math.max(...points.map(p => p[0]));
  const maxY = Math.max(...points.map(p => p[1]));
  const f = new Intl.NumberFormat(locale, { maximumFractionDigits: 4 }).format;
  const title = locale === 'vi' ? 'Đồ thị điện áp ra' : 'Output voltage plot';
  return <details style={{ marginTop: 12 }}>
    <summary style={{ cursor: 'pointer', paddingBlock: 12 }}>{title}</summary>
    <Stage viewBox={[0, 0, 320, 146]} title={title} description={reading}
      style={{ display: 'block', maxWidth: 480, margin: 'auto' }}>
      <g transform="translate(10 3)">
        <CurveChart points={points} width={300} height={140}
          xLabel={axis + ' (0–' + f(maxX) + ')'} yLabel={maxY ? 'Vout (0–' + f(maxY) + ' V)' : 'Vout = 0 V'} />
        <circle cx={8 + 284 * x / maxX} cy={118 - 96 * output / (maxY || 1)}
          r={5} fill="var(--accent)" stroke="var(--ink)" strokeWidth={2} />
      </g>
    </Stage>
  </details>;
}
