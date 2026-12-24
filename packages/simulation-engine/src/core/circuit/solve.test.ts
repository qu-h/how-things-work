import { expect, it } from 'vitest';
import { solveCircuit, potentiometer, ntcResistance, ldrResistance, type CircuitElement } from './index';

const source = (volts = 5, a = 's'): CircuitElement => ({ kind: 'voltage', a, b: '0', id: a, volts });
const resistor = (id: string, a: string, b: string, ohms: number): CircuitElement =>
  ({ id, a, b, kind: 'resistor', ohms });
function run(elements: CircuitElement[], nodes = ['s', 'x']) {
  const r = solveCircuit({ ground: '0', nodes, elements });
  expect(r.converged).toBe(true);
  for (const node of [...nodes, '0']) {
    let sum = 0;
    for (const e of elements) {
      sum += r.currents[e.id]! * (Number(e.a === node) - Number(e.b === node));
      if ('base' in e) sum += r.baseCurrents[e.id]! * (Number(e.base === node) - Number(e.b === node));
    }
    expect(sum).toBeCloseTo(0, 8);
  }
  return r;
}

it('solves a loaded divider and balances signed power', () => {
  const r = run([source(9), resistor('a','s','x',1000), resistor('b','x','0',1000), resistor('c','x','0',1000)]);
  expect(r.voltages.x).toBeCloseTo(3);
  expect(r.currents.a).toBeCloseTo(0.006, 8);
  expect(Object.values(r.power).reduce((a,b) => a+b)).toBeCloseTo(0, 10);
});
it('handles ideal endpoints, current injection, switches and sensors', () => {
  for (const p of [0, 0.25, 1]) {
    expect(run([source(), ...potentiometer('pot','s','x','0',1000,p)]).voltages.x).toBeCloseTo(5*p);
  }
  for (const closed of [true,false]) {
    const r = run([source(), {kind:'switch',id:'sw',a:'s',b:'x',closed},
      {kind:'current',id:'i',a:'0',b:'x',amps:0.002},resistor('r','x','0',1000)]);
    expect(r.voltages.x).toBeCloseTo(closed ? 5 : 2);
  }
  expect(ntcResistance(25)).toBe(10000);
  expect(ntcResistance(50)).toBeCloseTo(3588,0);
  expect(ldrResistance(100)).toBeLessThan(ldrResistance(10));
  expect(() => ntcResistance(-273.15)).toThrow();
});
it('matches a red LED at 10 mA and blocks reverse bias', () => {
  const led = { kind:'led', color:'red', id:'d', a:'x', b:'0' } as const;
  const r = run([source(5.15),resistor('r','s','x',330),led]);
  expect(r.currents.d).toBeCloseTo(0.01,8);
  expect(r.voltages.x).toBeCloseTo(1.85,7);
  expect(Math.abs(run([source(-5),resistor('r','s','x',330),led]).currents.d!)).toBeLessThan(1e-9);
});
it('clamps a reverse zener and forward silicon junction', () => {
  const circuit = [source(10), resistor('r','s','x',490)];
  expect(run([...circuit,{ kind:'zener',id:'z',a:'0',b:'x',breakdown:5.1 }]).voltages.x).toBeCloseTo(5.11,2);
  expect(run([...circuit,{ kind:'diode',id:'d',a:'x',b:'0' }]).voltages.x).toBeCloseTo(0.75,2);
});
it('opens a DC capacitor and charges to 63.2% at one time constant', () => {
  const elements: CircuitElement[] = [source(),resistor('r','s','x',1000),{kind:'capacitor',id:'c',a:'x',b:'0',farads:1e-6}];
  expect(run(elements).currents.c).toBe(0);
  let c = 0;
  for (let i=0;i<1000;i++) {
    const r = solveCircuit({ground:'0', nodes:['s','x'], elements},{dt:1e-6, previous:{c}});
    expect(r.converged).toBe(true);
    c = r.voltages.x!;
  }
  expect(c/5).toBeCloseTo(0.632,3);
});
it.each(['npn','pnp'] as const)('models %s saturation and active gain', kind => {
  const sign = kind === 'npn' ? 1 : -1;
  for (const ohms of [1000,100000]) {
    const r = run([source(sign*5),resistor('load','s','x',330),resistor('drive','s','b',ohms),
      {kind,id:'q',a:'x',b:'0',base:'b'}],['s','x','b']);
    if (ohms === 1000) expect(sign*r.voltages.x!).toBeCloseTo(0.215,2);
    else expect(r.currents.q! / r.baseCurrents.q!).toBeCloseTo(100);
  }
});
it('follows within rails and compares in either direction', () => {
  const amp = { kind:'opamp',id:'amp',a:'x',b:'0',plus:'s',minus:'x',low:0,high:5,mode:'linear' } as const;
  for (const vin of [-1,2,7]) {
    expect(run([source(vin),amp]).voltages.x).toBeCloseTo(Math.min(5,Math.max(0,vin)),4);
    expect(run([source(vin),{...amp,minus:'0',mode:'comparator'}]).voltages.x).toBe(vin>0?5:0);
  }
});
it('flags floating nodes, contradictory sources and iteration exhaustion', () => {
  const net = {ground:'0',nodes:['s'],elements:[source()]};
  expect(solveCircuit({...net,elements:[]}).converged).toBe(false);
  expect(solveCircuit({...net,elements:[source(),{...source(3),id:'other'}]}).converged).toBe(false);
  expect(solveCircuit(net,{maxIterations:1}).converged).toBe(false);
});

it('tracks a non-inverting amplifier and a follower with a positive lower rail', () => {
  const amp = { kind:'opamp',id:'amp',a:'x',b:'0',plus:'s',minus:'x',low:1,high:5,mode:'linear' } as const;
  expect(run([source(2),amp]).voltages.x).toBeCloseTo(2,4);
  const r = run([source(1),{...amp,minus:'feedback'},resistor('rf','x','feedback',2000),
    resistor('rg','feedback','0',1000)],['s','feedback','x']);
  expect(r.voltages.x).toBeCloseTo(3,3);
});

it('limits collector current below the saturation knee and cuts off with no drive', () => {
  for (const [supply, base] of [[0.1,5],[5,0]] as const) {
    const r = run([source(supply),source(base,'base'),resistor('load','s','x',100),
      {kind:'npn',id:'q',a:'x',b:'0',base:'base'}],['s','x','base']);
    expect(Math.abs(r.currents.q!)).toBeLessThan(1e-12);
  }
});

it('discharges from the signed initial voltage and rejects a zero timestep', () => {
  const net = {ground:'0', nodes:['x'], elements:[
    resistor('r','x','0',1000),{kind:'capacitor',id:'c',a:'x',b:'0',farads:1e-6,initial:2},
  ]} as const;
  const r = solveCircuit(net,{dt:0.001});
  expect(r.voltages.x).toBeCloseTo(1);
  expect(r.currents.c).toBeCloseTo(-0.001,8);
  expect(() => solveCircuit(net,{dt:0})).toThrow();
});
