'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createLoopModel, isWireCut } from '@htw/simulation-engine/models/closed-loop';
import { useSimulation } from '../../core/use-simulation';
import { LoopDiagram } from './diagram';
import { labels } from './labels';

const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';

export default function ClosedLoopView({ locale, parameters, stepId, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createLoopModel);
  const setParameters = session?.setParameters;
  const { voltage, closed, cut } = parameters;
  useEffect(() => {
    if (typeof voltage === 'number' && typeof closed === 'boolean' && isWireCut(cut)) {
      setParameters?.({ voltage, closed, cut });
    }
  }, [setParameters, voltage, closed, cut]);

  if (!session) return null;
  const state = session.state;
  const text = labels[locale];
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const volts = (value: number) => format.format(value) + ' V';
  const toggleSwitch = () => onParametersChange({ closed: !state.closed });
  const toggleWire = (wire: 'supply' | 'return') =>
    onParametersChange({ cut: state.cut === wire ? 'none' : wire });

  return (
    <figure style={{ margin: 0, color: 'var(--ink)' }}>
      <p>{text.steps[stepId as keyof typeof text.steps] ?? text.steps.close}</p>
      <LoopDiagram state={state} text={text} volts={volts}
        onSwitch={toggleSwitch} onWire={toggleWire} />
      {/* Keyboard and touch equivalents of the clickable parts in the diagram. */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBlock: 12 }}>
        <button type="button" className={button} onClick={toggleSwitch}>
          {state.closed ? text.openSwitch : text.closeSwitch}
        </button>
        <button type="button" className={button} onClick={() => toggleWire('supply')}>
          {state.cut === 'supply' ? text.joinSupply : text.cutSupply}
        </button>
        <button type="button" className={button} onClick={() => toggleWire('return')}>
          {state.cut === 'return' ? text.joinReturn : text.cutReturn}
        </button>
      </div>
      <div aria-live="polite" style={{ background: 'var(--tint)', padding: '1rem', borderRadius: 12 }}>
        <strong>{state.gaps.length ? text.openLoop : text.closedLoop}</strong>
        <dl style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem 1.5rem', margin: '0.5rem 0 0' }}>
          <div><dt>{text.current}</dt>
            <dd style={{ margin: 0, fontWeight: 700 }}>{format.format(state.current * 1000)} mA</dd></div>
          <div><dt>{text.gaps}</dt>
            <dd style={{ margin: 0, fontWeight: 700 }}>
              {state.gaps.map(gap => text[gap]).join(' + ') || text.none}</dd></div>
          {state.gaps.length > 0 && <div><dt>{text.gap}</dt>
            <dd style={{ margin: 0, fontWeight: 700 }}>
              {state.gapVoltage === null ? text.shared(volts(state.voltage)) : volts(state.gapVoltage)}</dd></div>}
        </dl>
      </div>
      <figcaption style={{ color: 'var(--muted)' }}>{text.note}</figcaption>
    </figure>
  );
}
