'use client';

import { useEffect, useState } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createInverterModel } from '../model';
import { Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED, Transistor } from '@htw/renderer-2d/core/components';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { Panel } from '../../npn-pnp/view/panel';

export default function InverterView(props: LessonViewProps) {
  const { parameters, locale, stepId } = props;
  const [held, hold] = useState(false);
  const session = useSimulation(createInverterModel);
  const set = session?.setParameters;
  const power = parameters.power !== false;
  const pressed = held || parameters.pressed === true;
  useEffect(() => { set?.({ power, pressed }); }, [set, power, pressed]);
  if (!session) return null;
  const { reading, failed } = session.state;
  const vi = locale === 'vi';
  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const lit = (reading?.led ?? 0) > 0.0001;
  const logic = power ? (pressed ? '1' : '0') + ' → ' + Number(lit) : (vi ? 'Mất nguồn' : 'Unpowered');
  const status = logic + ' · LED ' + fmt.format((reading?.led ?? 0) * 1000)
    + ' mA · NPN ' + fmt.format((reading?.collector ?? 0) * 1000) + ' mA';
  const prompt = stepId === 'press' ? (vi ? 'Nhấn giữ. Dòng chuyển sang nhánh nào?' : 'Hold the button. Which branch carries current now?')
    : stepId === 'release' ? (vi ? 'Thả nút và đọc điện áp đầu ra.' : 'Release and read the output voltage.')
    : (vi ? 'Bật nguồn và quan sát LED khi chưa nhấn.' : 'Power on and observe the LED before pressing.');
  return <Panel {...props} title={vi ? 'Mạch đảo dùng NPN' : 'NPN inverter'} hold={hold}
    status={status} failed={failed} prompt={prompt}>
    <Wire d="M188 20V28 M188 76V86H288 M38 140H68 M116 140H152 M188 192H288" />
    <Wire d="M188 86V116 M188 164V192" stroke={power && !lit ? 'var(--accent)' : 'currentColor'} />
    <Wire d="M288 86V116 M288 164V192" stroke={lit ? 'var(--accent)' : 'currentColor'} />
    <Resistor x={188} y={52} rotation={90} />
    <Resistor x={92} y={140} />
    <Transistor x={176} y={140} kind="npn" />
    <LED x={288} y={140} rotation={90} glow={reading?.glow ?? 0} glowColor="#ef4444" />
    <g fill="currentColor" fontSize={14}>
      <circle cx={188} cy={86} r={3} />
      <text x={178} y={15}>{power ? 3 : 0} V</text><text x={210} y={57}>220 Ω</text>
      <text x={226} y={106}>{fmt.format(reading?.output ?? 0)} V</text>
      <text x={8} y={145}>{power && pressed ? 3 : 0} V</text><text x={69} y={125}>10 kΩ</text>
      <text x={208} y={145}>NPN</text><text x={178} y={212}>0 V</text>
      <text x={30} y={61} fontWeight={700}>{logic}</text>
    </g>
  </Panel>;
}
