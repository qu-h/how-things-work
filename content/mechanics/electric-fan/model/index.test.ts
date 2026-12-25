import { expect, it } from 'vitest';
import { createFanModel, defaults, linkage, REDUCTION, SYNC_RPM, windings, type Parameters } from './index';
import { solveLinkage } from './linkage';

function run(parameters: Partial<Parameters>, seconds = 10, model = createFanModel()) {
  model.setParameters({ ...defaults, ...parameters });
  for (let i = 0; i < seconds * 60; i++) model.step(1 / 60);
  return model;
}

it('runs below the field speed, and slower on lower settings', () => {
  const [low, medium, high] = (['low', 'medium', 'high'] as const).map(speed => run({ speed }).state.rpm);
  expect(low).toBeLessThan(medium!);
  expect(medium).toBeLessThan(high!);
  expect(high).toBeLessThan(SYNC_RPM);
  expect([low, medium, high].map(rpm => Math.round(rpm! / 10) * 10)).toEqual([1020, 1180, 1300]);
});

it('cannot start without the capacitor but keeps a spinning rotor going', () => {
  const stuck = run({ capacitor: false });
  expect(stuck.state.rpm).toBe(0);
  expect(run({ capacitor: false }, 10, run({})).state.rpm).toBeGreaterThan(900);
  expect(run({ speed: 'off' }, 10, run({})).state.rpm).toBe(0);
});

it('adds two shifted currents into a steady field turning once per two cycles', () => {
  for (let i = 0; i < 12; i++) expect(windings(1, true, i).field).toBeCloseTo(1);
  expect(windings(1, true, 0.4).fieldAngle).toBeCloseTo(-0.2);
  expect(windings(1, false, Math.PI / 2).field).toBeCloseTo(0);
});

it('keeps the link rigid and sweeps evenly to both sides', () => {
  const angles = Array.from({ length: 360 }, (_, i) => {
    const { pin, anchor, headAngle } = solveLinkage(i * Math.PI / 180);
    expect(Math.hypot(pin.x - anchor.x, pin.z - anchor.z)).toBeCloseTo(linkage.coupler);
    return headAngle * 180 / Math.PI;
  });
  expect(Math.max(...angles)).toBeCloseTo(41.5, 0);
  expect(Math.min(...angles)).toBeCloseTo(-41.4, 0);
});

it('passes rotation on only while the clutch is engaged', () => {
  const model = run({}, 3);
  expect(model.state.crankAngle).toBeCloseTo(model.state.rotor / REDUCTION);
  const { headAngle, rotor } = model.state;
  run({ oscillate: false }, 1, model);
  expect(model.state.headAngle).toBe(headAngle);
  expect(model.state.rotor).toBeGreaterThan(rotor);
});

it('restores snapshots and rejects bad parameters atomically', () => {
  const model = run({}, 1);
  const saved = model.snapshot();
  expect(model.setParameters({ ...defaults, slowdown: 0 }).ok).toBe(false);
  expect(model.snapshot()).toEqual(saved);
  model.step(1);
  model.restore(saved);
  expect(model.snapshot()).toEqual(saved);
});
