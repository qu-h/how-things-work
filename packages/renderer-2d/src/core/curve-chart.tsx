interface CurveProps {
  points: readonly (readonly [number, number])[];
  xLabel: string;
  yLabel: string;
  width?: number;
  height?: number;
}

// Include zero on both axes, including constant and single-point traces.
export function CurveChart({ points, xLabel, yLabel, width = 300, height = 160 }: CurveProps) {
  let left = 0, right = 0, bottom = 0, top = 0;
  for (const [x, y] of points) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new RangeError('Invalid curve sample');
    left = Math.min(left, x);
    right = Math.max(right, x);
    bottom = Math.min(bottom, y);
    top = Math.max(top, y);
  }
  const px = (x: number) => 8 + (x - left) / (right - left || 1) * (width - 16);
  const py = (y: number) => height - 22 - (y - bottom) / (top - bottom || 1) * (height - 44);
  return <g fill="currentColor" fontSize={12}>
    <path d={`M8 ${py(0)}H${width-8} M${px(0)} 22V${height-22}`} stroke="currentColor" />
    <text x={8} y={14}>{yLabel}</text>
    <text x={width-8} y={height-5} textAnchor="end">{xLabel}</text>
    <polyline fill="none" stroke="var(--accent)" strokeWidth={2}
      points={points.map(([x,y]) => px(x) + ',' + py(y)).join(' ')} />
    {points.length === 1 && <circle r={3} cx={px(points[0]![0])} cy={py(points[0]![1])} />}
  </g>;
}
