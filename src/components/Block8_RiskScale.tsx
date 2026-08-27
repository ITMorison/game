import {
  Shield,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Target,
} from 'lucide-react';
import { AnalysisResult, BuildingParams } from '../types';
import { MSK_SCALE, MATERIALS } from '../data/msk64';
import { stressToColor } from '../physics';
import { cn } from '../utils';

interface Block8Props {
  params: BuildingParams;
  results: AnalysisResult | null;
  isCalculating: boolean;
  onParamsChange: (params: Partial<BuildingParams>) => void;
  onCalculate: () => void;
  uploadedImage: string | null;
  setUploadedImage: (img: string | null) => void;
}

// Heatmap color from 0..1
function getColor(value: number): string {
  const t = Math.max(0, Math.min(1, value));
  if (t < 0.3) return '#22c55e';
  if (t < 0.5) return '#84cc16';
  if (t < 0.7) return '#f59e0b';
  if (t < 0.9) return '#f97316';
  return '#ef4444';
}

export function Block8_RiskScale({ params, results, isCalculating }: Block8Props) {
  // The current intensity position on the risk scale
  const currentIntensity = params.intensity;

  // Calculate risk percentage for each intensity level
  const riskByIntensity = (intensity: number) => {
    if (!results) return 0;

    // Estimate what the safety index would be at this intensity
    // Using a linear approximation based on the known points
    const currentKs = results.safetyIndex;
    const limitingIntensity = results.limitingIntensity;

    if (intensity <= limitingIntensity) return Math.max(0, 30 - (intensity * 3));
    const excess = intensity - limitingIntensity;
    const risk = 70 + (excess * 10);
    return Math.min(100, risk);
  };

  // Status icon
  const StatusIcon = ({ level }: { level: string }) => {
    const icons: Record<string, any> = {
      safe: <CheckCircle className="h-5 w-5 text-emerald-400" />,
      warning: <AlertTriangle className="h-5 w-5 text-amber-400" />,
      critical: <AlertTriangle className="h-5 w-5 text-rose-400" />,
    };
    return icons[level] || null;
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-fuchsia-500/10 border border-fuchsia-500/30">
          <Shield className="h-5 w-5 text-fuchsia-400" />
        </div>
        <h2 className="text-xl font-bold text-white">
          Блок 8 — Шкала риска (MSK-64)
        </h2>
      </div>

      {/* Current Risk Status */}
      {results && (
        <div
          className={cn(
            'p-6 rounded-xl border-2 transition-all',
            results.status === 'critical'
              ? 'bg-rose-900/20 border-rose-500/50 animate-pulse'
              : results.status === 'warning'
                ? 'bg-amber-900/20 border-amber-500/50'
                : 'bg-emerald-900/20 border-emerald-500/50',
          )}
        >
          <div className="flex items-center gap-4">
            <StatusIcon level={results.status} />
            <div>
              <div className="text-2xl font-bold text-white">{results.statusText}</div>
              <div className="text-sm text-slate-300 mt-1">
                K_s = {results.safetyIndex.toFixed(2)} ·
                {results.safetyIndex < 1.0
                  ? ' здание не выдержит заданную нагрузку!'
                  : ' запас прочности достаточен.'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MSK-64 Risk Scale Slider ── */}
      <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-6">
        <h3 className="text-sm font-medium text-slate-300 mb-4 flex items-center gap-2">
          <Target className="h-4 w-4 text-cyan-400" />
          Шкала риска интенсивности землетрясения
        </h3>

        <div className="relative py-8">
          {/* Scale track */}
          <div className="relative h-12">
            {/* Gradient background by risk level */}
            <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500 h-4 top-4" />

            {/* Tick marks and labels */}
            {MSK_SCALE.map((entry, i) => {
              const leftPercent = (i / (MSK_SCALE.length - 1)) * 100;
              const riskPct = riskByIntensity(entry.intensity);
              const tickColor = riskPct > 80 ? '#ef4444' : riskPct > 50 ? '#f59e0b' : '#22c55e';

              return (
                <div
                  key={entry.intensity}
                  className="absolute top-4 transform -translate-x-1/2"
                  style={{ left: `${leftPercent}%` }}
                >
                  <div className="absolute top-[-20px] transform -translate-x-1/2 text-center">
                    <div
                      className="text-sm font-bold mb-1"
                      style={{ color: tickColor }}
                    >
                      {entry.roman}
                    </div>
                    <div className="text-xs text-slate-500 mb-1">{entry.intensity}</div>
                  </div>
                  <div className="absolute w-0.5 h-4 bg-slate-600 top-4" />
                  <div className="absolute top-[8px] w-2 h-2 rounded-full" style={{ backgroundColor: tickColor }} />
                </div>
              );
            })}

            {/* Current intensity marker */}
            <div
              className="absolute top-4 w-0.5 h-8 bg-cyan-400 animate-pulse transform -translate-x-1/2 z-10"
              style={{
                left: `${((currentIntensity - 1) / 9) * 100}%`,
              }}
            />

            {/* Current intensity label */}
            <div
              className="absolute top-[-35px] bg-cyan-500 text-white px-2 py-1 rounded text-xs font-bold whitespace-nowrap transform -translate-x-1/2"
              style={{
                left: `${((currentIntensity - 1) / 9) * 100}%`,
              }}
            >
              Выбрано: {currentIntensity} балл
            </div>
          </div>
        </div>

        {/* Risk threshold indicator */}
        {results && (
          <div className="mt-6 p-4 bg-slate-900/50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">Предельный балл выдержки:</span>
              <span className="text-xl font-bold text-violet-400">
                {results.limitingIntensity} балл(ов)
              </span>
            </div>

            {/* Visual comparison bar */}
            <div className="h-6 bg-slate-700 rounded-full relative">
              {/* Safe zone */}
              <div
                className="absolute top-0 h-full bg-emerald-500/20 rounded-l-full"
                style={{
                  width: `${(results.limitingIntensity / 10) * 100}%`,
                }}
              />
              {/* Warning zone */}
              <div
                className="absolute top-0 h-full bg-amber-500/20"
                style={{
                  left: `${(results.limitingIntensity / 10) * 100}%`,
                  width: `${((10 - results.limitingIntensity) / 10) * 100}%`,
                }}
              />

              {/* Current intensity marker */}
              <div
                className="absolute top-[-3px] w-1 h-8 bg-cyan-400 rounded-full z-10"
                style={{
                  left: `${((params.intensity - 1) / 9) * 100}%`,
                }}
              />

              {/* Limiting intensity marker */}
              <div
                className="absolute top-[-3px] w-1 h-8 bg-violet-400 rounded-full z-10"
                style={{
                  left: `${((results.limitingIntensity - 1) / 9) * 100}%`,
                }}
              />
            </div>

            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>1 (безопасно)</span>
              <span className="text-center">Предел: {results.limitingIntensity}</span>
              <span className="text-right">10 (катастрофа)</span>
            </div>
          </div>
        )}
      </div>

      {/* ── Risk Assessment Cards ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4">
          <h3 className="text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-rose-400" />
            Критерии оценки риска
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">K_s ≥ 1.5:</span>
              <span className="text-emerald-400">Безопасно</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">1.0 ≤ K_s &lt; 1.5:</span>
              <span className="text-amber-400">Напряжённо</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">K_s &lt; 1.0:</span>
              <span className="text-rose-400">Опасно</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Дрейф &gt; 2%:</span>
              <span className="text-rose-400">Превышение</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4">
          <h3 className="text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-cyan-400" />
            Сводка риска
          </h3>
          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Уровень риска:</span>
                <span
                  className={cn(
                    'font-bold',
                    results?.riskPercentage! < 25
                      ? 'text-emerald-400'
                      : results?.riskPercentage! < 50
                        ? 'text-amber-400'
                        : results?.riskPercentage! < 75
                          ? 'text-orange-400'
                          : 'text-rose-400',
                  )}
                >
                  {results?.riskPercentage}%
                </span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${results?.riskPercentage}%`,
                    backgroundColor: getColor(
                      (results?.riskPercentage || 0) / 100
                    ),
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <div className="text-center">
                <div className="text-xs text-slate-500">Запрос.</div>
                <div className="text-lg font-bold text-cyan-400">
                  {params.intensity} балл
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-slate-500">Предел</div>
                <div className="text-lg font-bold text-violet-400">
                  {results?.limitingIntensity} балл
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Warning if critical */}
      {results && results.safetyIndex < 1.0 && (
        <div className="p-4 bg-rose-900/30 border-2 border-rose-500/50 rounded-xl animate-pulse">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-6 w-6 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-rose-300 mb-1">
                ҚАУІПТІ! СЕЙСМОСТОЙКОСТЬ ТҮСКЕН!
              </h4>
              <p className="text-sm text-rose-200">
                Здание не выдержит заданную интенсивность землетрясения (K_s = {results.safetyIndex.toFixed(2)} &lt; 1.0).
                Рекомендуется немедленно провести ревизию несущих конструкций
                и ограничить эксплуатацию здания.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
