'use client';

import { useEffect, useState } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createPolarityModel } from '../model';
import { Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED, Transistor } from '@htw/renderer-2d/core/components';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { Panel, button } from './panel';

export default function PolarityView(props: LessonViewProps) {
  const { parameters, locale, stepId, onParametersChange } = props;
  const [held, hold] = useState(false);
  const session = useSimulation(createPolarityModel);
  const set = session?.setParameters;
  const kind = parameters.kind === 'pnp' ? 'pnp' : 'npn';
  const pressed = held || parameters.pressed === true;
  const power = parameters.power !== false;
  useEffect(() => { set?.({ kind, pressed, power }); }, [kind, pressed, power, set]);
  if (!session) return null;
  const { reading, failed } = session.state;
  const vi = locale === 'vi';
  const high = kind === 'pnp';
  const base = reading?.base ?? 0;
  const direction = !base ? (vi ? 'Không có dòng cực gốc' : 'No base current')
    : base > 0 ? (vi ? 'Dòng đi vào B' : 'Current enters B') : (vi ? 'Dòng đi ra B' : 'Current leaves B');
  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const status = direction + ' · ' + fmt.format(base * 1e6) + ' µA · LED ' + fmt.format((reading?.led ?? 0) * 1000) + ' mA';
  const swap = () => onParametersChange({ kind: high ? 'npn' : 'pnp' });
  const y = high ? 58 : 170;
  const prompt = stepId === 'reverse' ? (vi ? 'Đổi sang PNP. Dòng qua B đổi chiều thế nào?' : 'Switch to PNP. Which way does base current flow?')
    : stepId === 'release' ? (vi ? 'Thả nút và xem dòng qua LED.' : 'Release and check LED current.')
    : (vi ? 'Chọn NPN rồi nhấn giữ. Tìm cực phát E.' : 'Select NPN and hold. Locate emitter E.');
  return <>
    <Panel {...props} title="NPN / PNP" prompt={prompt} status={status} hold={hold} failed={failed}>
      <Wire d={high ? 'M230 20V34 M230 82V90 M230 138V148 M230 196V208'
        : 'M230 20V32 M230 80V90 M230 138V146 M230 194V208'} />
      <Resistor x={230} y={high ? 172 : 56} rotation={90} />
      <LED x={230} y={114} rotation={90} glow={reading?.glow ?? 0} glowColor="#ef4444" />
      <g transform={high ? 'translate(0 116) scale(1 -1)' : undefined} onClick={swap} style={{ cursor: 'pointer' }}>
        <Transistor x={218} y={y} kind={kind} />
      </g>
      <Wire d={`M72 ${y}H106 M154 ${y}H194`} />
      <Resistor x={130} y={y} />
      <g fill="currentColor" fontSize={13}>
        <text x={215} y={15}>{power ? 3 : 0} V</text><text x={215} y={223}>0 V</text>
        <text x={257} y={high ? 177 : 61}>220 Ω</text><text x={108} y={y - 14}>10 kΩ</text>
        <text x={24} y={y + 5}>{power && (high !== pressed) ? 3 : 0} V</text>
        <text x={174} y={y - 9}>B</text><text x={244} y={y + (high ? -19 : 24)}>E</text>
        <text x={260} y={y + 4}>{kind.toUpperCase()}</text>
        <text x={164} y={y + 18} fill="var(--accent)">{base ? (high ? '←' : '→') : ''}</text>
      </g>
    </Panel>
    <button type="button" className={button} onClick={swap}>{vi ? 'Đổi sang' : 'Switch to'} {high ? 'NPN' : 'PNP'}</button>
  </>;
}
