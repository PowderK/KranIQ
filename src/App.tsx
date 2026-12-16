import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  RotateCcw,
  Scale,
} from 'lucide-react';
import type {
  CalculationResult,
  CalculatorState,
  LoadLevel,
  MassMethod,
  MassUnit,
  StepId,
  SurfaceType,
  VehicleType,
} from './types/calculator';
import {
  calculateEstimatedMassKg,
  calculatePullingForce,
  toKilograms,
} from './utils/calculations';
import {
  LkwGrossIcon,
  LkwKleinIcon,
  LoadIcon,
  PkwIcon,
  SlopeIcon,
  SurfaceIcon,
  TransporterIcon,
} from './components/Icons';

const INITIAL_STATE: CalculatorState = {
  massMethod: null,
  massValue: '',
  massUnit: null,
  vehicleType: null,
  totalAxles: null,
  doubleAxles: null,
  loadLevel: null,
  brakedAxles: null,
  surface: null,
  slope: null,
};

const AXLE_COUNTS = [2, 3, 4, 5, 6, 7, 8];

const STEP_PROGRESS: Record<StepId, number> = {
  landing: 0,
  method: 15,
  directMass: 30,
  directAxles: 45,
  vehicleType: 25,
  totalAxles: 35,
  doubleAxles: 45,
  loadLevel: 55,
  brakedAxles: 70,
  surface: 85,
  slope: 95,
  result: 100,
};

const assetUrl = (filename: string) =>
  `${import.meta.env.BASE_URL}${filename}`;

const cardClass = (selected: boolean) =>
  `flex flex-col items-center justify-center gap-3 rounded-xl border-2 p-5 text-center font-semibold transition-all cursor-pointer active:scale-[0.98] ${
    selected
      ? 'border-red-500 bg-red-500/15 text-white shadow-lg shadow-red-500/10'
      : 'border-zinc-800 bg-zinc-900/80 text-zinc-200 hover:border-zinc-600 hover:bg-zinc-800/80'
  }`;

