'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createModel } from '../model';
import { Battery, Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED, Transistor, LDR, Potentiometer } from '@htw/renderer-2d/core/components';
import { CurveChart } from '@htw/renderer-2d/core/curve-chart';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

export default function SensorView({ parameters, onParametersChange, locale, stepId }: LessonViewProps) {
  const session = useSimulation(createModel);
  const set = session?.setParameters;
  const { power, light, trim } = parameters;
  useEffect(() => {
    if (typeof power === 'boolean' && typeof light === 'number' && typeof trim === 'number') {
      set?.({ power, light, trim });
    }
  }, [power, light, trim, set]);
  const dim = () => onParametersChange({ light: Number(light) > 0 ? Math.max(0, Number(light) - 10) : 100 });
  if (!session) return null;
  const { parameters: p, base, unloaded, upper, lower, lit, mA, points } = session.state;
  const t = (vi: string, en: string) => locale === 'vi' ? vi : en;
  const fmt = (v: number) => v.toLocaleString(locale, { maximumFractionDigits: 3 });
  const status = [t('Ánh sáng ', 'Light ') + p.light + '%',
    lit ? t('LED sáng', 'LED on') : t('LED tắt', 'LED off'), fmt(mA) + ' mA'].join(' · ');
  const axis = t('Ánh sáng (%)', 'Light (%)');
  const voltage = t('Điện áp không tải', 'Unloaded voltage');
  const peak = Math.max(...points.map(([, value]) => value));
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'trim' ? t('Giữ ánh sáng cố định rồi tăng biến trở.', 'Keep light fixed and increase the trim.')
      : stepId === 'dark' ? t('Giảm ánh sáng cho tới khi đèn bật.', 'Dim the light until the LED turns on.')
      : t('So sánh hai nhánh chia áp.', 'Compare the two divider arms.')}</p>
    <Stage viewBox={[0, 0, 360, 350]} title={t('Mạch cảm biến', 'Sensor circuit')} description={status + ' · ' + voltage + ' ' + fmt(unloaded) + ' V'}
      style={{ maxWidth: 480, display: 'block', margin: 'auto' }}>
      <Wire d="M25 92V14H304V29 M304 77V87 M304 135V142 M304 190V222H25V140 M135 14V20 M135 124V170 M135 218V222 M135 166H268" />
      <Battery x={25} y={116} rotation={90} />
      <Resistor x={135} y={44} rotation={90} />
      <Wire d="M135 68V76 M159 100H168V124H135" />
      <Potentiometer x={135} y={100} rotation={90} />
      <LDR x={135} y={194} rotation={90} />
      <circle cx={135} cy={166} r={4} fill="var(--accent)" />
      <Resistor x={304} y={53} rotation={90} />
      <LED x={304} y={111} rotation={90} glow={lit ? Math.min(1, 0.3 + mA / 5) : 0} glowColor="#ed4545" />
      <Transistor x={292} y={166} kind="npn" />
      <g fill="currentColor" fontSize={14}>
        <text x={48} y={121}>{p.power ? 3 : 0} V</text>
        <text x={235} y={58}>220 Ω</text><text x={242} y={115}>LED</text>
        <text x={161} y={156}>{fmt(base)} V</text><text x={245} y={193}>NPN</text>
        <text x={154} y={49}>10 kΩ</text>
        <text x={181} y={96}>{p.trim} kΩ</text>
        <text x={165} y={201}>LDR</text>
      </g>
      <g transform="translate(12 232)">
        <CurveChart points={points} width={336} height={114} xLabel={axis} yLabel={voltage + ' (V)'} />
        <circle cx={8 + 320 * p.light / 100} cy={92 - 70 * unloaded / (peak || 1)}
          r={4} fill="var(--accent)" stroke="var(--surface)" />
      </g>
    </Stage>
    <button type="button" className="min-h-11 rounded-lg bg-[var(--tint)] px-3"
      onClick={dim}>
      {p.light ? t('Giảm ánh sáng', 'Dim lamp') : t('Bật sáng tối đa', 'Full brightness')}
    </button>
    <figcaption>
      <strong aria-live="polite">{status}</strong>
      <div>{t('Nhánh trên', 'Upper arm')} {fmt(upper / 1000)} kΩ · {t('Nhánh dưới', 'Lower arm')} {fmt(lower / 1000)} kΩ</div>
      <div>{voltage} {fmt(unloaded)} V · {t('Cực gốc', 'Base')} {fmt(base)} V</div>
    </figcaption>
  </figure>;
}
