import type {
  CalculationResult,
  LoadLevel,
  MassUnit,
  SurfaceType,
  VehicleType,
} from '../types/calculator';

const VEHICLE_TYPE_FACTORS: Record<VehicleType, number> = {
  pkw: 4.8,
  transporter: 2.42,
  lkw_klein: 1.35,
  lkw_gross: 1,
};

const LOAD_FACTORS: Record<LoadLevel, number> = {
  leer: 0.5,
  halb: 0.75,
  voll: 1,
};

const SURFACE_FRICTION_COEFFICIENTS: Record<SurfaceType, number> = {
  strasse: 25,
  kies: 1,
  rasen: 3,
};

/**
 * Estimates total vehicle mass in kg based on vehicle type, axle counts, and load level.
 */
export function calculateEstimatedMassKg(
  vehicleType: VehicleType,
  totalAxles: number,
  doubleAxles: number,
  loadLevel: LoadLevel
): number {
  const typeFactor = VEHICLE_TYPE_FACTORS[vehicleType];
  const loadFactor = LOAD_FACTORS[loadLevel];
  const singleAxles = totalAxles - doubleAxles * 2;

  return (
    ((singleAxles * 6000) / typeFactor + (doubleAxles * 12000) / typeFactor) *
    loadFactor
  );
}

/**
 * Converts a mass value in kg or t to kilograms.
 */
export function toKilograms(value: number, unit: MassUnit): number {
  return unit === 't' ? value * 1000 : value;
}

/**
 * Calculates the estimated required pulling force (Zugkraft) in metric tons.
 */
export function calculatePullingForce(params: {
  massKg: number;
  totalAxles: number;
  brakedAxles: number;
  surface: SurfaceType;
  slopePercent: number;
}): CalculationResult {
  const { massKg, totalAxles, brakedAxles, surface, slopePercent } = params;
  const friction = SURFACE_FRICTION_COEFFICIENTS[surface];

  const pullingForceTons =
    (massKg / friction +
      (massKg * slopePercent) / 60 +
      (massKg * brakedAxles) / totalAxles) /
    1000;

  const formattedForce =
    pullingForceTons < 1
      ? `${(pullingForceTons * 1000).toFixed(0)} kg`
      : `${pullingForceTons.toFixed(2)} t`;

  return {
    pullingForceTons,
    formattedForce,
    highSlopeWarning: slopePercent > 30,
  };
}
