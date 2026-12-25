'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createHallModel, isMagnet } from '../model';
import { Battery, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

const prompts: Record<string, [string, string]> = {
  away: ['Đưa nam châm ra xa. Điện áp OUT bằng bao nhiêu?', 'Move the magnet away. What voltage do you read at OUT?'],
  south: ['Đưa cực Nam lại gần. Vì sao OUT giảm mà đèn sáng?', 'Bring the south pole close. Why does OUT fall as the LED lights?'],
  north: ['Lật nam châm tại chỗ. Đèn có còn sáng không?', 'Flip the magnet in place. Does the LED stay on?'],
  power: ['Giữ cực Nam ở gần rồi tắt nguồn.', 'Keep the south pole close and turn off the supply.'],
};
const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';

export default function HallView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createHallModel);
  const set = session?.setParameters;
  const { magnet, powered } = parameters;
  useEffect(() => {
    if (isMagnet(magnet) && typeof powered === 'boolean') set?.({ magnet, powered });
  }, [set, magnet, powered]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const position = (vi
    ? { away: 'Ở xa', south: 'Cực Nam ở gần', north: 'Cực Bắc ở gần' }
    : { away: 'Away', south: 'South close', north: 'North close' })[s.magnet];
  const next = () => onParametersChange({ magnet: s.magnet === 'away' ? 'south' : s.magnet === 'south' ? 'north' : 'away' });
  const toggle = () => onParametersChange({ powered: !s.powered });
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const output = s.voltage === null ? (vi ? 'Mất nguồn' : 'Unpowered') : 'OUT ' + format.format(s.voltage) + ' V';
  const light = s.lit ? (vi ? 'LED sáng' : 'LED on') : (vi ? 'LED tắt' : 'LED off');
  const reading = [position, output, light, format.format(s.current * 1000) + ' mA'].join(' · ');
  const north = s.magnet === 'north';
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{prompts[stepId]?.[vi ? 0 : 1]}</p>
    <Stage viewBox={[0, 0, 380, 252]} title={vi ? 'Công tắc Hall đơn cực' : 'Unipolar Hall switch'}
      description={reading} style={{ display: 'block', maxWidth: 570, margin: 'auto' }}>
      <Wire d="M34 136V92H338V100 M34 184V232H155V202 M108 92V142 M202 172H226V224H338V220 M338 148V172 M254 92V108 M254 156V224"
        strokeWidth={2.5} />
      {[108, 254].map(x => <circle key={x} cx={x} cy={92} r={4} fill="currentColor" />)}
      <circle cx={254} cy={224} r={4} fill="currentColor" />
      <g onClick={toggle} style={{ cursor: 'pointer' }}>
        <rect x={6} y={123} width={62} height={80} fill="transparent" />
        <Battery x={34} y={160} rotation={90} />
        <text x={34} y={122} fill="currentColor" textAnchor="middle">{s.powered ? '3 V' : '0 V'}</text>
      </g>
      <Resistor x={254} y={132} rotation={90} />
      <Resistor x={338} y={124} rotation={90} />
      <LED x={338} y={196} rotation={90} glow={s.lit ? 1 : 0} glowColor="#ef4444" />
      <g fill="currentColor" fontSize={13} textAnchor="middle">
        <text x={221} y={135}>10 kΩ</text><text x={303} y={128}>330 Ω</text>
        <text x={155} y={119}>{vi ? 'Mặt in' : 'Marked face'}</text>
      </g>
      <rect x={88} y={142} width={114} height={60} rx={8} stroke="currentColor" fill="var(--tint)" />
      <g fill="currentColor" fontSize={12} textAnchor="middle">
        <text x={108} y={157}>VCC</text><text x={155} y={197}>GND</text>
        <text x={185} y={176}>OUT</text><text x={125} y={179} fontWeight={700}>Hall</text>
      </g>
      <g transform={s.magnet === 'away' ? 'translate(44 6)' : 'translate(135 23)'}
        style={{ cursor: 'pointer' }} onClick={next}>
        <rect width={40} height={30} fill={north ? '#195697' : '#bc3434'} />
        <rect y={30} width={40} height={30} fill={north ? '#bc3434' : '#195697'} />
        <g fill="white" textAnchor="middle" fontWeight={700}>
          <text x={20} y={21}>{north ? 'S' : 'N'}</text><text x={20} y={51}>{north ? 'N' : 'S'}</text>
        </g>
        <text x={51} y={36} fill="currentColor" fontSize={14}>{position}</text>
      </g>
    </Stage>
    <div className="flex flex-wrap justify-center gap-2">
      <button className={button} type="button" onClick={next}>{vi ? 'Đổi vị trí nam châm' : 'Cycle magnet'}</button>
      <button className={button} type="button" onClick={toggle}>{s.powered
        ? (vi ? 'Tắt nguồn' : 'Power off') : (vi ? 'Bật nguồn' : 'Power on')}</button>
    </div>
    <p aria-live="polite"><strong>{reading}</strong></p>
    <figcaption style={{ color: 'var(--muted)' }}>{vi
      ? 'Chạm vào pin hoặc nam châm để thay đổi mạch. Dòng hiển thị là dòng qua LED.'
      : 'Tap the battery or magnet to change the circuit. The current reading is for the LED.'}</figcaption>
  </figure>;
}
