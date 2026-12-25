import { useEffect, useState } from 'react';
import { CurveChart } from '@htw/renderer-2d/core/curve-chart';
import { Stage } from '@htw/renderer-2d/core/stage';

export const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';

export function Trace({ vi, value, label }: { vi: boolean; value: number; label: string }) {
  const [history, setHistory] = useState<number[]>([]);
  useEffect(() => {
    setHistory(old => old.at(-1) === value ? old : [...old.slice(-39), value]);
  }, [value]);
  const axis = vi ? 'Lần đo' : 'Reading';
  return <Stage title={label} description={axis + ' · ' + history.map(x => x.toLocaleString(vi ? 'vi' : 'en')).join(' → ')}
    viewBox={[0, 0, 320, 100]} style={{ display: 'block', maxWidth: 420, margin: 'auto' }}>
    <CurveChart points={history.map((y, i) => [i, y])} width={320} height={100} xLabel={axis} yLabel={label} />
  </Stage>;
}
