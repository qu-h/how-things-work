'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createModel } from '../model';
import { Battery, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

export default function ReedView({ parameters, onParametersChange, locale, stepId }: LessonViewProps) {
  const session = useSimulation(createModel);
  const set = session?.setParameters;
  const { power, magnet } = parameters;
  useEffect(() => {
    if (typeof power === 'boolean' && typeof magnet === 'boolean') set?.({ power, magnet });
  }, [power, magnet, set]);
  if (!session) return null;
  const { mA, lit, parameters: p } = session.state;
  const t = (vi: string, en: string) => locale === 'vi' ? vi : en;
  const toggle = () => onParametersChange({ magnet: !p.magnet });
  const contact = p.magnet ? t('Tiếp điểm đóng', 'Contacts closed') : t('Tiếp điểm hở', 'Contacts open');
  const status = [contact, lit ? t('LED sáng', 'LED on') : t('LED tắt', 'LED off'),
    mA.toLocaleString(locale, { maximumFractionDigits: 2 }) + ' mA'].join(' · ');
  return <figure style={{ color: 'var(--ink)', margin: 0 }}>
    <p>{stepId === 'power' ? t('Tắt nguồn khi hai lá đang chạm nhau.', 'Turn off power with the reeds touching.')
      : stepId === 'near' ? t('Đưa nam châm lại gần và đọc dòng điện.', 'Bring the magnet close and read the current.')
      : t('Tìm khe hở giữa hai lá kim loại.', 'Find the gap between the metal reeds.')}</p>
    <Stage viewBox={[0, 0, 340, 210]} title={t('Công tắc từ', 'Reed switch')} description={status}
      style={{ maxWidth: 520, display: 'block', margin: 'auto' }}>
      <Wire d="M36 87V42H90 M208 42H233 M281 42H302V87 M302 135V186H36V135" />
      <Battery x={36} y={111} rotation={90} />
      <Resistor x={257} y={42} />
      <LED x={302} y={111} rotation={90} glow={lit ? 1 : 0} glowColor="#ed4545" />
      <rect x={90} y={25} width={118} height={34} rx={17} stroke="var(--accent)" fill="var(--tint)" />
      <path d={p.magnet ? 'M90 42H151 M148 42H208' : 'M90 42L151 35 M148 49L208 42'}
        fill="none" stroke="currentColor" strokeWidth={4} />
      <g transform={p.magnet ? 'translate(103 68)' : 'translate(103 143)'} onClick={toggle} style={{ cursor: 'pointer' }}>
        <rect width={92} height={30} fill="#2158a0" /><rect width={46} height={30} fill="#b52e36" />
        <text x={17} y={21} fill="white">N</text><text x={64} y={21} fill="white">S</text>
      </g>
      <g fill="currentColor" fontSize={14} textAnchor="middle">
        <text x={149} y={16}>{contact}</text><text x={257} y={23}>220 Ω</text>
        <text x={67} y={116}>{p.power ? 3 : 0} V</text><text x={256} y={116}>LED</text>
      </g>
    </Stage>
    <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3" onClick={toggle}>
      {p.magnet ? t('Đưa nam châm ra xa', 'Move magnet away') : t('Đưa nam châm lại gần', 'Bring magnet close')}
    </button>
    <figcaption aria-live="polite">{status}</figcaption>
  </figure>;
}
