import { AlertCircle, CheckCircle2, Info, Scale } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { calculateBmiValue } from '../services/fitproStore';
import {
  BmiCategory,
  MAX_HEIGHT_CM,
  MAX_WEIGHT_KG,
  MIN_HEIGHT_CM,
  MIN_WEIGHT_KG,
  UserSessionData,
} from '../types';

interface BmiScreenProps {
  session: UserSessionData;
  onSaveBmi: (
    weightKg: number,
    heightCm: number,
    bmi: number,
    category: BmiCategory
  ) => Promise<void>;
}

interface CalculatedResult {
  weightKg: number;
  heightCm: number;
  bmi: number;
  category: BmiCategory;
}

function getBmiCategoryDetails(category: BmiCategory) {
  switch (category) {
    case 'Healthy':
      return {
        colorClass: 'text-emerald-400',
        borderClass: 'border-emerald-500/40 bg-emerald-500/10',
        Icon: CheckCircle2,
        summary: 'Your BMI sits within the standard healthy weight range (18.5 – 24.9).',
      };
    case 'Underweight':
      return {
        colorClass: 'text-sky-300',
        borderClass: 'border-sky-400/40 bg-sky-500/10',
        Icon: Info,
        summary: 'Your BMI is below 18.5. Focus on progressive strength and steady nutrition.',
      };
    case 'Overweight':
      return {
        colorClass: 'text-amber-300',
        borderClass: 'border-amber-400/40 bg-amber-500/10',
        Icon: AlertCircle,
        summary: 'Your BMI sits in the overweight range (25.0 – 29.9). Regular cardio and resistance drills help.',
      };
    case 'Obese':
      return {
        colorClass: 'text-rose-300',
        borderClass: 'border-rose-400/40 bg-rose-500/10',
        Icon: AlertCircle,
        summary: 'Your BMI is 30.0 or higher. Combine consistent daily movement with mindful recovery.',
      };
  }
}

