'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createModel } from '../model';
import { Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { Ground, OpAmp } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { Transfer } from '../../opamp-compare/view/transfer';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

const prompts: Record<string, string[]> = {
  gain: ["Tính độ lợi từ hai điện trở.","Find the gain from the two resistors."],
  scale: ["Tăng gấp đôi mức đầu vào.","Double the input setting."],
  limit: ["Quan sát hai chân vào khi đầu ra chạm 3 V.","Watch both inputs as output reaches 3 V."],
};

export default function View({ parameters, locale, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createModel);
  const set = session?.setParameters;
  const { vin, rf } = parameters;
  useEffect(() => {
    if (typeof vin === 'number' && typeof rf === 'string') set?.({ vin, rf });
  }, [set, vin, rf]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const f = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format;
  const v = (n: number) => f(n) + ' V';
  const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';
  const choices = ['r10k', 'r22k', 'r47k', 'r100k'];
  const next = () => onParametersChange({ rf: choices[(choices.indexOf(s.inputs.rf) + 1) % choices.length]! });
  const mode = s.clipped ? (vi ? 'Bão hòa' : 'Saturated') : (vi ? 'Tuyến tính' : 'Linear');
  const reading = ['V+ ' + v(s.input), 'V− ' + v(s.minus), (vi ? 'Độ lợi đặt ' : 'Set gain ') + f(s.gain) + '×',
    'Vout ' + v(s.output), mode].join(' · ');
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{prompts[stepId]?.[vi ? 0 : 1]}</p>
    <Stage viewBox={[0, 0, 360, 190]} title={vi ? 'Mạch khuếch đại không đảo' : 'Non-inverting amplifier'}
      description={reading} style={{ display: 'block', maxWidth: 560, margin: 'auto' }}>
      <g fill="currentColor" fontSize={14} textAnchor="middle">
        <Wire d="M36 44H54 M102 44H184 M232 44H270V108 M125 44V90H142 M82 126H142 M238 108H324" />
        <Ground x={36} y={44} />
        <Resistor x={78} y={44} />
        <text x={78} y={24}>Rg 10 kΩ</text>
        <circle cx={125} cy={44} r={4} /><circle cx={270} cy={108} r={4} />
        <g onClick={next} style={{ cursor: 'pointer' }}>
          <rect x={158} y={7} width={100} height={54} fill="transparent" />
          <Resistor x={208} y={44} />
          <text x={208} y={24}>Rf {s.feedback / 1000} kΩ</text>
        </g>
        <g transform="translate(190 108) scale(2)"><OpAmp /></g>
        <text x={47} y={131}>{v(s.input)}</text>
        <text x={311} y={96} fill="var(--accent)">{v(s.output)}</text>
        <text x={34} y={176}>0 V</text><text x={325} y={176}>3 V</text>
        <rect x={56} y={165} width={246} height={10} rx={5} fill="var(--tint)" />
        <rect x={56} y={165} width={82 * s.output} height={10} rx={5} fill="var(--accent)" />
      </g>
    </Stage>
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
      <button type="button" className={button} onClick={next}>{vi ? 'Đổi điện trở Rf' : 'Change Rf'}</button>
      <button type="button" className={button} onClick={() => onParametersChange({ vin: s.inputs.vin === 100 ? 30 : 100 })}>
        {s.inputs.vin === 100 ? '30%' : '100%'}
      </button>
    </div>
    {s.failed && <p role="alert">{vi ? 'Mạch chưa hội tụ. Giữ số đo trước.' : 'No convergence. Showing prior readings.'}</p>}
    <Transfer points={s.curve} x={s.input} output={s.output} axis="Vin / V" locale={locale} reading={reading} />
    <figcaption aria-live="polite" style={{ textAlign: 'center', marginTop: 12 }}>{reading}</figcaption>
  </figure>;
}
