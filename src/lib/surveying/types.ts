export type AngleFormat = "mgon" | "arcseconds";

export type CalculationMode =
  | "distance-angle-to-distance"
  | "two-distances-to-angle";

export type DistanceUnitSystem = "metric" | "us-survey";

export interface DistanceAngleResult {
  opposite: number;
  hypotenuse: number;
}

export interface PrecisionEntry {
  label: string;
  linearMm: number;
}
