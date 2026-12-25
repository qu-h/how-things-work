'use client';

import { useEffect, useState } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createDarlingtonModel } from '../model';
import { Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED, Transistor } from '@htw/renderer-2d/core/components';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { Panel, button } from '../../npn-pnp/view/panel';

export default function DarlingtonView(props: LessonViewProps) {
  const { parameters, locale, stepId, onParametersChange } = props;
  const session = useSimulation(createDarlingtonModel);
  const [held, hold] = useState(false);
  const set = session?.setParameters;
  const pair = parameters.pair === 'two' ? 'two' : 'one';
  const pressed = held || parameters.pressed === true;
  const power = parameters.power !== false;
  useEffect(() => { set?.({ power, pair, pressed }); }, [set, power, pair, pressed]);
  if (!session) return null;
  const { reading, failed } = session.state;
  const two = pair === 'two';
  const vi = locale === 'vi';
  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  const led = reading?.led ?? 0;
  const light = led < 1e-6 ? (vi ? 'Tắt' : 'Off') : led < 0.001 ? (vi ? 'Sáng yếu' : 'Dim') : (vi ? 'Sáng mạnh' : 'Bright');
  const status = light + ' · B₁ ' + fmt.format((reading?.base ?? 0) * 1e6) + ' µA · LED ' + fmt.format(led * 1000) + ' mA';
  const swap = () => onParametersChange({ pair: two ? 'one' : 'two' });
  const prompt = stepId === 'pair' ? (vi ? 'Thêm Q₂ và so sánh dòng LED.' : 'Add Q₂ and compare LED current.')
    : stepId === 'release' ? (vi ? 'Ngừng tiếp xúc. Đèn còn sáng không?' : 'Release the pad. Does the light stay on?')
    : (vi ? 'Chạm và giữ với một transistor.' : 'Touch and hold with one transistor.');
  return <>
    <Panel {...props} touch hold={hold} prompt={prompt} title={vi ? 'Công tắc cảm ứng' : 'Touch switch'} status={status} failed={failed}>
      <Wire d="M134 38H160 M208 38H232 M280 38H300V84H174V102 M38 126H68 M116 126H138" />
      <Resistor x={184} y={38} />
      <LED x={256} y={38} glow={reading?.glow ?? 0} glowColor="#ef4444" />
      <Resistor x={92} y={126} />
      <g onClick={swap} style={{ cursor: 'pointer' }}><Transistor x={162} y={126} kind="npn" /></g>
      {two ? <>
        <Wire d="M174 150V170H234 M270 84V146 M270 194V208" />
        <circle cx={270} cy={84} r={3} fill="currentColor" />
        <Transistor x={258} y={170} kind="npn" />
      </> : <Wire d="M174 150V208" />}
      <g fill="currentColor" fontSize={13}>
        <text x={88} y={43}>{power ? fmt.format(4.5) : 0} V</text>
        <text x={164} y={19}>100 Ω</text><text x={244} y={17}>LED</text>
        <text x={3} y={130}>{power && pressed ? fmt.format(4.5) : 0} V</text>
        <text x={71} y={106}>10 MΩ</text><text x={192} y={130}>Q₁</text>
        {two && <><text x={288} y={174}>Q₂</text><text x={179} y={188}>E₁ → B₂</text></>}
        <text x={two ? 260 : 164} y={222}>0 V</text>
      </g>
    </Panel>
    <button className={button} type="button" onClick={swap}>{two ? (vi ? 'Bỏ Q₂' : 'Remove Q₂') : (vi ? 'Thêm Q₂' : 'Add Q₂')}</button>
  </>;
}
