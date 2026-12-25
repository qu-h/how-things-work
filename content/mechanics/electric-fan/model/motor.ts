export const MAINS_HZ = 50;
/** Four poles: the field makes one turn per two mains cycles. */
export const SYNC_RPM = 60 * MAINS_HZ / 2;

export const speeds = ['off', 'low', 'medium', 'high'] as const;
export type Speed = typeof speeds[number];

/** Illustrative winding voltage as a fraction of the mains voltage. */
export const drive: Record<Speed, number> = { off: 0, low: 0.5, medium: 0.7, high: 1 };

const STIFFNESS = 5.8;
/** Below this speed the pulsating field of a single winding cannot carry the rotor along. */
const PULL_RPM = 300;

/**
 * Motor torque ~ voltage² × slip, blade drag ~ speed². Their balance
 * k·s = (1 − s)² gives the slip s.
 */
export function steadyRpm(voltage: number, capacitor: boolean, rpm: number) {
  if (!voltage || (!capacitor && rpm < PULL_RPM)) return 0;
  const k = STIFFNESS * voltage ** 2 * (capacitor ? 1 : 0.5);
  const slip = (2 + k - Math.sqrt((2 + k) ** 2 - 4)) / 2;
  return SYNC_RPM * (1 - slip);
}

/** Winding currents, and the direction and strength of the field they add up to. */
export function windings(voltage: number, capacitor: boolean, phase: number) {
  const main = voltage * Math.cos(phase);
  // The capacitor makes the auxiliary current lead by a quarter cycle.
  const auxiliary = capacitor ? -voltage * Math.sin(phase) : 0;
  return { main, auxiliary, field: Math.hypot(main, auxiliary), fieldAngle: Math.atan2(auxiliary, main) / 2 };
}
