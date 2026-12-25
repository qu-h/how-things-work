'use client';

import { useEffect, useState, type ReactNode } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import type { createControlModel } from '../model';
import { Battery, Resistor, Switch, Wire } from '@htw/renderer-2d/core/circuit';
import { LED, Potentiometer, Transistor } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { CurveChart } from '@htw/renderer-2d/core/curve-chart';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

export const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';
interface Props extends LessonViewProps {
  factory: typeof createControlModel;
  mode: 'control' | 'switch' | 'gain';
  setting: number;
  change?: () => void;
  children?: ReactNode;
}

export function Lab({ factory, mode, setting, change, children, locale, parameters, onParametersChange }: Props) {
  const session = useSimulation(factory);
  const set = session?.setParameters;
  const power = parameters.power !== false;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (set) setFailed(!set({ power, setting }).ok);
  }, [set, power, setting]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const fmt = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2 });
  const toggle = () => onParametersChange({ power: !power });
  const switching = mode === 'switch';
  const knob = mode === 'control';
  const max = knob ? 25 : 50;
  const status = !s.ib ? (vi ? 'Ngắt' : 'Cutoff') : s.saturated
    ? (vi ? 'Bão hòa' : 'Saturation') : (vi ? 'Khuếch đại' : 'Active');
  const reading = 'IB = ' + fmt(s.ib) + ' µA · IC = ' + fmt(s.ic) + ' mA';
  const rb = knob ? 100 : switching ? 47 : s.setting;
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    {failed && <p role="alert">{vi ? 'Không giải được mạch. Đang giữ số đo trước.' : 'No solution. Showing previous readings.'}</p>}
    <Stage viewBox={[0,0,350,212]} title={vi ? 'Mạch đèn dùng transistor NPN' : 'NPN LED circuit'}
      description={status + ' · ' + reading} style={{ maxWidth: 510, margin: 'auto', display: 'block' }}>
      <Wire d="M38 86V20H274V31 M274 79V85 M274 133V137 M274 185V197H38V134" />
      <Wire d="M92 20V161H107 M155 161H172 M220 161H238" />
      <circle cx={92} cy={20} r={3} fill="currentColor"/>
      <g onClick={toggle} style={{ cursor: 'pointer' }}>
        <rect x={10} y={80} width={56} height={60} fill="transparent"/>
        <Battery x={38} y={110} rotation={90}/>
      </g>
      <Resistor x={274} y={55} rotation={90}/>
      <LED x={274} y={109} rotation={90} glow={s.ic / s.limit} glowColor="#f43f5e"/>
      <Transistor x={262} y={161} kind="npn"/>
      <g onClick={change} style={{ cursor: change ? 'pointer' : undefined }}>
        <rect x={105} y={130} width={116} height={58} fill="transparent"/>
        {knob ? <><Potentiometer x={131} y={161}/><Wire d="M131 137H155V161"/></>
          : switching ? <Switch x={131} y={161} closed={!!s.setting}/> : <Wire d="M107 161H155"/>}
        <Resistor x={196} y={161}/>
      </g>
      <g fill="currentColor" fontSize={13} textAnchor="middle">
        <text x={38} y={66}>{s.power ? 3 : 0} V</text>
        <text x={316} y={60}>220 Ω</text><text x={318} y={114}>LED</text>
        <text x={288} y={142}>C</text><text x={233} y={151}>B</text><text x={288} y={188}>E</text>
        <text x={196} y={184}>{rb} kΩ</text>
        {knob && <text x={138} y={124}>{fmt((s.resistance! - 100000) / 1000)} kΩ</text>}
        <text x={170} y={60}>IC · {fmt(s.ic)} mA</text><text x={170} y={87}>IB · {fmt(s.ib)} µA</text>
      </g>
    </Stage>
    <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
      <button className={button} type="button" onClick={toggle}>{power
        ? (vi ? 'Tắt nguồn' : 'Power off') : (vi ? 'Bật nguồn' : 'Power on')}</button>
      {children}
    </div>
    <p aria-live="polite" style={{ textAlign: 'center' }}><strong>{status}</strong> · {reading}
      {s.ib > 0 && ' · IC/IB ≈ ' + fmt(s.ic * 1000 / s.ib)}</p>
    {!switching && <Stage viewBox={[0,0,320,132]} title={vi ? 'Dòng cực góp theo dòng cực gốc' : 'Collector vs base current'}
      description={reading} style={{ maxWidth: 420, display: 'block', margin: 'auto' }}>
      <CurveChart width={320} height={132} xLabel={'IB (0–' + max + ' µA)'} yLabel={'IC (0–' + fmt(s.limit) + ' mA)'}
        points={[[0,0],[s.knee,s.limit],[max,s.limit]]}/>
      <circle cx={8 + 304 * s.ib / max} cy={110 - 88 * s.ic / s.limit} r={5} fill="currentColor"/>
    </Stage>}
    <figcaption style={{ color: 'var(--muted)' }}>{switching
      ? (vi ? 'Nút nhấn điều khiển nhánh B. Đèn nằm ở nhánh C.' : 'The button controls B. The LED is in the C branch.')
      : (vi ? 'Chấm tròn là số đo hiện tại. Đoạn ngang biểu thị bão hòa.' : 'The dot marks the current reading. The flat section shows saturation.')}</figcaption>
  </figure>;
}
