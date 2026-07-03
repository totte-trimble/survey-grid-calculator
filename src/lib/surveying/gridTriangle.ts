import type { DistanceAngleResult } from "./types";

export function adjacentAndAngleToDistances(
  adjacentM: number,
  angleRadians: number,
): DistanceAngleResult {
  const opposite = adjacentM * Math.tan(angleRadians);
  const hypotenuse = adjacentM / Math.cos(angleRadians);
  return { opposite, hypotenuse };
}

export function twoDistancesToAngle(
  adjacentM: number,
  oppositeM: number,
): number {
  return Math.atan2(oppositeM, adjacentM);
}
