'use client';

import type { LessonViewProps } from '@htw/simulation-engine';
import { createTwoWayModel } from '../model';
import { Wire } from '@htw/renderer-2d/core/circuit';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { controls, Panel, useSwitchInputs } from '../../and-or/view/panel';

export default function TwoWayView(props: LessonViewProps) {
  const session = useSimulation(createTwoWayModel);
  useSwitchInputs(props.parameters, session?.setParameters);
  if (!session) return null;
  const state = session.state;
  const vi = props.locale === 'vi';
  const { buttons, toggle, description } = controls(state, props, true);
  const prompts: Record<string, string> = {
    downstairs: vi ? 'Gạt S1 ở chân cầu thang. Đường dẫn đứt ở đâu?' : 'Flip S1 downstairs. Where is the break?',
    upstairs: vi ? 'Gạt S2 ở đầu trên. Dòng điện đi qua dây nào?' : 'Flip S2 upstairs. Which wire carries the current?',
    reverse: vi ? 'Thử gạt S2 trước rồi mới gạt S1.' : 'Try flipping S2 first, then S1.',
  };
  return <section style={{ color: 'var(--ink)' }}>
    <p>{prompts[props.stepId] ?? (vi ? 'Bật nguồn và chọn dây trên ở cả hai đầu.' : 'Enable power and select the upper wire at both ends.')}</p>
    {buttons}
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
      <Panel title={vi ? 'Đèn cầu thang' : 'Landing light'} vi={vi} description={description}
        reading={state.lamp} power={state.power} togglePower={() => toggle('power')}>
        <Wire d="M68 64H86 M222 64H240" />
        {[32, 96].map(y => <g key={y}>
          <Wire d={`M120 ${y}H188`} strokeWidth={3} flowColor="var(--accent)"
            flowSpeed={state.lamp.lit && state.s1 === (y === 96) ? 44 : 0} />
          <text x={154} y={y - 9} textAnchor="middle" fill="currentColor">
            {y === 32 ? (vi ? 'Trên' : 'Upper') : (vi ? 'Dưới' : 'Lower')}
          </text>
        </g>)}
        {(['s1', 's2'] as const).map(key => {
          const left = key === 's1';
          const pivot = left ? 86 : 222;
          const end = left ? 120 : 188;
          return <g key={key} onClick={() => toggle(key)} style={{ cursor: 'pointer' }}>
            <rect x={Math.min(pivot, end) - 10} y={15} width={54} height={96} fill="transparent" />
            <line x1={pivot} y1={64} x2={end} y2={state[key] ? 96 : 32} stroke="var(--accent)" strokeWidth={4} />
            <circle cx={pivot} cy={64} r={4} fill="currentColor" />
            {[32, 96].map(y => <circle key={y} cx={end} cy={y} r={4} fill="currentColor" />)}
            <text x={pivot} y={42} textAnchor="middle" fill="currentColor">{key.toUpperCase()}</text>
          </g>;
        })}
      </Panel>
    </div>
  </section>;
}
