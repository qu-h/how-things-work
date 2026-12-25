import type { nightLight } from '../model';
import { Lamp, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { Ground, LDR, LED, OpAmp } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';

export function Diagram({ reading: r, vi, feedback, change }: {
  reading: ReturnType<typeof nightLight>; vi: boolean; feedback: boolean; change: () => void;
}) {
  const format = new Intl.NumberFormat(vi ? 'vi' : 'en', { maximumFractionDigits: 3 });
  const status = r.lit ? (vi ? 'Đèn ngủ sáng' : 'Night light on') : (vi ? 'Đèn ngủ tắt' : 'Night light off');
  const summary = [status, r.brightness + '%', 'V− ' + format.format(r.sensor) + ' V',
    'V+ ' + format.format(r.reference) + ' V', 'LED ' + format.format(r.current) + ' mA'].join(' · ');
  return <>
    <Stage title={vi ? 'Mạch đèn ngủ' : 'Night light circuit'} description={summary}
      viewBox={[0, 0, 380, 230]} style={{ display: 'block', maxWidth: 560, margin: 'auto' }}>
      <Wire d="M40 38V20H148V38 M40 86V128 M148 86V111H201 M148 111V128
        M40 119H142Q148 109 154 119H183V129H201 M40 176V194 M148 176V194
        M249 120H288 M336 120H350V137 M350 185V194" />
      <Resistor x={40} y={62} rotation={90} /><Resistor x={40} y={152} rotation={90} />
      <LDR x={148} y={62} rotation={90} /><Resistor x={148} y={152} rotation={90} />
      <OpAmp x={225} y={120} /><Resistor x={312} y={120} />
      <LED x={350} y={161} rotation={90} glow={r.lit ? 1 : 0} glowColor="#ef4444" />
      {[40,148,350].map(x => <Ground key={x} x={x} y={194} />)}
      <g fill="currentColor" fontSize={13}>
        <text x={82} y={15}>3 V</text><text x={4} y={66}>10k</text>
        <text x={4} y={156}>10k</text><text x={110} y={156}>10k</text>
        <text x={172} y={67}>LDR · {format.format(r.resistance / 1000)} kΩ</text>
        <text x={293} y={103}>330 Ω</text><text x={249} y={107}>{r.output.toFixed(0)} V</text>
        <text x={49} y={110}>{format.format(r.reference)} V</text>
        <text x={157} y={98}>{format.format(r.sensor)} V</text>
        <circle cx={40} cy={119} r={3} /><circle cx={148} cy={111} r={3} />
      </g>
      {feedback && <>
        <Wire d="M183 129V185H201 M249 185H274V120" />
        <Resistor x={225} y={185} />
        <circle cx={274} cy={120} r={3} fill="currentColor" />
        <text x={202} y={208} fill="currentColor" fontSize={13}>20 kΩ</text>
      </>}
      <g onClick={change} style={{ cursor: 'pointer' }}>
        <circle cx={89} cy={61} r={26} fill="#f6bd32" opacity={r.brightness / 100} />
        <Lamp x={89} y={61} lit={r.brightness > 0} />
        <text x={89} y={93} textAnchor="middle" fill="currentColor" fontSize={12}>{r.brightness}%</text>
      </g>
    </Stage>
    <p aria-live="polite"><strong>{summary}</strong></p>
    <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3 text-[var(--accent)]"
      onClick={change}>{vi ? 'Đổi đèn bàn giữa 10% và 60%' : 'Switch desk lamp between 10% and 60%'}</button>
  </>;
}
