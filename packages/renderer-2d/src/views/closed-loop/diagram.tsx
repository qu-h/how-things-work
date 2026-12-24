import type { Gap, LoopState } from '@htw/simulation-engine/models/closed-loop';
import { Battery, Lamp, Switch, Wire } from '../../core/circuit';
import { Stage } from '../../core/stage';
import type { labels } from './labels';

interface LoopDiagramProps {
  readonly state: LoopState;
  readonly text: (typeof labels)['vi' | 'en'];
  readonly volts: (value: number) => string;
  readonly onSwitch: () => void;
  readonly onWire: (wire: 'supply' | 'return') => void;
}

// Centres of the three places where the loop can open.
const spots: Record<Gap, readonly [x: number, y: number]> = {
  supply: [120, 50], switch: [212, 50], return: [170, 170],
};

function CutEnds({ at: [x, y] }: { at: readonly [number, number] }) {
  return <g fill="none" stroke="var(--accent)" strokeWidth={3} strokeLinecap="round">
    <path d={`M${x - 14} ${y}l6 -7 M${x + 14} ${y}l-6 7`} />
    <circle cx={x} cy={y} r={20} strokeWidth={1.5} strokeDasharray="3 5" />
  </g>;
}

export function LoopDiagram({ state, text, volts, onSwitch, onWire }: LoopDiagramProps) {
  const { gaps, current, brightness, cut, closed } = state;
  // One path keeps the flow marks continuous around the loop; a cut leaves a hole in it.
  const supply = cut === 'supply' ? 'H106 M134 50' : '';
  const back = cut === 'return' ? 'H184 M156 170' : '';
  const loop = `M60 86V50${supply}H188 M236 50H290V86 M290 134V170${back}H60V134`;
  const status = gaps.length ? text.openLoop : text.closedLoop;
  const description = [volts(state.voltage), status, ...gaps.map(gap => text[gap])].join(', ');
  const hit = { fill: 'transparent', style: { cursor: 'pointer' } } as const;

  return (
    <Stage title={status} description={description} viewBox={[0, 0, 350, 216]}
      style={{ display: 'block', maxWidth: 540, margin: 'auto' }}>
      <Wire d={loop} stroke="var(--line)" strokeWidth={4} flowColor="var(--accent)"
        flowSpeed={current ? 12 + 60 * Math.sqrt(current) : 0} />
      <Battery x={60} y={110} rotation={90} />
      <Switch x={212} y={50} closed={closed} />
      <circle cx={290} cy={110} r={14 + 16 * brightness} fill="var(--htw-lamp-color, #fde68a)"
        opacity={brightness ? 0.25 + 0.45 * brightness : 0} />
      <Lamp x={290} y={110} rotation={90} lit={current > 0} />
      {cut !== 'none' && <CutEnds at={spots[cut]} />}
      <g fontSize={14} fill="currentColor" textAnchor="middle">
        <text x={42} y={102}>+</text>
        <text x={42} y={128}>−</text>
        <text x={84} y={118} textAnchor="start">{text.battery}</text>
        <text x={84} y={135} textAnchor="start">{volts(state.voltage)}</text>
        <text x={256} y={115} textAnchor="end">{text.lamp}</text>
        <text x={120} y={86}>{text.supply}</text>
        <text x={212} y={86}>{text.switch}</text>
        <text x={170} y={206}>{text.return}</text>
        {/* Only a single gap has a defined voltage; see the model. */}
        {gaps.map(gap => <text key={gap} x={spots[gap][0]} y={spots[gap][1] - 26}
          fontWeight={700} fill="var(--accent)">
          {state.gapVoltage === null ? '? V' : volts(state.gapVoltage)}
        </text>)}
      </g>
      <rect data-part="supply" x={92} y={26} width={56} height={48} {...hit} onClick={() => onWire('supply')} />
      <rect data-part="switch" x={184} y={26} width={56} height={48} {...hit} onClick={onSwitch} />
      <rect data-part="return" x={142} y={146} width={56} height={48} {...hit} onClick={() => onWire('return')} />
    </Stage>
  );
}
