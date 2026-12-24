'use client';

import { useEffect } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createCodeModel } from '@htw/simulation-engine/models/cap-code';
import { Stage } from '../../core/stage';
import { useSimulation } from '../../core/use-simulation';

export default function CodeView({ locale, parameters, onParametersChange }: LessonViewProps) {
  const session = useSimulation(createCodeModel);
  const set = session?.setParameters;
  const { d1, d2, zeros } = parameters;
  useEffect(() => {
    if (typeof d1 === 'number' && typeof d2 === 'number' && typeof zeros === 'number') {
      set?.({ d1, d2, zeros });
    }
  }, [d1, d2, zeros, set]);
  if (!session) return null;
  const vi = locale === 'vi';
  const p = session.state;
  const f = new Intl.NumberFormat(locale, { maximumFractionDigits: 6 }).format;
  const result = f(p.pf) + ' pF = ' + f(p.nf) + ' nF = ' + f(p.uf) + ' µF';
  const stripe = vi ? 'Vạch dấu trừ nằm phía chân âm của tụ hóa.' : 'The minus stripe marks the negative lead of this electrolytic.';
  return <figure className="grid gap-3 text-center" style={{ margin: 0, color: 'var(--ink)' }}>
    <Stage viewBox={[0, 0, 360, 185]} style={{ maxWidth: 500, margin: 'auto' }}
      title={vi ? 'Tụ gốm và tụ hóa' : 'Ceramic and electrolytic capacitors'}
      description={p.code + ' · ' + result + '. ' + stripe}>
      <path d="M70 94V148 M110 94V148 M242 109V148 M288 109V140" stroke="currentColor" strokeWidth="4" />
      <g fill="var(--tint)" stroke="currentColor" strokeWidth="2">
        <circle cx="90" cy="70" r="53" />
        <rect x="212" y="19" width="103" height="102" rx="12" />
      </g>
      <rect x="278" y="20" width="21" height="100" fill="var(--accent)" />
      <path d="M282 45h13 M282 70h13 M282 95h13" stroke="var(--surface)" strokeWidth="3" />
      <g fill="currentColor" textAnchor="middle">
        <text x="90" y="81" fontSize="32" fontWeight="bold">{p.significant}<tspan fill="var(--accent)">{p.zeros}</tspan></text>
        <text x="245" y="74" fontSize="15">47 µF</text>
        <text x="305" y="147">−</text>
        <text x="90" y="174">{vi ? 'Tụ gốm' : 'Ceramic'}</text>
        <text x="265" y="174">{vi ? 'Tụ hóa' : 'Electrolytic'}</text>
      </g>
    </Stage>
    <output aria-live="polite">{p.significant} × 10<sup>{p.zeros}</sup> pF = {result}</output>
    <div className="flex flex-wrap justify-center gap-2">
      {['104', '473', '220', '105'].map(code => <button key={code} type="button"
        className="min-h-11 rounded-lg bg-[var(--tint)] px-4" aria-pressed={p.code === code}
        onClick={() => onParametersChange({ d1: Number(code[0]), d2: Number(code[1]), zeros: Number(code[2]) })}>
        {code}
      </button>)}
    </div>
    <figcaption>{stripe}</figcaption>
  </figure>;
}
