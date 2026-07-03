import type { DistanceUnitSystem } from "./types";

/** US survey foot in meters (1200/3937 m). */
export const METERS_PER_US_SURVEY_FOOT = 1200 / 3937;
const INCHES_PER_FOOT = 12;

export function metersToMm(distanceM: number): number {
  return distanceM * 1000;
}

export function mmToMeters(distanceMm: number): number {
  return distanceMm / 1000;
}

export function usFeetToMeters(feet: number): number {
  return feet * METERS_PER_US_SURVEY_FOOT;
}

export function metersToUsFeet(distanceM: number): number {
  return distanceM / METERS_PER_US_SURVEY_FOOT;
}

export function inchesToMeters(inches: number): number {
  return usFeetToMeters(inches / INCHES_PER_FOOT);
}

export function metersToInches(distanceM: number): number {
  return metersToUsFeet(distanceM) * INCHES_PER_FOOT;
}

/** Decimal inch labels for chart Y-axis (matches result display). */
export function formatInchesChartDecimal(inches: number): string {
  return inches.toFixed(3);
}

export function primaryDistanceToMeters(
  value: number,
  unitSystem: DistanceUnitSystem,
): number {
  return unitSystem === "metric" ? value : usFeetToMeters(value);
}

export function offsetDistanceToMeters(
  value: number,
  unitSystem: DistanceUnitSystem,
): number {
  return unitSystem === "metric" ? mmToMeters(value) : inchesToMeters(value);
}

export function formatResultDistance(
  distanceM: number,
  unitSystem: DistanceUnitSystem,
): string {
  if (unitSystem === "metric") {
    return `${metersToMm(distanceM).toFixed(2)} mm`;
  }
  return `${metersToInches(distanceM).toFixed(3)} in`;
}

export function formatChartResultDistance(
  distanceM: number,
  unitSystem: DistanceUnitSystem,
): number {
  return unitSystem === "metric"
    ? metersToMm(distanceM)
    : metersToInches(distanceM);
}

export function chartMaxPrimaryDistance(
  reference: number,
  unitSystem: DistanceUnitSystem,
): number {
  const base = Math.max(reference, unitSystem === "metric" ? 100 : 100);
  return Math.ceil(base / 50) * 50 + 100;
}

export function primaryDistanceLabel(unitSystem: DistanceUnitSystem): string {
  return unitSystem === "metric" ? "m" : "ft";
}

export function offsetDistanceLabel(unitSystem: DistanceUnitSystem): string {
  return unitSystem === "metric" ? "mm" : "in";
}

export function chartXAxisLabel(unitSystem: DistanceUnitSystem): string {
  return unitSystem === "metric" ? "Distance (m)" : "Distance (ft)";
}

export function defaultPrimaryDistance(unitSystem: DistanceUnitSystem): string {
  return unitSystem === "metric" ? "100" : "100";
}
