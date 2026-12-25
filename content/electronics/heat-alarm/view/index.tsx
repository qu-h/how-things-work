'use client';

import { useEffect, useState } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createModel } from '../model';
import { Battery, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED, Transistor, Thermistor } from '@htw/renderer-2d/core/components';
import { CurveChart } from '@htw/renderer-2d/core/curve-chart';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

export default function SensorView({ parameters, onParametersChange, locale, stepId }: LessonViewProps) {
  const session = useSimulation(createModel);
  const set = session?.setParameters;
  const { power, temperature } = parameters;
  useEffect(() => {
    if (typeof power === 'boolean' && typeof temperature === 'number') {
      set?.({ power, temperature });
    }
  }, [power, temperature, set]);
  const [mode, setMode] = useState<'hold' | 'cool' | 'idle'>('idle');
  useEffect(() => {
    if (typeof temperature !== 'number' || mode === 'idle') return;
    if (mode === 'hold' && temperature >= 35) return;
    if (mode === 'cool' && temperature <= 20) {
      setMode('idle');
      return;
    }
    const timer = setTimeout(() => onParametersChange({ temperature: temperature + (mode === 'hold' ? 1 : -1) }), 250);
    return () => clearTimeout(timer);
  }, [temperature, mode, onParametersChange]);
  if (!session) return null;
  const { parameters: p, base, unloaded, upper, lower, lit, mA, points } = session.state;
  const t = (vi: string, en: string) => locale === 'vi' ? vi : en;
  const fmt = (v: number) => v.toLocaleString(locale, { maximumFractionDigits: 3 });
  const status = [p.temperature + ' °C',
    lit ? t('LED sáng', 'LED on') : t('LED tắt', 'LED off'), fmt(mA) + ' mA'].join(' · ');
  const axis = t('Nhiệt độ (°C)', 'Temperature (°C)');
  const voltage = t('Điện áp không tải', 'Unloaded voltage');
  const peak = Math.max(...points.map(([, value]) => value));
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'warm' ? t('Giữ nút và tìm lúc đèn sáng.', 'Hold the button and find when the LED lights.')
      : stepId === 'cool' ? t('Thả nút và theo dõi điện trở.', 'Release and watch the resistance.')
      : t('Đọc điện áp ở 20 °C.', 'Read the voltage at 20 °C.')}</p>
    <Stage viewBox={[0, 0, 360, 350]} title={t('Mạch cảm biến', 'Sensor circuit')} description={status + ' · ' + voltage + ' ' + fmt(unloaded) + ' V'}
      style={{ maxWidth: 480, display: 'block', margin: 'auto' }}>
      <Wire d="M25 92V14H304V29 M304 77V87 M304 135V142 M304 190V222H25V140 M135 14V48 M135 96V170 M135 218V222 M135 166H268" />
      <Battery x={25} y={116} rotation={90} />
      <Thermistor x={135} y={72} rotation={90} />
      <Resistor x={135} y={194} rotation={90} />
      <circle cx={135} cy={166} r={4} fill="var(--accent)" />
      <Resistor x={304} y={53} rotation={90} />
      <LED x={304} y={111} rotation={90} glow={lit ? Math.min(1, 0.3 + mA / 5) : 0} glowColor="#ed4545" />
      <Transistor x={292} y={166} kind="npn" />
      <g fill="currentColor" fontSize={14}>
        <text x={48} y={121}>{p.power ? 3 : 0} V</text>
        <text x={235} y={58}>220 Ω</text><text x={242} y={115}>LED</text>
        <text x={161} y={156}>{fmt(base)} V</text><text x={245} y={193}>NPN</text>
        <text x={155} y={73}>NTC</text>
        <text x={165} y={201}>2400 Ω</text>
      </g>
      <g transform="translate(12 232)">
        <CurveChart points={points} width={336} height={114} xLabel={axis} yLabel={voltage + ' (V)'} />
        <circle cx={8 + 320 * p.temperature / 35} cy={92 - 70 * unloaded / (peak || 1)}
          r={4} fill="var(--accent)" stroke="var(--surface)" />
      </g>
    </Stage>
    <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3"
      style={{ touchAction: 'none', userSelect: 'none' }}
      onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setMode('hold'); }}
      onLostPointerCapture={() => setMode('cool')}
      onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') setMode('hold'); }}
      onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') setMode('cool'); }}
      onBlur={() => setMode('cool')}>
      {t('Nhấn giữ để làm ấm', 'Hold to warm')}
    </button>
    <figcaption>
      <strong aria-live="polite">{status}</strong>
      <div>{t('Nhánh trên', 'Upper arm')} {fmt(upper / 1000)} kΩ · {t('Nhánh dưới', 'Lower arm')} {fmt(lower / 1000)} kΩ</div>
      <div>{voltage} {fmt(unloaded)} V · {t('Cực gốc', 'Base')} {fmt(base)} V</div>
    </figcaption>
  </figure>;
}
