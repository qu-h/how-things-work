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
  feedback: ["Lần theo dây từ đầu ra về chân −.","Trace the wire from the output to −."],
  sag: ["Bỏ bộ đệm nhưng giữ nguyên tải.","Bypass the buffer with the same load."],
  current: ["Đổi tải và quan sát dòng điện.","Change the load and watch the current."],
};

export default function View({ parameters, locale, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createModel);
  const set = session?.setParameters;
  const { buffer, rl } = parameters;
  useEffect(() => {
    if (typeof buffer === 'string' && typeof rl === 'string') set?.({ buffer, rl });
  }, [set, buffer, rl]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const f = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format;
  const v = (n: number) => f(n) + ' V';
  const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';
  const mode = s.buffered ? (vi ? 'Có bộ đệm' : 'Buffered') : (vi ? 'Nối trực tiếp' : 'Direct');
  const load = f(s.resistance / 1000) + ' kΩ';
  const next = () => onParametersChange({ rl: s.inputs.rl === 'r1k' ? 'r4k7' : s.inputs.rl === 'r4k7' ? 'r10k' : 'r1k' });
  const reading = [mode, load, (vi ? 'Điểm giữa ' : 'Midpoint ') + v(s.tap),
    (vi ? 'Tải ' : 'Load ') + v(s.output), f(s.current * 1000) + ' mA'].join(' · ');
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{prompts[stepId]?.[vi ? 0 : 1]}</p>
    <Stage viewBox={[0, 0, 360, 190]} title={vi ? 'Mạch theo điện áp' : 'Voltage follower'}
      description={reading} style={{ display: 'block', maxWidth: 560, margin: 'auto' }}>
      <g fill="currentColor" fontSize={14} textAnchor="middle">
        <text x={76} y={17}>3 V</text>
        <Wire d="M76 23V29 M76 77V108 M76 156V163 M289 111V116 M289 164V166" />
        <Resistor x={76} y={53} rotation={90} />
        <Resistor x={76} y={132} rotation={90} />
        <text x={33} y={58}>10 kΩ</text><text x={33} y={137}>10 kΩ</text>
        <Ground x={76} y={163} /><Ground x={289} y={166} />
        <circle cx={76} cy={93} r={4} />
        {s.buffered ? <>
          <Wire d="M76 93H137 M137 57H121V30H254V75 M233 75H289V111" />
          <circle cx={254} cy={75} r={4} />
          <g transform="translate(185 75) scale(2)"><OpAmp /></g>
        </> : <Wire d="M76 93H289V111" />}
        <text x={132} y={122}>{v(s.tap)}</text>
        <text x={303} y={60} fill="var(--accent)">{v(s.output)}</text>
        <g onClick={next} style={{ cursor: 'pointer' }}>
          <rect x={264} y={115} width={94} height={50} fill="transparent" />
          <Resistor x={289} y={140} rotation={90} />
          <text x={329} y={145}>{load}</text>
        </g>
      </g>
    </Stage>
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
      <button type="button" className={button} onClick={() => onParametersChange({ buffer: s.buffered ? 'without' : 'with' })}>
        {s.buffered ? (vi ? 'Nối trực tiếp' : 'Connect directly') : (vi ? 'Thêm bộ đệm' : 'Add buffer')}
      </button>
      <button type="button" className={button} onClick={next}>{vi ? 'Đổi tải' : 'Change load'}</button>
    </div>
    {s.failed && <p role="alert">{vi ? 'Mạch chưa hội tụ. Giữ số đo trước.' : 'No convergence. Showing prior readings.'}</p>}
    <Transfer points={s.curve} x={s.resistance / 1000} output={s.output} axis="RL / kΩ" locale={locale} reading={reading} />
    <figcaption aria-live="polite" style={{ textAlign: 'center', marginTop: 12 }}>{reading}</figcaption>
  </figure>;
}
