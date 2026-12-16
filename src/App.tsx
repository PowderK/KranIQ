import { useState } from 'react';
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
  method: 20,
  directMass: 20,
  directAxles: 30,
  vehicleType: 40,
  totalAxles: 40,
  doubleAxles: 40,
  loadLevel: 40,
  brakedAxles: 60,
  surface: 80,
  slope: 100,
  result: 100,
};

const assetUrl = (filename: string) =>
  `${import.meta.env.BASE_URL}${filename}`;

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
      <div className="landing">
        <img
          src={assetUrl('Logo_Zugkraftberechnung.png')}
          alt="Zugkraftberechnung Logo – Feuerwehr Hannover"
          className="logo"
        />
        <h1 className="title">Zugkraftberechnung</h1>
        <p className="subtitle">
          Feuerwehr Hannover - Feuer- und Rettungswache 5
        </p>
        <p className="version">Version 2.0 (React + TypeScript)</p>
        <p className="disclaimer">
          Hinweis: Bei den berechneten Werten handelt es sich um Schätzwerte zur
          groben Orientierung. Der Kranmaschinist trägt die volle Verantwortung
          für sein Handeln und muss die örtlichen Gegebenheiten sowie weitere
          Einflussfaktoren eigenständig bewerten.
        </p>
        <button
          type="button"
          className="start-button"
          onClick={() => setStep('method')}
        >
          Berechnung starten
        </button>
        <div className="copyright">
          © 2024 Feuerwehr Hannover - Feuer- und Rettungswache 5 by Benjamin
          Kreitz
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {step !== 'result' && (
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${STEP_PROGRESS[step]}%` }}
          />
        </div>
      )}

      {step === 'method' && (
        <div>
          <h1>Masse bestimmen</h1>
          <div className="button-group">
            <button
              type="button"
              className={`number-button ${state.massMethod === 'direct' ? 'selected' : ''}`}
              onClick={() => handleSelectMassMethod('direct')}
            >
              Direkte Eingabe
            </button>
            <button
              type="button"
              className={`number-button ${state.massMethod === 'estimate' ? 'selected' : ''}`}
              onClick={() => handleSelectMassMethod('estimate')}
            >
              Masse schätzen
            </button>
          </div>
        </div>
      )}

      {step === 'directMass' && (
        <div>
          <h1>Masse eingeben</h1>
          <div className="form-group">
            <label htmlFor="masse" className="form-label">
              Gesamtmasse:
            </label>
            <div className="unit-group">
              <input
                id="masse"
                type="number"
                min="0"
                step="any"
                className="mass-input"
                value={state.massValue}
                onChange={(e) => {
                  setValidationError(null);
                  setState((prev) => ({ ...prev, massValue: e.target.value }));
                }}
              />
              <div className="unit-selector">
                {(['kg', 't'] as MassUnit[]).map((unit) => (
                  <label
                    key={unit}
                    className={`unit-option ${state.massUnit === unit ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="unit"
                      value={unit}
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
              <p className="error-message">{validationError}</p>
            )}
          </div>
          <div className="navigation">
            <button type="button" className="nav-button" onClick={goBack}>
              Zurück
            </button>
            <button
              type="button"
              className="nav-button primary"
              onClick={handleValidateDirectMass}
            >
              Weiter
            </button>
          </div>
        </div>
      )}

      {step === 'directAxles' && (
        <div>
          <h1>Anzahl der Achsen</h1>
          <div className="form-group">
            <span className="form-label">Gesamtanzahl Achsen:</span>
            <div className="button-group">
              {AXLE_COUNTS.map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`number-button ${state.totalAxles === num ? 'selected' : ''}`}
                  onClick={() => handleSelectDirectAxles(num)}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
          <div className="navigation">
            <button type="button" className="nav-button" onClick={goBack}>
              Zurück
            </button>
          </div>
        </div>
      )}

      {step === 'vehicleType' && (
        <div>
          <h1>Fahrzeugtyp</h1>
          <div className="form-group">
            <span className="form-label">Fahrzeugtyp:</span>
            <div className="button-group">
              <button
                type="button"
                className={`number-button ${state.vehicleType === 'pkw' ? 'selected' : ''}`}
                onClick={() => handleSelectVehicleType('pkw')}
              >
                <img src={assetUrl('PKW.png')} alt="PKW" />
                PKW
              </button>
              <button
                type="button"
                className={`number-button ${state.vehicleType === 'transporter' ? 'selected' : ''}`}
                onClick={() => handleSelectVehicleType('transporter')}
              >
                <img src={assetUrl('Transporter.png')} alt="Transporter" />
                Transporter
              </button>
              <button
                type="button"
                className={`number-button ${state.vehicleType === 'lkw_klein' ? 'selected' : ''}`}
                onClick={() => handleSelectVehicleType('lkw_klein')}
              >
                <img src={assetUrl('Lkw_klein.png')} alt="LKW klein" />
                LKW klein
              </button>
              <button
                type="button"
                className={`number-button ${state.vehicleType === 'lkw_gross' ? 'selected' : ''}`}
                onClick={() => handleSelectVehicleType('lkw_gross')}
              >
                <img src={assetUrl('LKW_groß.png')} alt="LKW groß" />
                LKW groß
              </button>
            </div>
          </div>
          <div className="navigation">
            <button type="button" className="nav-button" onClick={goBack}>
              Zurück
            </button>
          </div>
        </div>
      )}

      {step === 'totalAxles' && (
        <div>
          <h1>Achsenanzahl</h1>
          <div className="form-group">
            <span className="form-label">Gesamtanzahl Achsen:</span>
            <div className="button-group">
              {AXLE_COUNTS.map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`number-button ${state.totalAxles === num ? 'selected' : ''}`}
                  onClick={() => handleSelectTotalAxles(num)}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
          <div className="navigation">
            <button type="button" className="nav-button" onClick={goBack}>
              Zurück
            </button>
          </div>
        </div>
      )}

      {step === 'doubleAxles' && state.totalAxles !== null && (
        <div>
          <h1>Doppelachsen</h1>
          <div className="form-group">
            <span className="form-label">Davon Doppelachsen:</span>
            <div className="button-group">
              {Array.from({ length: state.totalAxles }, (_, i) => i).map(
                (num) => (
                  <button
                    key={num}
                    type="button"
                    className={`number-button ${state.doubleAxles === num ? 'selected' : ''}`}
                    onClick={() => handleSelectDoubleAxles(num)}
                  >
                    {num}
                  </button>
                )
              )}
            </div>
          </div>
          <div className="navigation">
            <button type="button" className="nav-button" onClick={goBack}>
              Zurück
            </button>
          </div>
        </div>
      )}

      {step === 'loadLevel' && (
        <div>
          <h1>Beladung</h1>
          <div className="form-group">
            <span className="form-label">Beladung:</span>
            <div className="button-group">
              <button
                type="button"
                className={`number-button ${state.loadLevel === 'leer' ? 'selected' : ''}`}
                onClick={() => handleSelectLoadLevel('leer')}
              >
                <img src={assetUrl('leer.png')} alt="Leer" />
                Leer
              </button>
              <button
                type="button"
                className={`number-button ${state.loadLevel === 'halb' ? 'selected' : ''}`}
                onClick={() => handleSelectLoadLevel('halb')}
              >
                <img src={assetUrl('halb.png')} alt="Halb" />
                Halb
              </button>
              <button
                type="button"
                className={`number-button ${state.loadLevel === 'voll' ? 'selected' : ''}`}
                onClick={() => handleSelectLoadLevel('voll')}
              >
                <img src={assetUrl('voll.png')} alt="Voll" />
                Voll
              </button>
            </div>
          </div>
          <div className="navigation">
            <button type="button" className="nav-button" onClick={goBack}>
              Zurück
            </button>
          </div>
        </div>
      )}

      {step === 'brakedAxles' && state.totalAxles !== null && (
        <div>
          <h1>Gebremste Achsen</h1>
          <div className="form-group">
            <span className="form-label">Anzahl der gebremsten Achsen:</span>
            <div className="button-group">
              {Array.from({ length: state.totalAxles + 1 }, (_, i) => i).map(
                (num) => (
                  <button
                    key={num}
                    type="button"
                    className={`number-button ${state.brakedAxles === num ? 'selected' : ''}`}
                    onClick={() => handleSelectBrakedAxles(num)}
                  >
                    {num}
                  </button>
                )
              )}
            </div>
          </div>
          <div className="navigation">
            <button type="button" className="nav-button" onClick={goBack}>
              Zurück
            </button>
          </div>
        </div>
      )}

      {step === 'surface' && (
        <div>
          <h1>Untergrund</h1>
          <div className="form-group">
            <span className="form-label">Untergrund:</span>
            <div className="button-group">
              <button
                type="button"
                className={`number-button ${state.surface === 'strasse' ? 'selected' : ''}`}
                onClick={() => handleSelectSurface('strasse')}
              >
                <img src={assetUrl('strasse.png')} alt="Straße" />
                Straße
              </button>
              <button
                type="button"
                className={`number-button ${state.surface === 'kies' ? 'selected' : ''}`}
                onClick={() => handleSelectSurface('kies')}
              >
                <img src={assetUrl('kies.png')} alt="Kies" />
                Kies
              </button>
              <button
                type="button"
                className={`number-button ${state.surface === 'rasen' ? 'selected' : ''}`}
                onClick={() => handleSelectSurface('rasen')}
              >
                <img src={assetUrl('gras.png')} alt="Rasen" />
                Rasen
              </button>
            </div>
          </div>
          <div className="navigation">
            <button type="button" className="nav-button" onClick={goBack}>
              Zurück
            </button>
          </div>
        </div>
      )}

      {step === 'slope' && (
        <div>
          <h1>Steigung</h1>
          <div className="form-group">
            <span className="form-label">Steigung:</span>
            <div className="button-group">
              <button
                type="button"
                className={`number-button ${state.slope === 0 ? 'selected' : ''}`}
                onClick={() => handleSelectSlope(0)}
              >
                <img src={assetUrl('flach.png')} alt="Flach (0%)" />
                Flach (0%)
              </button>
              <button
                type="button"
                className={`number-button ${state.slope === 15 ? 'selected' : ''}`}
                onClick={() => handleSelectSlope(15)}
              >
                <img src={assetUrl('mittel.png')} alt="Mittel (15%)" />
                Mittel (15%)
              </button>
              <button
                type="button"
                className={`number-button ${state.slope === 30 ? 'selected' : ''}`}
                onClick={() => handleSelectSlope(30)}
              >
                <img src={assetUrl('steil.png')} alt="Steil (30%)" />
                Steil (30%)
              </button>
            </div>
          </div>
          <div className="navigation">
            <button type="button" className="nav-button" onClick={goBack}>
              Zurück
            </button>
          </div>
        </div>
      )}

      {step === 'result' && result && (
        <div>
          <h1>Ergebnis</h1>
          <div className="result-card">
            <h2>Benötigte Zugkraft (geschätzt):</h2>
            <p className="result-value">{result.formattedForce}</p>
          </div>
          <p className="disclaimer">
            Hinweis: Bei dem berechneten Wert handelt es sich um einen
            Schätzwert zur groben Orientierung. Der Kranmaschinist trägt die
            volle Verantwortung für sein Handeln und muss die örtlichen
            Gegebenheiten sowie weitere Einflussfaktoren eigenständig bewerten.
          </p>
          {result.highSlopeWarning && (
            <p className="warning-text">
              Achtung: Steigung über 30% - Extreme Vorsicht geboten!
            </p>
          )}
          <div className="navigation">
            <button type="button" className="nav-button" onClick={goBack}>
              Zurück
            </button>
            <button
              type="button"
              className="nav-button primary"
              onClick={resetCalculator}
            >
              Neue Berechnung
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
