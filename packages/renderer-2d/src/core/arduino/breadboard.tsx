import { useId } from 'react';

export type BreadboardPart = 'LED' | 'button' | 'pot' | 'buzzer' | 'servo' | 'LDR' | 'sensor';

export function Breadboard({ part, pin, label, value = 0, color = '#ff5148', ohms = 220 }: {
  part: BreadboardPart; pin: string; label: string; value?: number; color?: string; ohms?: number;
}) {
  const id = useId();
  const amount = Math.max(0, Math.min(1, value));
  const powered = ['pot', 'servo', 'sensor', 'LDR'].includes(part);
  const ink = 'var(--ink)';
  return <svg viewBox="0 0 520 135" role="img" aria-label={label} style={{ width: '100%' }}
    fontSize="15" fontFamily="monospace" textAnchor="middle" fill={ink}>
    <defs><pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
      <circle cx="7" cy="7" r="1.8" fill="var(--line)"/>
    </pattern></defs>
    <rect x="3" y="3" width="514" height="129" rx="12" fill="var(--surface)" stroke="var(--line)"/>
    <rect x="66" y="10" width="384" height="114" fill={`url(#${id})`}/>
    <text x="36" y="77">{pin}</text><text x="483" y="77">GND</text>
    <path d={part === 'LDR' ? 'M59 72H197V99H319V72' : 'M59 72H260'} stroke="var(--accent)" strokeWidth="4" fill="none"/>
    {part === 'LDR' && <circle cx="319" cy="72" r="5" fill={ink}/>}
    <path d="M292 72H460" stroke={ink} strokeWidth="4"/>
    {powered && <><path d="M276 44V16H344" stroke="#d85743" strokeWidth="4" fill="none"/>
      <text x="367" y="22">5V</text></>}
    {part === 'LED' ? <>
      <rect x="116" y="60" width="83" height="24" rx="7" fill="#edcb92" stroke="#624933"/>
      {[132,146,160,184].map((x,i) => <rect key={x} x={x} y="60" width="5" height="24"
        fill={(ohms === 220 ? ['red','red','#854931'] : ['#854931','black',ohms === 1000 ? 'red' : '#e78520'])[i] ?? '#ac831d'}/>)}
      <text x="158" y="46">{ohms} Ω</text>
      <rect x="259" y="60" width="34" height="20" fill="var(--surface)"/>
      <path d="M260 72V50H292V72" stroke={ink} fill="none" strokeWidth="3"/>
      <path d="M252 56V39a24 24 0 0 1 48 0v17Z" fill="#263543" stroke={ink}/>
      <path d="M252 56V39a24 24 0 0 1 48 0v17Z" fill={color} opacity={Math.sqrt(amount)}/>
      <text x="245" y="96">+</text><text x="305" y="96">−</text>
    </> : <>
      <rect x="237" y="36" width="78" height="64" rx="9" fill="#22445a"/>
      {part === 'servo' || part === 'pot' ? <g transform={`rotate(${180*amount-90} 276 70)`}>
        <circle cx="276" cy="70" r="22" fill="#abc4d0"/><path d="M276 70V44" stroke="#122437" strokeWidth="6"/>
      </g> : part === 'LDR' ? <path d="M244 72l8 -12 10 24 10 -24 10 24 10 -24 10 12" stroke="#ffd791" strokeWidth="3" fill="none"/>
        : part === 'sensor' ? <><rect x="250" y="47" width="52" height="41" rx="6" fill="#abc4d0"/>
          {[259,270,281,292].map(x => <path key={x} d={`M${x} 53v29`} stroke="#22445a" strokeWidth="5"/>)}</>
        : <><circle cx="276" cy="68" r={part === 'button' && amount ? 14 : 21} fill={amount ? '#ffca52' : '#aac1ca'}/>
          {part === 'buzzer' && <circle cx="276" cy="68" r="6" fill="#142638"/>}</>}
      {part === 'LDR' && <><rect x="323" y="61" width="75" height="22" fill="#edcb92"/>
        <text x="360" y="52">{ohms} Ω</text></>}
    </>}
    <text x="276" y="120">{part}</text>
  </svg>;
}
