import { PWM_PINS } from '@htw/simulation-engine';

type Locale = 'vi' | 'en';
const parts = {
  USB: ['Cổng USB cấp nguồn 5 V và truyền chương trình.', 'USB supplies 5 V and carries the sketch.'],
  ATmega328P: ['Vi điều khiển chạy chương trình ở 16 MHz.', 'The microcontroller runs the sketch at 16 MHz.'],
  'D0–D13': ['14 chân số. Dấu ~ chỉ sáu chân hỗ trợ PWM.', '14 digital pins. ~ marks the six PWM pins.'],
  'A0–A5': ['Sáu đầu vào tương tự, đọc 0–5 V thành 0–1023.', 'Six analog inputs map 0–5 V to 0–1023.'],
  '5V / GND': ['GND là mốc 0 V và đường về của dòng điện.', 'GND is the 0 V reference and current return.'],
  'L / D13': ['LED L sáng khi đầu ra D13 ở mức HIGH.', 'LED L lights when output D13 is HIGH.'],
  'VIN': ['Không dùng jack nguồn hay VIN trong bài này.', 'Leave the barrel jack and VIN unused here.'],
  RESET: ['Đặt lại để chạy lại setup().', 'Reset runs setup() again.'],
};
export type BoardPart = keyof typeof parts;
export function BoardExplorer({ locale, selected, select }: {
  locale: Locale; selected: BoardPart; select: (part: BoardPart) => void;
}) {
  return <>
    <div className="flex flex-wrap gap-2">
      {(Object.keys(parts) as BoardPart[]).map(part =>
        <button key={part} type="button" aria-pressed={selected === part} onClick={() => select(part)}
          className="min-h-11 rounded-lg bg-[var(--tint)] px-3 text-[var(--accent)] aria-pressed:underline">{part}</button>)}
    </div>
    <p aria-live="polite">{parts[selected][locale === 'vi' ? 0 : 1]}</p>
  </>;
}

export function UnoBoardSvg({ led, transfer = false, select, selected }: {
  led: boolean | null; transfer?: boolean; selected?: BoardPart; select?: (part: BoardPart) => void;
}) {
  function target(part: BoardPart) {
    return { onClick: () => select?.(part), cursor: select ? 'pointer' : 'default',
      fill: selected === part ? '#ffe18c' : 'white' };
  }
  return <svg viewBox="0 0 520 244" role="img" aria-label={led === null ? 'Uno R3' : `Uno R3 · D13 ${led ? 'HIGH' : 'LOW'}`}
    style={{ width: '100%', display: 'block' }} fontFamily="monospace" fontSize="14" textAnchor="middle">
    <rect x="17" y="5" width="495" height="234" rx="18" fill="#075870"/>
    <g {...target('D0–D13')}>
      {Array.from({ length: 14 }, (_, i) => 13 - i).map(pin =>
        <g key={pin} transform={`translate(${488 - pin * 29} 18)`}>
          <rect x="-13" y="-8" width="26" height="18" fill="#132432"/>
          <circle r="4" fill={pin === 13 && led ? '#ffce54' : '#91abb3'}/>
          <text y="27">{PWM_PINS.includes(pin) ? '~' : ''}{pin}</text>
        </g>)}
      <text x="308" y="67">DIGITAL · ~ PWM</text>
    </g>
    <g {...target('USB')}>
      <rect y="58" width="82" height="54" rx="5" fill="#b9ced7"/>
      <rect x="5" y="65" width="68" height="40" rx="3" fill="#263441"/>
      <text x="39" y="90">USB</text>
    </g>
    <g {...target('RESET')}><circle cx="58" cy="24" r="11" fill="#dc4945"/><text x="58" y="49">RESET</text></g>
    <g {...target('VIN')}><rect x="2" y="160" width="69" height="48" rx="6" fill="#142638"/>
      <text x="36" y="190">VIN</text></g>
    <text x="140" y="94" fill={transfer ? '#ffd65c' : '#b5d1d6'}>TX · RX</text>
    <g {...target('L / D13')}><circle cx="111" cy="129" r="11" stroke="#cee4e5" fill={led ? '#ffd257' : '#233944'}/>
      <text x="157" y="134">L D13</text></g>
    <text x="140" y="173" fontSize="20" fontWeight="bold" fill="white">UNO R3</text>
    <g {...target('ATmega328P')}>
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={239 + 16*i} y="97" width="7" height="72" fill="#adc6cb"/>)}
      <rect x="224" y="104" width="246" height="58" rx="6" fill="#162633"/>
      <text x="347" y="139" fontSize="18">ATmega328P</text>
    </g>
    {['3.3V','5V','GND','GND','VIN','A0','A1','A2','A3','A4','A5'].map((name, i) =>
      <g key={i} transform={`translate(${100 + i*39} 222)`} {...target(i >= 5 ? 'A0–A5' : name === 'VIN' ? 'VIN' : '5V / GND')}>
        <text y="-14">{name}</text><rect x="-17" y="-8" width="34" height="17" fill="#132432"/>
        <circle r="4" fill="#91abb3"/>
      </g>)}
  </svg>;
}
