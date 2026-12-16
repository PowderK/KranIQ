export type MassMethod = 'direct' | 'estimate';
export type MassUnit = 'kg' | 't';
export type VehicleType = 'pkw' | 'transporter' | 'lkw_klein' | 'lkw_gross';
export type LoadLevel = 'leer' | 'halb' | 'voll';
export type SurfaceType = 'strasse' | 'kies' | 'rasen';

export type StepId =
  | 'landing'
  | 'method'
  | 'directMass'
  | 'directAxles'
  | 'vehicleType'
  | 'totalAxles'
  | 'doubleAxles'
  | 'loadLevel'
  | 'brakedAxles'
  | 'surface'
  | 'slope'
  | 'result';

export interface CalculatorState {
  massMethod: MassMethod | null;
  massValue: string;
  massUnit: MassUnit | null;
  vehicleType: VehicleType | null;
  totalAxles: number | null;
  doubleAxles: number | null;
  loadLevel: LoadLevel | null;
  brakedAxles: number | null;
  surface: SurfaceType | null;
  slope: number | null;
}

export interface CalculationResult {
  pullingForceTons: number;
  formattedForce: string;
  highSlopeWarning: boolean;
}
