'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createPullupModel } from '../model';
import { Resistor, Switch, Wire } from '@htw/renderer-2d/core/circuit';
import { LED } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';

export default function PullupView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createPullupModel);
  const set = session?.setParameters;
  const { pull, pressed } = parameters;
  useEffect(() => {
    if ((pull === 'up' || pull === 'down' || pull === 'none') && typeof pressed === 'boolean') set?.({ pull, pressed });
  }, [set, pull, pressed]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format;
  const up = s.pull === 'up';
  const level = s.voltage === null ? (vi ? 'Đầu vào thả nổi' : 'Floating input')
    : s.lit ? (vi ? 'Mức cao · 3 V' : 'High · 3 V') : (vi ? 'Mức thấp · 0 V' : 'Low · 0 V');
  const lamp = s.lit === null ? (vi ? 'LED chưa xác định' : 'LED unknown')
    : s.lit ? (vi ? 'LED sáng' : 'LED on') : (vi ? 'LED tắt' : 'LED off');
  const press = (value: boolean) => onParametersChange({ pressed: value });
  const prompt = stepId === 'up' ? (vi ? 'Chọn kéo lên. Đèn sáng khi nào?' : 'Select pull-up. When is the LED on?')
    : stepId === 'float' ? (vi ? 'Bỏ điện trở kéo rồi thả nút.' : 'Remove the pull resistor and release the button.')
    : (vi ? 'Chọn kéo xuống, nhấn giữ rồi thả nút.' : 'Select pull-down, hold the button, then release.');
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{prompt}</p>
    <Stage viewBox={[0, 0, 340, 230]} title={vi ? 'Cổng MOSFET điều khiển đèn' : 'MOSFET gate controlling an LED'}
      description={level + ' · ' + lamp} style={{ maxWidth: 520, display: 'block', margin: 'auto' }}>
      <Wire d={up ? 'M90 115V141 M90 189V211' : 'M90 19V41 M90 89V115'} />
      <Switch x={90} y={up ? 165 : 65} rotation={90} closed={s.pressed} />
      {s.pull !== 'none' && <>
        <Wire d={up ? 'M90 19V41 M90 89V115' : 'M90 115V141 M90 189V211'} />
        <Resistor x={90} y={up ? 65 : 165} rotation={90} />
      </>}
      <Wire d="M40 19H270V29 M270 77V83 M270 131V141 M270 189V211H40" />
      <Wire d="M90 115H192V165H237 M237 150V180" stroke="var(--accent)" />
      <circle cx={90} cy={115} r={4} fill="var(--accent)" />
      {s.lit === null ? <text x={270} y={172} textAnchor="middle" fill="currentColor" fontSize={22}>?</text>
        : <Switch x={270} y={165} rotation={90} closed={s.lit} />}
      <Resistor x={270} y={53} rotation={90} />
      <LED x={270} y={107} rotation={90} glow={s.lit ? 1 : 0} glowColor="#ef4444" />
      <g fill="currentColor" fontSize={13}>
        <text x={6} y={24}>3 V</text><text x={6} y={216}>0 V</text>
        <text x={12} y={up ? 170 : 70}>{vi ? 'Nút nhấn' : 'Button'}</text>
        {s.pull !== 'none' && <text x={20} y={up ? 70 : 170}>10 kΩ</text>}
        <text x={108} y={104}>{s.voltage === null ? '?' : format(s.voltage) + ' V'}</text>
        <text x={285} y={58}>220 Ω</text><text x={298} y={112}>LED</text>
        <text x={177} y={194}>MOSFET</text>
      </g>
    </Stage>
    <button className={button} type="button" aria-pressed={s.pressed} style={{ touchAction: 'none', userSelect: 'none' }}
      onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); press(true); }}
      onLostPointerCapture={() => press(false)} onPointerCancel={() => press(false)}
      onPointerUp={() => press(false)} onBlur={() => press(false)}
      onKeyDown={event => {
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          if (!event.repeat) press(true);
        }
      }}
      onKeyUp={event => { if (event.key === ' ' || event.key === 'Enter') press(false); }}>
      {vi ? 'Nhấn giữ' : 'Press and hold'}
    </button>
    <p aria-live="polite"><strong>{level} · {lamp}</strong><br />
      {vi ? 'Dòng qua điện trở kéo' : 'Pull current'} · {format(s.pullCurrent * 1000)} mA
      {s.ledCurrent !== null && <> · LED · {format(s.ledCurrent * 1000)} mA</>}
    </p>
    <figcaption>{vi ? 'Công tắc bên phải biểu diễn kênh dẫn của MOSFET. Dấu hỏi nghĩa là không thể dự đoán trạng thái.'
      : 'The right switch represents the MOSFET channel. A question mark means the state cannot be predicted.'}</figcaption>
  </figure>;
}
