import type { Reading } from '@htw/simulation-engine/models/led-polarity';
import { Battery, Resistor, Wire } from '../../core/circuit';
import { LED } from '../../core/components';
import { Stage } from '../../core/stage';

const paint = { red: '#fa4242', orange: '#ff8624', yellow: '#ffcc19', green: '#24c574', blue: '#408aff', white: '#fff' };
export const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';

export function Diagram({ state, vi, change, supply, children, prompt, label, chart = false }: {
  chart?: boolean;
  state: Reading; vi: boolean; change: () => void; supply?: () => void;
  children: React.ReactNode; prompt: string; label: string;
}) {
  const { volts, ohms, color, reverse, failed, ma, ledV, resistorV, glow } = state;
  const format = new Intl.NumberFormat(vi ? 'vi' : 'en', { maximumFractionDigits: 2 });
  const v = (n: number) => format.format(Math.abs(n) < 0.005 ? 0 : n) + ' V';
  const current = format.format(ma) + ' mA';
  const status = failed ? (vi ? 'LED hỏng' : 'LED failed') : glow ? (vi ? 'Sáng' : 'Lit') : (vi ? 'Tắt' : 'Dark');
  const resistance = ohms ? ohms + ' Ω' : (vi ? 'Dây nối' : 'Wire');
  const summary = [label, status, current, 'U(A−K) = ' + v(ledV), 'U(R) = ' + v(resistorV)].join(' · ');
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{prompt}</p>
    <Stage viewBox={[0, 0, 350, 185]} title={vi ? 'Mạch LED nối tiếp' : 'Series LED circuit'}
      description={[v(volts), resistance, summary].join(', ')} style={{ display: 'block', maxWidth: 540, margin: 'auto' }}>
      <Wire d="M55 80V44H151 M199 44H290V80 M290 128V162H55V128" strokeWidth={3}
        flowSpeed={glow * 30} flowColor="var(--accent)" />
      <g onClick={supply} style={{ cursor: supply ? 'pointer' : 'default' }}>
        <rect x={24} y={73} width={62} height={62} fill="transparent" />
        <Battery x={55} y={104} rotation={90} />
      </g>
      <g onClick={change} style={{ cursor: 'pointer' }}>
        <rect x={137} y={15} width={76} height={56} fill="transparent" />
        {ohms ? <Resistor x={175} y={44} /> : <Wire d="M151 44H199" strokeWidth={3} />}
        <rect x={257} y={72} width={67} height={64} fill="transparent" />
        {failed ? <path d="M290 80V94 M290 114V128 M282 96l16 16m0 -16l-16 16" stroke="currentColor" strokeWidth={3} />
          : <LED x={290} y={104} rotation={reverse ? -90 : 90} glow={glow} glowColor={paint[color]} />}
      </g>
      <g fill="currentColor" fontSize={14} textAnchor="middle">
        <text x={175} y={23}>{resistance}</text>
        <text x={34} y={89}>+</text><text x={34} y={126}>−</text>
        <text x={103} y={109}>{v(volts)}</text>
        <text x={264} y={83}>{reverse ? 'K' : 'A'}</text><text x={264} y={135}>{reverse ? 'A' : 'K'}</text>
        <text x={191} y={109} fontWeight={700}>{current}</text>
      </g>
    </Stage>
    {chart ? (
      <div style={{ maxWidth: 420, margin: '0 auto 12px' }}>
        <div style={{ height: 10, borderRadius: 5, background: 'var(--tint)', position: 'relative' }}>
          <div style={{ width: Math.min(100, ma) + '%', background: 'var(--accent)', height: '100%', borderRadius: 5 }} />
          <span style={{ position: 'absolute', left: '20%', top: -3, height: 16, borderLeft: '2px solid var(--ink)' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '20% 1fr auto', fontSize: 13 }}>
          <span>0</span><span>20 mA</span><span>100 mA</span>
        </div>
      </div>
    ) : null}
    <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>{children}</div>
    <figcaption aria-live="polite" style={{ textAlign: 'center', marginTop: 10 }}>{summary}</figcaption>
  </figure>;
}
