'use client';

import type { LessonViewProps } from '@htw/simulation-engine';
import { createAndOrModel } from '@htw/simulation-engine/models/and-or';
import { Switch, Wire } from '../../core/circuit';
import { useSimulation } from '../../core/use-simulation';
import { controls, Panel, useSwitchInputs } from './panel';

export default function AndOrView(props: LessonViewProps) {
  const session = useSimulation(createAndOrModel);
  useSwitchInputs(props.parameters, session?.setParameters);
  if (!session) return null;
  const state = session.state;
  const vi = props.locale === 'vi';
  const { toggle, buttons, description } = controls(state, props);
  const common = { vi, description, power: state.power, togglePower: () => toggle('power') };
  const contact = (key: 's1' | 's2', x: number, y: number) =>
    <g onClick={() => toggle(key)} style={{ cursor: 'pointer' }}>
      <rect x={x - 32} y={y - 32} width={64} height={50} fill="transparent" />
      <Switch x={x} y={y} closed={state[key]} />
      <text fill="currentColor" x={x} y={y - 16} textAnchor="middle">{key.toUpperCase()}</text>
    </g>;
  const prompts: Record<string, string> = {
    one: vi ? 'Chỉ đóng S1. Mạch nào có đường dẫn kín?' : 'Close only S1. Which loop is complete?',
    both: vi ? 'Đóng thêm S2. So sánh hai dòng điện.' : 'Close S2 as well. Compare the currents.',
    swap: vi ? 'Mở S1 và giữ S2 đóng. Đèn nào vẫn sáng?' : 'Open S1 and keep S2 closed. Which LED stays on?',
  };
  return <section style={{ color: 'var(--ink)' }}>
    <p>{prompts[props.stepId] ?? (vi ? 'Bật nguồn và mở cả hai công tắc.' : 'Turn power on and open both switches.')}</p>
    {buttons}
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, marginTop: 16 }}>
      <Panel {...common} title={vi ? 'AND · Nối tiếp' : 'AND · Series'} reading={state.series}>
        <Wire d="M68 64H88 M136 64H172 M220 64H240" />
        {contact('s1', 112, 64)}{contact('s2', 196, 64)}
      </Panel>
      <Panel {...common} title={vi ? 'OR · Song song' : 'OR · Parallel'} reading={state.parallel}>
        <Wire d="M68 64H98V36H130 M178 36H210V64H240 M98 64V102H130 M178 102H210V64" />
        {[98, 210].map(x => <circle key={x} cx={x} cy={64} r={4} fill="currentColor" />)}
        {contact('s1', 154, 36)}{contact('s2', 154, 102)}
      </Panel>
    </div>
  </section>;
}
