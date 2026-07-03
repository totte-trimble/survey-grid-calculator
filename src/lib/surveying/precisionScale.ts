import type { AngleFormat, PrecisionEntry } from "./types";

const ARC_SECOND_RAD = Math.PI / (180 * 3600);
const ARC_MINUTE_RAD = Math.PI / (180 * 60);
const ONE_DEGREE_RAD = Math.PI / 180;
const MILLIGON_RAD = Math.PI / (200 * 1000);
const CENTIGON_RAD = Math.PI / (200 * 100);
const ONE_GON_RAD = Math.PI / 200;

function linearMmAtDistance(distanceM: number, angleRadians: number): number {
  return distanceM * angleRadians * 1000;
}

export function getPrecisionScale(
  distanceM: number,
  angleFormat: AngleFormat,
): PrecisionEntry[] {
  if (distanceM <= 0) {
    return [];
  }

  if (angleFormat === "arcseconds") {
    return [
      {
        label: "1\u2033",
        linearMm: linearMmAtDistance(distanceM, ARC_SECOND_RAD),
      },
      {
        label: "1\u2032",
        linearMm: linearMmAtDistance(distanceM, ARC_MINUTE_RAD),
      },
      {
        label: "1\u00B0",
        linearMm: linearMmAtDistance(distanceM, ONE_DEGREE_RAD),
      },
    ];
  }

  return [
    {
      label: "1 mgon",
      linearMm: linearMmAtDistance(distanceM, MILLIGON_RAD),
    },
    {
      label: "1 cgon",
      linearMm: linearMmAtDistance(distanceM, CENTIGON_RAD),
    },
    {
      label: "1 gon",
      linearMm: linearMmAtDistance(distanceM, ONE_GON_RAD),
    },
  ];
}

export function formatLinearMm(mm: number): string {
  if (mm < 0.01) {
    return mm.toExponential(2);
  }
  if (mm < 10) {
    return mm.toFixed(2);
  }
  if (mm < 1000) {
    return mm.toFixed(1);
  }
  return mm.toFixed(0);
}
