'use client';

import type { LessonViewProps } from '@htw/simulation-engine';
import { createLatchModel } from '../model';
import { Stage } from '@htw/renderer-2d/core/stage';
import { useSimulation } from '@htw/renderer-2d/core/use-simulation';
import { Wire } from '@htw/renderer-2d/core/circuit';

const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';

export default function LatchView({ locale }: LessonViewProps) {
  const session = useSimulation(createLatchModel);
  const vi = locale === 'vi';
  if (!session) return null;
  const { q, qBar, sBar, rBar, action, ma } = session.state;
  const status = action === 'hold' ? (vi ? 'Đang giữ' : 'Holding')
    : action === 'set' ? (vi ? 'Đang đặt' : 'Setting') : (vi ? 'Đang xóa' : 'Resetting');
  const release = () => session.setParameters({ action: 'hold' });
  const control = (command: 'set' | 'reset', label: string) => {
    const press = () => session.setParameters({ action: command });
    return <button type="button" className={button} aria-pressed={action === command}
      style={{ touchAction: 'none', userSelect: 'none' }}
      onPointerDown={event => {
        if (event.button !== 0 || !event.isPrimary) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        press();
      }}
      onLostPointerCapture={release} onBlur={release}
      onKeyDown={event => {
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          if (!event.repeat) press();
        }
      }}
      onKeyUp={event => { if (event.key === ' ' || event.key === 'Enter') release(); }}
      onClick={event => {
        if (event.detail === 0) { press(); release(); }
      }}>{label}</button>;
  };
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <Stage viewBox={[0,0,360,210]} title={vi ? 'Chốt NAND' : 'NAND latch'}
      description={status + ' · Q = ' + Number(q) + ' · Q̅ = ' + Number(qBar)}>
      <Wire d="M64 35H134 M64 175H134 M220 48H288 M220 162H288"/>
      <path d="M254 48V78L101 132V149H134" stroke={q ? 'var(--accent)' : 'currentColor'} strokeWidth={3} fill="none"/>
      <path d="M254 162V132L101 78V61H134" stroke={qBar ? 'var(--accent)' : 'currentColor'} strokeWidth={3} fill="none"/>
      <g fill="currentColor" fontSize={16} textAnchor="middle">
        {[48,162].map(y => <g key={y}>
          <circle cx={254} cy={y} r={4}/>
          <rect x={134} y={y-26} width={86} height={52} rx={14} fill="var(--tint)" stroke="currentColor"/>
          <text x={177} y={y+6}>NAND</text>
        </g>)}
        <text x={34} y={40}>S̅ = {+sBar}</text><text x={34} y={180}>R̅ = {+rBar}</text>
        <text x={318} y={53}>Q = {+q}</text><text x={318} y={167}>Q̅ = {+qBar}</text>
        <circle cx={318} cy={83} r={12} fill={ma > 1 ? 'var(--accent)' : 'none'} stroke="currentColor"/>
      </g>
    </Stage>
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      {control('set', vi ? 'Đặt' : 'Set')}{control('reset', vi ? 'Xóa' : 'Reset')}
      <strong aria-live="polite">{status} · Q = {+q} · LED {ma.toFixed(2)} mA</strong>
    </div>
    <figcaption>{vi ? 'Giữ một nút rồi thả. Đường có màu nhấn mang mức 1. Hai dây cắt nhau ở giữa không nối với nhau.'
      : 'Hold one button and release. The highlighted feedback carries 1. The crossing in the middle is not a junction.'}</figcaption>
  </figure>;
}
