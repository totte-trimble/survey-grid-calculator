import type { AngleFormat } from "./types";

const GONS_PER_CIRCLE = 400;
const MILLIGONS_PER_GON = 1000;
const ARCSECONDS_PER_DEGREE = 3600;
const DEGREES_PER_GON = 360 / GONS_PER_CIRCLE;

const RAD_PER_MILLIGON = Math.PI / (GONS_PER_CIRCLE / 2 * MILLIGONS_PER_GON);
const RAD_PER_ARCSECOND = Math.PI / (180 * ARCSECONDS_PER_DEGREE);

export function milligonsToRadians(mgon: number): number {
  return mgon * RAD_PER_MILLIGON;
}

export function arcsecondsToRadians(arcseconds: number): number {
  return arcseconds * RAD_PER_ARCSECOND;
}

export function radiansToMilligons(radians: number): number {
  return (radians * GONS_PER_CIRCLE * MILLIGONS_PER_GON) / (2 * Math.PI);
}

export function radiansToArcseconds(radians: number): number {
  return (radians * 180 * ARCSECONDS_PER_DEGREE) / Math.PI;
}

export function milligonsToArcseconds(mgon: number): number {
  return mgon * DEGREES_PER_GON * ARCSECONDS_PER_DEGREE / MILLIGONS_PER_GON;
}

export function arcsecondsToMilligons(arcseconds: number): number {
  return arcseconds * MILLIGONS_PER_GON / (DEGREES_PER_GON * ARCSECONDS_PER_DEGREE);
}

export function angleToRadians(format: AngleFormat, value: number): number {
  return format === "mgon"
    ? milligonsToRadians(value)
    : arcsecondsToRadians(value);
}

export function formatMilligons(mgon: number): string {
  return `${mgon.toFixed(4)} mgon`;
}

export function formatArcseconds(arcseconds: number): string {
  return `${arcseconds.toFixed(4)}"`;
}

export function radiansToAngleLabel(
  radians: number,
  format: AngleFormat,
): string {
  return format === "mgon"
    ? formatMilligons(radiansToMilligons(radians))
    : formatArcseconds(radiansToArcseconds(radians));
}
