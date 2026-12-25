/** Planar four-bar linkage seen from above, in the oscillating head's frame. Lengths in cm, angles in radians. */
export const linkage = { ground: 7.3, crank: 1.6, rocker: 2.5, coupler: 7.55 } as const;

export type Point = { readonly x: number; readonly z: number };

/** Positive angles turn +z towards +x, like a rotation about the vertical y axis. */
export function solveLinkage(crankAngle: number) {
  const { ground, crank, rocker, coupler } = linkage;
  const pin: Point = { x: crank * Math.sin(crankAngle), z: crank * Math.cos(crankAngle) - ground };
  const reach = Math.hypot(pin.x, pin.z);
  const cosine = (rocker ** 2 + reach ** 2 - coupler ** 2) / (2 * rocker * reach);
  // The anchor stands still on the neck. In the head's frame it appears to turn the opposite way.
  const headAngle = Math.atan2(pin.z, pin.x) + Math.acos(cosine);
  const anchor: Point = { x: rocker * Math.cos(headAngle), z: rocker * Math.sin(headAngle) };
  return { pin, anchor, headAngle };
}
