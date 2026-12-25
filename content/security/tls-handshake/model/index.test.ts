import { expect, it } from 'vitest';
import { createTlsModel } from './index';

it('orders the flights and changes traffic keys after client Finished', () => {
  const model = createTlsModel();
  const { messages } = model.state;
  expect(messages.map(m => m.label)).toEqual([
    'ClientHello + key_share', 'ServerHello + key_share', 'EncryptedExtensions',
    'Certificate', 'CertificateVerify', 'Finished', 'Finished', 'Application Data',
  ]);
  expect(messages.map(m => m.from)).toEqual([
    'client', 'server', 'server', 'server', 'server', 'server', 'client', 'client',
  ]);
  expect(messages.every(m => m.to !== m.from)).toBe(true);
  expect(messages.map(m => m.protection)).toEqual([
    'clear', 'clear', 'handshake', 'handshake', 'handshake', 'handshake', 'handshake', 'application',
  ]);
});

it('preserves position on edits, restores snapshots and resets with current options', () => {
  const m = createTlsModel();
  m.stepTo(7);
  const saved = m.snapshot();
  expect(m.state.roundTrips).toBeNull();
  m.setParameters({ protection: false, compare: true });
  expect(m.state.step).toBe(7);
  expect(m.state.messages.every(row => row.protection === null)).toBe(true);
  expect(m.state.roundTrips).toEqual({ tls13: 1, tls12: 2 });
  m.reset();
  expect(m.snapshot()).toEqual({ step: 0, protection: false, compare: true });
  m.restore(saved);
  expect(m.snapshot()).toEqual(saved);
  m.init({ protection: true, compare: true });
  expect(m.state.step).toBe(0);
});

it('rejects invalid positions and options atomically', () => {
  const m = createTlsModel();
  const before = m.snapshot();
  for (const step of [-1, 8, 1.5, NaN, Infinity]) {
    expect(() => m.stepTo(step)).toThrow(RangeError);
  }
  const bad = { protection: true, compare: 1 as unknown as boolean };
  expect(m.setParameters(bad).ok).toBe(false);
  expect(() => m.restore({ ...bad, step: 1 })).toThrow();
  expect(m.snapshot()).toEqual(before);
});
