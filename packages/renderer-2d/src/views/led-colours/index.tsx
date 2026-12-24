'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createColoursModel, colours } from '@htw/simulation-engine/models/led-colours';
import { useSimulation } from '../../core/use-simulation';
import { Diagram, button } from '../led-polarity/diagram';

const prompts: Record<string, [string, string]> = {
  red: ['Chọn màu đỏ ở 3 V và đọc dòng điện.', 'Read the current for red at 3 V.'],
  blue: ['Giữ 3 V và thử màu lam.', 'Keep 3 V and try blue.'],
  raise: ['Tăng lên 4,5 V. Điện áp trên điện trở tăng bao nhiêu?', 'Raise the supply to 4.5 V. How much does the resistor drop increase?'],
};

export default function ColoursView({ parameters, locale, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createColoursModel);
  const set = session?.setParameters;
  const { color, cells } = parameters;
  useEffect(() => {
    const selected = colours.find(c => c === color);
    if (selected && typeof cells === 'string') set?.({ color: selected, cells });
  }, [set, color, cells]);
  if (!session) return null;
  const { state } = session;
  const vi = locale === 'vi';
  const change = () => onParametersChange({ color: colours[(colours.indexOf(state.color) + 1) % colours.length]! });
  const supply = () => onParametersChange({ cells: state.volts === 3 ? 'three' : 'two' });
  const label = vi ? { red: 'Đỏ', orange: 'Cam', yellow: 'Vàng', green: 'Lục', blue: 'Lam', white: 'Trắng' }[state.color] : state.color;
  return <Diagram chart state={state} vi={vi} change={change} supply={supply} label={label}
    prompt={prompts[stepId]?.[vi ? 0 : 1] ?? ''}>
    <button className={button} type="button" onClick={change}>{vi ? 'Đổi màu LED' : 'Next colour'}</button>
    <button className={button} type="button" onClick={supply}>{vi ? 'Đổi điện áp' : 'Switch supply'}</button>
  </Diagram>;
}
