export function Trace({ high, low }: { high: number; low: number }) {
  const period = high + low;
  const span = 0.004;
  const points = ['M40 52'];
  const x = (t: number) => 40 + 280 * Math.min(t / span, 1);
  for (let t = 0; t < span; t += period) {
    points.push('H' + x(t + high));
    if (low > 0 && t + high < span) points.push('V108 H' + x(t + period));
    if (t + period < span) points.push('V52');
  }
  return <>
    {[0,1,2,3,4].map(i => <g key={i} transform={`translate(${40 + i * 70} 0)`}>
      <path d="M0 44V115" stroke="currentColor" opacity={0.2} />
      <text y={132}>{i === 4 ? '4 ms' : i}</text>
    </g>)}
    <text x={16} y={56}>3 V</text><text x={16} y={112}>0 V</text>
    <path d={points.join(' ')} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
  </>;
}