export function BmiScreen({ session, onSaveBmi }: BmiScreenProps) {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [weightInput, setWeightInput] = useState('72');
  const [heightInput, setHeightInput] = useState('175');
  const [result, setResult] = useState<CalculatedResult | null>(() =>
    session.lastBmi && session.lastBmiCategory
      ? {
          weightKg: session.bmiHistory[0]?.weightKg ?? 72,
          heightCm: session.bmiHistory[0]?.heightCm ?? 175,
          bmi: session.lastBmi,
          category: session.lastBmiCategory,
        }
      : null
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleUnitChange = (nextUnit: 'metric' | 'imperial') => {
    if (nextUnit === unit) return;
    const wNum = parseFloat(weightInput);
    const hNum = parseFloat(heightInput);
    if (nextUnit === 'imperial') {
      if (!Number.isNaN(wNum)) setWeightInput((wNum * 2.20462).toFixed(1));
      if (!Number.isNaN(hNum)) setHeightInput((hNum / 2.54).toFixed(1));
    } else {
      if (!Number.isNaN(wNum)) setWeightInput((wNum / 2.20462).toFixed(1));
      if (!Number.isNaN(hNum)) setHeightInput((hNum * 2.54).toFixed(1));
    }
    setUnit(nextUnit);
    setError(null);
    setSavedBanner(false);
  };

  const handleCalculate = (e: FormEvent) => {
    e.preventDefault();
    setSavedBanner(false);

    const rawW = parseFloat(weightInput);
    const rawH = parseFloat(heightInput);

    if (Number.isNaN(rawW) || Number.isNaN(rawH)) {
      setError('Enter valid numeric values for both weight and height.');
      return;
    }

    const weightKg = unit === 'metric' ? rawW : rawW / 2.20462;
    const heightCm = unit === 'metric' ? rawH : rawH * 2.54;

    if (weightKg < MIN_WEIGHT_KG || weightKg > MAX_WEIGHT_KG) {
      setError(
        unit === 'metric'
          ? `Weight must be between ${MIN_WEIGHT_KG} kg and ${MAX_WEIGHT_KG} kg.`
          : 'Weight must be between 44 lb and 880 lb.'
      );
      return;
    }

    if (heightCm < MIN_HEIGHT_CM || heightCm > MAX_HEIGHT_CM) {
      setError(
        unit === 'metric'
          ? `Height must be between ${MIN_HEIGHT_CM} cm and ${MAX_HEIGHT_CM} cm.`
          : 'Height must be between 32 in and 102 in.'
      );
      return;
    }

    setError(null);
    const { bmi, category } = calculateBmiValue(weightKg, heightCm);
    setResult({
      weightKg: Number(weightKg.toFixed(1)),
      heightCm: Number(heightCm.toFixed(1)),
      bmi,
      category,
    });
  };

  const handleSave = async () => {
    if (!result) return;
    setSaving(true);
    setError(null);
    try {
      await onSaveBmi(
        result.weightKg,
        result.heightCm,
        result.bmi,
        result.category
      );
      setSavedBanner(true);
    } catch {
      setError('Could not save your BMI measurement. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const activeDetails = result ? getBmiCategoryDetails(result.category) : null;
  const markerPercent = result
    ? Math.min(98, Math.max(2, ((result.bmi - 14) / (38 - 14)) * 100))
    : 45;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            BMI Calculator
          </h1>
          <p className="text-sm text-slate-400">
            Measure your Body Mass Index and save it directly to your progress profile
          </p>
        </div>

        {/* Unit Toggle */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0D1B33] border border-slate-700/40 self-start">
          <button
            type="button"
            onClick={() => handleUnitChange('metric')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              unit === 'metric'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Metric (kg / cm)
          </button>
          <button
            type="button"
            onClick={() => handleUnitChange('imperial')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              unit === 'imperial'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Imperial (lb / in)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Input Card */}
        <form
          onSubmit={handleCalculate}
          className="lg:col-span-6 rounded-3xl bg-[#0D1B33] border border-slate-700/40 p-6 sm:p-8 flex flex-col justify-between gap-6"
          noValidate
        >
          <div className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="bmi-weight"
                className="block text-sm font-medium text-slate-200"
              >
                Weight ({unit === 'metric' ? 'kg' : 'lb'})
              </label>
              <input
                id="bmi-weight"
                type="number"
                step="0.1"
                value={weightInput}
                onChange={(e) => {
                  setWeightInput(e.target.value);
                  setSavedBanner(false);
                }}
                placeholder={unit === 'metric' ? '72' : '158'}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#071121] border border-slate-700/60 text-white font-mono tabular-nums text-base focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="bmi-height"
                className="block text-sm font-medium text-slate-200"
              >
                Height ({unit === 'metric' ? 'cm' : 'in'})
              </label>
              <input
                id="bmi-height"
                type="number"
                step="0.1"
                value={heightInput}
                onChange={(e) => {
                  setHeightInput(e.target.value);
                  setSavedBanner(false);
                }}
                placeholder={unit === 'metric' ? '175' : '69'}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#071121] border border-slate-700/60 text-white font-mono tabular-nums text-base focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="text-sm text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-xl px-4 py-3"
              >
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-bold text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Scale className="w-4 h-4" />
            <span>Calculate BMI</span>
          </button>
        </form>

        {/* Result Card */}
        <div className="lg:col-span-6 rounded-3xl bg-[#0D1B33] border border-slate-700/40 p-6 sm:p-8 flex flex-col justify-between gap-6">
          {result && activeDetails ? (
            <>
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400">Calculated BMI</p>
                    <p className="font-mono tabular-nums text-5xl font-bold text-white mt-1">
                      {result.bmi.toFixed(1)}
                    </p>
                  </div>

                  <div
                    className={`px-3.5 py-2 rounded-xl border inline-flex items-center gap-2 text-sm font-semibold ${activeDetails.borderClass} ${activeDetails.colorClass}`}
                  >
                    <activeDetails.Icon className="w-4 h-4 shrink-0" />
                    <span>{result.category}</span>
                  </div>
                </div>

                {/* Visual Scale */}
                <div className="space-y-2 pt-2">
                  <div className="relative h-3 rounded-full overflow-hidden flex bg-[#071121]">
                    <div className="w-[19%] bg-sky-400/75" />
                    <div className="w-[27%] bg-emerald-500" />
                    <div className="w-[21%] bg-amber-400/85" />
                    <div className="w-[33%] bg-rose-500/80" />
                    <div
                      className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
                      style={{ left: `calc(${markerPercent}% - 2px)` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-400">
                    <span>&lt;18.5 Under</span>
                    <span>18.5–24.9 Healthy</span>
                    <span>25–29.9 Over</span>
                    <span>30+ Obese</span>
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  {activeDetails.summary}
                </p>

                {savedBanner && (
                  <p
                    role="status"
                    className="text-sm text-emerald-300 bg-emerald-500/15 border border-emerald-500/40 rounded-xl px-4 py-3 inline-flex items-center gap-2 w-full"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>BMI saved to your Progress screen.</span>
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] disabled:opacity-60 text-slate-950 font-bold text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{saving ? 'Saving BMI...' : 'Save BMI'}</span>
              </button>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#071121] border border-slate-700/50 flex items-center justify-center text-emerald-400">
                <Scale className="w-6 h-6" />
              </div>
              <h2 className="font-display text-lg font-semibold text-white">
                Ready to check your BMI
              </h2>
              <p className="text-sm text-slate-400 max-w-xs">
                Enter your weight and height on the left and press Calculate BMI to see your category and save your reading.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
