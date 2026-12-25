'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createRgbModel, isGoal } from '../model';
import { Resistor, Wire } from '@htw/renderer-2d/core/circuit';
import { LED, Potentiometer } from '@htw/renderer-2d/core/components';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';

const labels = {
  red: ['Đỏ', 'Red', '#ff4747'], green: ['Xanh lá', 'Green', '#28d465'], blue: ['Xanh lam', 'Blue', '#4386ff'],
} as const;
const names = {
  free: ['Tự pha', 'Free mixing'], yellow: ['Vàng', 'Yellow'], cyan: ['Xanh lơ', 'Cyan'],
  magenta: ['Đỏ tía', 'Magenta'], white: ['Trắng', 'White'],
} as const;

export default function RgbView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createRgbModel);
  const set = session?.setParameters;
  const { red, green, blue, goal } = parameters;
  useEffect(() => {
    if (typeof red === 'number' && typeof green === 'number' && typeof blue === 'number' && isGoal(goal)) {
      set?.({ red, green, blue, goal });
    }
  }, [red, green, blue, goal, set]);
  if (!session) return null;
  const s = session.state;
  const vi = locale === 'vi';
  const lang = vi ? 0 : 1;
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const readings = s.branches.map(b => labels[b.color][lang] + ' ' + format.format(b.ma) + ' mA').join(' · ');
  const feedback = !s.target ? names.free[lang] : names[s.goal][lang] + ' · ' + (s.matched
    ? (vi ? 'Đã pha đúng!' : 'Match!') : (vi ? 'Chưa khớp' : 'Keep mixing'));
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{stepId === 'white' ? (vi ? 'So sánh ba dòng điện khi pha trắng.' : 'Compare the currents when mixing white.')
      : (vi ? 'Chạm tên kênh để chuyển giữa 0% và 100%. Dùng thanh trượt để chỉnh từng mức.'
        : 'Tap a channel name to switch between 0% and 100%. Use the sliders for finer control.')}</p>
    <Stage title={vi ? 'LED RGB chung catốt' : 'Common-cathode RGB LED'} description={readings + ' · ' + s.hex}
      viewBox={[0, 0, 360, 246]} style={{ maxWidth: 560, margin: 'auto' }}>
      {s.branches.map(({ color, level, ohms }, i) => <g key={color} transform={'translate(0 ' + (44 + i * 78) + ')'}>
        <Wire d="M46 -24V-31H16 M46 24V31H222V0H204 M70 0H91 M139 0H156" />
        <Potentiometer x={46} y={0} rotation={90} />
        <Resistor x={115} y={0} />
        <LED x={180} y={0} glow={level / 255} glowColor={labels[color][2]} />
        <g fill="currentColor" fontSize={13} textAnchor="middle">
          <text x={17} y={-12}>5 V</text><text x={78} y={-13}>{s[color]}%</text>
          <text x={115} y={20}>{ohms} Ω</text><text x={180} y={23}>{color[0]!.toUpperCase()} {level}</text>
        </g>
      </g>)}
      <Wire d="M222 44V231H242" />
      <text x={247} y={236} fill="currentColor" fontSize={14}>0 V</text>
      <circle cx={293} cy={90} r={49} stroke="currentColor" fill={s.hex} />
      <text x={293} y={163} textAnchor="middle" fontWeight={700} fill="currentColor">{s.hex}</text>
      {s.target && <g><circle cx={255} cy={193} r={12} fill={s.target} stroke="currentColor" />
        <text x={274} y={198} fontSize={13} fill="currentColor">{names[s.goal][lang]}</text></g>}
    </Stage>
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
      {s.branches.map(({ color }) => <button type="button" key={color}
        className="min-h-11 rounded-lg bg-[var(--tint)] px-3 text-[var(--accent)]"
        onClick={() => onParametersChange({ [color]: s[color] === 100 ? 0 : 100 })}>
        {labels[color][lang]} · {s[color]}%
      </button>)}
    </div>
    <figcaption aria-live="polite"><strong>{feedback} · {s.hex}</strong><br />{readings}</figcaption>
  </figure>;
}
