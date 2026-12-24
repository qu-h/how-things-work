'use client';

import { useEffect, useState } from 'react';
import type { LessonViewProps } from '@htw/simulation-engine';
import { createModel, bandValue } from '@htw/simulation-engine/models/colour-code';
import { useSimulation } from '../../core/use-simulation';
const names = ["Đen|Black","Nâu|Brown","Đỏ|Red","Cam|Orange","Vàng|Yellow","Xanh lá|Green","Xanh lam|Blue","Tím|Violet","Xám|Grey","Trắng|White","Nhũ vàng|Gold","Nhũ bạc|Silver"];
const paints = ['#171717','#82472a','#df2525','#ff8714','#ffde19','#198649','#2365c4','#9249bd','#888','#fff','#c69e36','#c7ccd1'];
const prompts: Record<string, string[]> = {
  "digits": [
    "Tô đỏ hai chữ số đầu.",
    "Paint the first two digits red."
  ],
  "scale": [
    "Tạo 220 Ω bằng hệ số nhân.",
    "Make 220 Ω using the multiplier."
  ],
  "range": [
    "So sánh dung sai nhũ vàng và nâu.",
    "Compare gold and brown tolerances."
  ]
};
const button = 'min-h-11 rounded-lg bg-[var(--tint)] px-3 py-2 text-[var(--accent)]';

export default function View({ parameters, onParametersChange: change, stepId, locale }: LessonViewProps) {
  const session = useSimulation(createModel);
  const set = session?.setParameters;
  useEffect(() => { set?.(parameters); }, [parameters, set]);
  const [brush, select] = useState('first');
  if (!session) return null;
  const vi = locale === 'vi';
  const prompt = prompts[stepId]?.[vi ? 0 : 1];
  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 6 }).format;
  const { visible, digits, multiplier, tolerance, ohms, delta, target } = session.state;
  const active = visible.find(b => b.key === brush) ?? visible[0]!;
  const name = (i: number) => names[i]!.split('|')[vi ? 0 : 1];
  const role = (key: string, value: number) => key === 'mult' ? '×' + fmt(value)
    : key === 'tol' ? '±' + fmt(value) + '%' : String(value);
  return <figure style={{ margin: 0, color: 'var(--ink)' }}>
    <p>{prompt}</p>
    <div style={{ background: 'linear-gradient(transparent 47%, var(--muted) 47% 53%, transparent 53%)', padding:'12px 6%' }}>
      <div style={{ display:'flex', background:'#e4be88', borderRadius:24, padding:'0 7%', justifyContent:'space-between' }}>
        {visible.map(({key,index,value},i) => <button key={key} type="button"
          aria-label={[i+1,name(index),role(key,value)].join(' ')} aria-pressed={key===active.key}
          onClick={() => select(key)} style={{width:'17%', height:80, marginLeft:key==='tol'?'10%':0,
            background:paints[index], outline:key===active.key?'3px solid var(--accent)':undefined, outlineOffset:3}} />)}
      </div>
    </div>
    <p>{visible.map(b => name(b.index) + ' (' + role(b.key,b.value) + ')').join(' · ')}</p>
    <p>{vi ? 'Tô vạch số ' : 'Paint band '}{visible.indexOf(active)+1}</p>
    <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
      {paints.map((color,i) => {
        const value = bandValue(active.key,i);
        return value === undefined ? null : <button key={i} type="button" className={button}
          aria-pressed={active.index===i} onClick={() => change({[active.key]:'c'+i})}>
          <span style={{display:'inline-block',background:color,width:14,height:14,border:'1px solid currentColor',borderRadius:'50%'}} /> {name(i)} {role(active.key,value)}
        </button>;
      })}
    </div>
    <figcaption aria-live="polite">
      <strong>{digits} × {fmt(multiplier)} = {fmt(ohms)} Ω ±{fmt(tolerance)}%</strong>
      <p>{fmt(ohms-delta)} – {fmt(ohms+delta)} Ω</p>
      {target > 0 && <p>{target === ohms ? (vi ? 'Đã đạt' : 'Matched') : (vi ? 'Mục tiêu' : 'Target')} · {fmt(target)} Ω</p>}
    </figcaption>
  </figure>;
}