export function App() {
  const [step, setStep] = useState<StepId>('landing');
  const [history, setHistory] = useState<StepId[]>([]);
  const [state, setState] = useState<CalculatorState>(INITIAL_STATE);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationResult | null>(null);

  const navigateTo = (nextStep: StepId) => {
    setValidationError(null);
    setHistory((prev) => [...prev, step]);
    setStep(nextStep);
  };

  const goBack = () => {
    setValidationError(null);
    if (history.length === 0) {
      setStep('landing');
      return;
    }
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setStep(previous);
  };

  const resetCalculator = () => {
    setState(INITIAL_STATE);
    setHistory([]);
    setValidationError(null);
    setResult(null);
    setStep('landing');
  };

  const handleSelectMassMethod = (method: MassMethod) => {
    setState({ ...INITIAL_STATE, massMethod: method });
    setHistory(['method']);
    setValidationError(null);
    setStep(method === 'direct' ? 'directMass' : 'vehicleType');
  };

  const handleValidateDirectMass = () => {
    if (!state.massUnit) {
      setValidationError('Bitte wählen Sie eine Einheit (kg oder t) aus.');
      return;
    }
    const parsed = parseFloat(state.massValue);
    if (!state.massValue || Number.isNaN(parsed) || parsed <= 0) {
      setValidationError('Bitte geben Sie eine gültige Masse ein.');
      return;
    }
    navigateTo('directAxles');
  };

  const handleSelectDirectAxles = (axles: number) => {
    setState((prev) => ({ ...prev, totalAxles: axles }));
    navigateTo('brakedAxles');
  };

  const handleSelectVehicleType = (vehicleType: VehicleType) => {
    if (vehicleType === 'pkw' || vehicleType === 'transporter') {
      setState((prev) => ({
        ...prev,
        vehicleType,
        totalAxles: 2,
        doubleAxles: 0,
      }));
      navigateTo('loadLevel');
    } else if (vehicleType === 'lkw_klein') {
      setState((prev) => ({
        ...prev,
        vehicleType,
        totalAxles: 2,
        doubleAxles: 1,
      }));
      navigateTo('loadLevel');
    } else {
      setState((prev) => ({ ...prev, vehicleType }));
      navigateTo('totalAxles');
    }
  };

  const handleSelectTotalAxles = (totalAxles: number) => {
    setState((prev) => ({ ...prev, totalAxles, doubleAxles: null }));
    navigateTo('doubleAxles');
  };

  const handleSelectDoubleAxles = (doubleAxles: number) => {
    setState((prev) => ({ ...prev, doubleAxles }));
    navigateTo('loadLevel');
  };

  const handleSelectLoadLevel = (loadLevel: LoadLevel) => {
    if (
      !state.vehicleType ||
      state.totalAxles === null ||
      state.doubleAxles === null
    ) {
      return;
    }
    const estimatedMassKg = calculateEstimatedMassKg(
      state.vehicleType,
      state.totalAxles,
      state.doubleAxles,
      loadLevel
    );
    setState((prev) => ({
      ...prev,
      loadLevel,
      massValue: (estimatedMassKg / 1000).toFixed(2),
      massUnit: 't',
    }));
    navigateTo('brakedAxles');
  };

  const handleSelectBrakedAxles = (brakedAxles: number) => {
    setState((prev) => ({ ...prev, brakedAxles }));
    navigateTo('surface');
  };

  const handleSelectSurface = (surface: SurfaceType) => {
    setState((prev) => ({ ...prev, surface }));
    navigateTo('slope');
  };

  const handleSelectSlope = (slope: number) => {
    if (
      !state.massUnit ||
      state.totalAxles === null ||
      state.brakedAxles === null ||
      !state.surface
    ) {
      return;
    }
    const massKg = toKilograms(parseFloat(state.massValue), state.massUnit);
    const calcResult = calculatePullingForce({
      massKg,
      totalAxles: state.totalAxles,
      brakedAxles: state.brakedAxles,
      surface: state.surface,
      slopePercent: slope,
    });
    setState((prev) => ({ ...prev, slope }));
    setResult(calcResult);
    navigateTo('result');
  };

  if (step === 'landing') {
    return (
      <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-5 py-10 text-center">
        <img
          src={assetUrl('Logo_Zugkraftberechnung.png')}
          alt="Zugkraftberechnung Logo – Feuerwehr Hannover"
          className="mb-6 h-44 w-auto object-contain drop-shadow-xl"
        />
        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs font-medium text-zinc-400">
          Version 2.0 · Offline-fähig (PWA)
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Zugkraftberechnung
        </h1>
        <p className="mt-2 text-base text-zinc-400">
          Feuerwehr Hannover – Feuer- und Rettungswache 5
        </p>

        <div className="mt-6 rounded-xl border border-red-500/40 bg-red-950/25 p-4 text-left text-sm text-red-200">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
            <p>
              Hinweis: Bei den berechneten Werten handelt es sich um Schätzwerte
              zur groben Orientierung. Der Kranmaschinist trägt die volle
              Verantwortung für sein Handeln und muss die örtlichen
              Gegebenheiten sowie weitere Einflussfaktoren eigenständig
              bewerten.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setStep('method')}
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-4 text-lg font-semibold text-white shadow-lg shadow-red-600/25 transition hover:bg-red-500 active:scale-[0.99] sm:w-auto sm:min-w-64"
        >
          <Calculator className="h-5 w-5" />
          Berechnung starten
        </button>

        <footer className="mt-10 text-xs text-zinc-500">
          © 2024 Feuerwehr Hannover – Feuer- und Rettungswache 5 by Benjamin
          Kreitz
        </footer>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-dvh max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-5 flex items-center justify-between">
        <button
          type="button"
          onClick={resetCalculator}
          className="text-sm font-semibold text-zinc-400 transition hover:text-white"
        >
          KranIQ · Zugkraft
        </button>
        <span className="text-xs font-medium text-zinc-500">
          {STEP_PROGRESS[step]}%
        </span>
      </header>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 shadow-2xl backdrop-blur sm:p-7">
        {step !== 'result' && (
          <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-red-500 transition-all duration-300"
              style={{ width: `${STEP_PROGRESS[step]}%` }}
            />
          </div>
        )}

        {step === 'method' && (
          <div>
            <h1 className="mb-5 text-2xl font-bold text-white">
              Masse bestimmen
            </h1>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                className={cardClass(state.massMethod === 'direct')}
                onClick={() => handleSelectMassMethod('direct')}
              >
                <Scale className="h-9 w-9 text-red-400" />
                <span>Direkte Eingabe</span>
              </button>
              <button
                type="button"
                className={cardClass(state.massMethod === 'estimate')}
                onClick={() => handleSelectMassMethod('estimate')}
              >
                <Calculator className="h-9 w-9 text-red-400" />
                <span>Masse schätzen</span>
              </button>
            </div>
          </div>
        )}

        {step === 'directMass' && (
          <div>
            <h1 className="mb-5 text-2xl font-bold text-white">
              Masse eingeben
            </h1>
            <div className="space-y-3">
              <label
                htmlFor="masse"
                className="block text-sm font-medium text-zinc-300"
              >
                Gesamtmasse
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="masse"
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  placeholder="z. B. 12.5"
                  className="w-full rounded-xl border-2 border-zinc-700 bg-zinc-950 px-4 py-3.5 text-lg text-white placeholder-zinc-600 focus:border-red-500 focus:outline-none"
                  value={state.massValue}
                  onChange={(e) => {
                    setValidationError(null);
                    setState((prev) => ({
                      ...prev,
                      massValue: e.target.value,
                    }));
                  }}
                />
                <div className="grid grid-cols-2 gap-2 sm:w-40">
                  {(['kg', 't'] as MassUnit[]).map((unit) => (
                    <label
                      key={unit}
                      className={`flex cursor-pointer items-center justify-center rounded-xl border-2 py-3 font-semibold transition ${
                        state.massUnit === unit
                          ? 'border-red-500 bg-red-500/15 text-white'
                          : 'border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-500'
                      }`}
                    >
                      <input
                        type="radio"
                        name="unit"
                        value={unit}
                        className="sr-only"
                        checked={state.massUnit === unit}
                        onChange={() => {
                          setValidationError(null);
                          setState((prev) => ({ ...prev, massUnit: unit }));
                        }}
                      />
                      {unit}
                    </label>
                  ))}
                </div>
              </div>
              {validationError && (
                <p className="text-sm font-medium text-red-400">
                  {validationError}
                </p>
              )}
            </div>
            <div className="mt-7 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-800 px-5 py-3 font-semibold text-zinc-200 transition hover:bg-zinc-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Zurück
              </button>
              <button
                type="button"
                onClick={handleValidateDirectMass}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 font-semibold text-white transition hover:bg-red-500"
              >
                Weiter
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 'directAxles' && (
          <div>
            <h1 className="mb-2 text-2xl font-bold text-white">
              Anzahl der Achsen
            </h1>
            <p className="mb-5 text-sm text-zinc-400">Gesamtanzahl Achsen</p>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {AXLE_COUNTS.map((num) => (
                <button
                  key={num}
                  type="button"
                  className={cardClass(state.totalAxles === num)}
                  onClick={() => handleSelectDirectAxles(num)}
                >
                  <span className="text-xl">{num}</span>
                </button>
              ))}
            </div>
            <div className="mt-7">
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-800 px-5 py-3 font-semibold text-zinc-200 transition hover:bg-zinc-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Zurück
              </button>
            </div>
          </div>
        )}

        {step === 'vehicleType' && (
          <div>
            <h1 className="mb-5 text-2xl font-bold text-white">Fahrzeugtyp</h1>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                className={cardClass(state.vehicleType === 'pkw')}
                onClick={() => handleSelectVehicleType('pkw')}
              >
                <PkwIcon />
                <span>PKW</span>
              </button>
              <button
                type="button"
                className={cardClass(state.vehicleType === 'transporter')}
                onClick={() => handleSelectVehicleType('transporter')}
              >
                <TransporterIcon />
                <span>Transporter</span>
              </button>
              <button
                type="button"
                className={cardClass(state.vehicleType === 'lkw_klein')}
                onClick={() => handleSelectVehicleType('lkw_klein')}
              >
                <LkwKleinIcon />
                <span>LKW klein</span>
              </button>
              <button
                type="button"
                className={cardClass(state.vehicleType === 'lkw_gross')}
                onClick={() => handleSelectVehicleType('lkw_gross')}
              >
                <LkwGrossIcon />
                <span>LKW groß</span>
              </button>
            </div>
            <div className="mt-7">
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-800 px-5 py-3 font-semibold text-zinc-200 transition hover:bg-zinc-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Zurück
              </button>
            </div>
          </div>
        )}

        {step === 'totalAxles' && (
          <div>
            <h1 className="mb-2 text-2xl font-bold text-white">Achsenanzahl</h1>
            <p className="mb-5 text-sm text-zinc-400">Gesamtanzahl Achsen</p>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {AXLE_COUNTS.map((num) => (
                <button
                  key={num}
                  type="button"
                  className={cardClass(state.totalAxles === num)}
                  onClick={() => handleSelectTotalAxles(num)}
                >
                  <span className="text-xl">{num}</span>
                </button>
              ))}
            </div>
            <div className="mt-7">
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-800 px-5 py-3 font-semibold text-zinc-200 transition hover:bg-zinc-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Zurück
              </button>
            </div>
          </div>
        )}

        {step === 'doubleAxles' && state.totalAxles !== null && (
          <div>
            <h1 className="mb-2 text-2xl font-bold text-white">Doppelachsen</h1>
            <p className="mb-5 text-sm text-zinc-400">Davon Doppelachsen</p>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {Array.from({ length: state.totalAxles }, (_, i) => i).map(
                (num) => (
                  <button
                    key={num}
                    type="button"
                    className={cardClass(state.doubleAxles === num)}
                    onClick={() => handleSelectDoubleAxles(num)}
                  >
                    <span className="text-xl">{num}</span>
                  </button>
                )
              )}
            </div>
            <div className="mt-7">
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-800 px-5 py-3 font-semibold text-zinc-200 transition hover:bg-zinc-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Zurück
              </button>
            </div>
          </div>
        )}

        {step === 'loadLevel' && (
          <div>
            <h1 className="mb-5 text-2xl font-bold text-white">Beladung</h1>
            <div className="grid grid-cols-3 gap-3">
              {(['leer', 'halb', 'voll'] as LoadLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  className={cardClass(state.loadLevel === level)}
                  onClick={() => handleSelectLoadLevel(level)}
                >
                  <LoadIcon level={level} />
                  <span className="capitalize">{level}</span>
                </button>
              ))}
            </div>
            <div className="mt-7">
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-800 px-5 py-3 font-semibold text-zinc-200 transition hover:bg-zinc-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Zurück
              </button>
            </div>
          </div>
        )}

        {step === 'brakedAxles' && state.totalAxles !== null && (
          <div>
            <h1 className="mb-2 text-2xl font-bold text-white">
              Gebremste Achsen
            </h1>
            <p className="mb-5 text-sm text-zinc-400">
              Anzahl der gebremsten Achsen
            </p>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {Array.from({ length: state.totalAxles + 1 }, (_, i) => i).map(
                (num) => (
                  <button
                    key={num}
                    type="button"
                    className={cardClass(state.brakedAxles === num)}
                    onClick={() => handleSelectBrakedAxles(num)}
                  >
                    <span className="text-xl">{num}</span>
                  </button>
                )
              )}
            </div>
            <div className="mt-7">
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-800 px-5 py-3 font-semibold text-zinc-200 transition hover:bg-zinc-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Zurück
              </button>
            </div>
          </div>
        )}

        {step === 'surface' && (
          <div>
            <h1 className="mb-5 text-2xl font-bold text-white">Untergrund</h1>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                className={cardClass(state.surface === 'strasse')}
                onClick={() => handleSelectSurface('strasse')}
              >
                <SurfaceIcon type="strasse" />
                <span>Straße</span>
              </button>
              <button
                type="button"
                className={cardClass(state.surface === 'kies')}
                onClick={() => handleSelectSurface('kies')}
              >
                <SurfaceIcon type="kies" />
                <span>Kies</span>
              </button>
              <button
                type="button"
                className={cardClass(state.surface === 'rasen')}
                onClick={() => handleSelectSurface('rasen')}
              >
                <SurfaceIcon type="rasen" />
                <span>Rasen</span>
              </button>
            </div>
            <div className="mt-7">
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-800 px-5 py-3 font-semibold text-zinc-200 transition hover:bg-zinc-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Zurück
              </button>
            </div>
          </div>
        )}

        {step === 'slope' && (
          <div>
            <h1 className="mb-5 text-2xl font-bold text-white">Steigung</h1>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                className={cardClass(state.slope === 0)}
                onClick={() => handleSelectSlope(0)}
              >
                <SlopeIcon percent={0} />
                <span>Flach (0%)</span>
              </button>
              <button
                type="button"
                className={cardClass(state.slope === 15)}
                onClick={() => handleSelectSlope(15)}
              >
                <SlopeIcon percent={15} />
                <span>Mittel (15%)</span>
              </button>
              <button
                type="button"
                className={cardClass(state.slope === 30)}
                onClick={() => handleSelectSlope(30)}
              >
                <SlopeIcon percent={30} />
                <span>Steil (30%)</span>
              </button>
            </div>
            <div className="mt-7">
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-800 px-5 py-3 font-semibold text-zinc-200 transition hover:bg-zinc-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Zurück
              </button>
            </div>
          </div>
        )}

        {step === 'result' && result && (
          <div>
            <div className="mb-4 flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
              <h1 className="text-2xl font-bold text-white">Ergebnis</h1>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 p-6 text-white shadow-lg shadow-blue-600/20">
              <p className="text-sm font-medium text-blue-100">
                Benötigte Zugkraft (geschätzt)
              </p>
              <p className="mt-1 text-4xl font-extrabold tracking-tight">
                {result.formattedForce}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm sm:grid-cols-4">
              <div>
                <span className="block text-xs text-zinc-500">Masse</span>
                <span className="font-semibold text-zinc-200">
                  {state.massValue} {state.massUnit}
                </span>
              </div>
              <div>
                <span className="block text-xs text-zinc-500">
                  Gebremste Achsen
                </span>
                <span className="font-semibold text-zinc-200">
                  {state.brakedAxles} / {state.totalAxles}
                </span>
              </div>
              <div>
                <span className="block text-xs text-zinc-500">Untergrund</span>
                <span className="font-semibold capitalize text-zinc-200">
                  {state.surface}
                </span>
              </div>
              <div>
                <span className="block text-xs text-zinc-500">Steigung</span>
                <span className="font-semibold text-zinc-200">
                  {state.slope}%
                </span>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-red-500/40 bg-red-950/25 p-4 text-sm text-red-200">
              Hinweis: Bei dem berechneten Wert handelt es sich um einen
              Schätzwert zur groben Orientierung. Der Kranmaschinist trägt die
              volle Verantwortung für sein Handeln und muss die örtlichen
              Gegebenheiten sowie weitere Einflussfaktoren eigenständig
              bewerten.
            </div>

            {result.highSlopeWarning && (
              <p className="mt-3 flex items-center gap-2 text-sm font-bold text-red-400">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Achtung: Steigung über 30% – Extreme Vorsicht geboten!
              </p>
            )}

            <div className="mt-7 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-800 px-5 py-3 font-semibold text-zinc-200 transition hover:bg-zinc-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Zurück
              </button>
              <button
                type="button"
                onClick={resetCalculator}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 font-semibold text-white transition hover:bg-red-500"
              >
                <RotateCcw className="h-4 w-4" />
                Neue Berechnung
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default App;
