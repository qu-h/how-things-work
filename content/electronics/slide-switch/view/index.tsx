'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createSlideSwitchModel } from '../model';
import { Battery, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

export default function SlideSwitchView({ parameters, locale, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createSlideSwitchModel);
  const set = session?.setParameters;
  const power = parameters.power === true;
  const selected = parameters.sw === 'green' ? 'green' : 'red';
  useEffect(() => { set?.({ power, sw: selected }); }, [set, power, selected]);
  if (!session) return null;
  const { sw, red, green } = session.state;
  const vi = locale === 'vi';
  const left = sw === 'red';
  const slide = () => onParametersChange({ sw: left ? 'green' : 'red' });
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const position = left ? (vi ? 'Trái' : 'Left') : (vi ? 'Phải' : 'Right');
  const branches = [
    { x: 75, contact: 130, label: vi ? 'Đỏ' : 'Red', color: '#ef4444', current: red },
    { x: 265, contact: 210, label: vi ? 'Xanh lá' : 'Green', color: '#22c55e', current: green },
  ];
  const readings = branches.map(b => b.label + ' ' + format.format(b.current) + ' mA');
  const status = [position, ...readings].join(' · ');
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'right' ? (vi ? 'Gạt sang phải rồi thả tay. Đèn nào vẫn sáng?' : 'Slide right and let go. Which light stays on?')
      : stepId === 'restore' ? (vi ? 'Tắt rồi bật nguồn. Vị trí có đổi không?' : 'Cycle the power. Does the slider move?')
      : (vi ? 'Chọn bên trái, bật nguồn và lần theo đường từ chân chung.' : 'Select left, turn on power and trace the path from the common terminal.')}</p>
    <Stage viewBox={[0,0,340,262]} title={vi ? 'Công tắc trượt ba chân' : 'Three-terminal slide switch'}
      description={status} style={{ display: 'block', maxWidth: 500, margin: 'auto' }}>
      <Wire d="M170 236H18V12H170V18 M170 66V70 M170 118V128"
        flowSpeed={red + green > 0.01 ? 40 : 0} flowColor="var(--accent)" />
      <g onClick={() => onParametersChange({ power: !power })} style={{ cursor: 'pointer' }}>
        <rect x={140} y={15} width={70} height={52} fill="transparent" />
        <Battery x={170} y={42} rotation={270} />
      </g>
      <Resistor x={170} y={94} rotation={90} />
      <g fill="currentColor" fontSize={14}>
        <text x={193} y={47}>{power ? 3 : 0} V</text>
        <text x={193} y={99}>220 Ω</text>
        <text x={184} y={131}>{vi ? 'Chung' : 'Common'}</text>
      </g>
      {branches.map(({ x, contact, current, color, label }) => <g key={x}>
        <Wire d={`M${contact} 155H${x}V172 M${x} 220V236H170`}
          flowSpeed={current > 0.01 ? 40 : 0} flowColor="var(--accent)" />
        <LED x={x} y={196} rotation={90} glowColor={color} glow={current > 0.01 ? 0.9 : 0} />
        <text x={x} y={145} textAnchor="middle" fontSize={14} fill="currentColor">{label}</text>
      </g>)}
      <g onClick={slide} style={{ cursor: 'pointer' }}>
        <rect x={114} y={115} width={112} height={104} fill="transparent" />
        <path d={left ? 'M170 128L130 155' : 'M170 128L210 155'} stroke="var(--accent)" strokeWidth={4} />
        { [130,170,210].map(x => <circle key={x} cx={x} cy={x === 170 ? 128 : 155} r={4} fill="currentColor" />) }
        <rect x={125} y={175} width={90} height={32} rx={8} fill="var(--tint)" stroke="currentColor" />
        <rect x={left ? 129 : 171} y={179} width={40} height={24} rx={5} fill="var(--accent)" />
      </g>
    </Stage>
    <div style={{ textAlign: 'center' }}>
      <button type="button" onClick={slide} className="min-h-11 rounded-lg bg-[var(--tint)] px-4 py-2 text-[var(--accent)]">
        {left ? (vi ? 'Gạt sang phải' : 'Slide right') : (vi ? 'Gạt sang trái' : 'Slide left')}
      </button>
      <p aria-live="polite">{status}</p>
    </div>
    <figcaption style={{ color: 'var(--muted)' }}>{vi
      ? 'Chạm vào con trượt để đổi nhánh. Chạm vào pin để bật hoặc tắt nguồn.'
      : 'Tap the slider to change branches. Tap the battery to switch power.'}</figcaption>
  </figure>;
}
