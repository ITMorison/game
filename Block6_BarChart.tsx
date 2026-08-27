import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  Layers,
  Activity,
} from 'lucide-react';
import { AnalysisResult, BuildingParams } from '../types';
import { cn } from '../utils';

interface Block6Props {
  params: BuildingParams;
  results: AnalysisResult | null;
  isCalculating: boolean;
  onParamsChange: (params: Partial<BuildingParams>) => void;
  onCalculate: () => void;
  uploadedImage: string | null;
  setUploadedImage: (img: string | null) => void;
}

export function Block6_BarChart({
  params,
  results,
  isCalculating,
}: Block6Props) {
  // Prepare data for the bar chart
  const data = results
    ? results.interstoryDriftPerFloor.map((drift, i) => ({
        floor: `${i + 1}-кабат`,
        drift: drift,
        displacement: results.topDisplacementPerFloor[i],
        stress: results.stressProfile[i] || 0,
      }))
    : Array.from({ length: params.floors }, (_, i) => ({
        floor: `${i + 1}-кабат`,
        drift: 0,
        displacement: 0,
        stress: 0,
      }));

  // Drift limit for reference line
  const driftLimit = 2.0;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 shadow-xl">
          <p className="text-sm font-medium text-white">{label}</p>
          <div className="space-y-1 mt-1">
            {payload.map((entry: any, i: number) => {
              const colorMap: Record<string, string> = {
                drift: '#f59e0b',
                displacement: '#38bdf8',
                stress: '#ef4444',
              };
              const labelMap: Record<string, string> = {
                drift: 'Дрейф (%)',
                displacement: 'Смещение (см)',
                stress: 'Напряжение',
              };
              return (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: colorMap[entry.dataKey] || '#888' }}
                  />
                  <span className="text-slate-300">{labelMap[entry.dataKey] || entry.dataKey}:</span>
                  <span className="text-white font-medium">
                    {typeof entry.value === 'number'
                      ? entry.value % 1 === 0
                        ? entry.value
                        : entry.value.toFixed(2)
                      : entry.value}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/30">
          <BarChart3 className="h-5 w-5 text-amber-400" />
        </div>
        <h2 className="text-xl font-bold text-white">Блок 6 — График смещения по этажам</h2>
      </div>

      {/* Summary Cards */}
      {results && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="p-4 bg-slate-800/30 border border-slate-700 rounded-xl">
            <div className="text-xs text-slate-500 mb-1">Макс. дрейф</div>
            <div className="text-2xl font-bold text-amber-400">
              {results.maxInterstoryDrift.toFixed(2)}%
            </div>
          </div>
          <div className="p-4 bg-slate-800/30 border border-slate-700 rounded-xl">
            <div className="text-xs text-slate-500 mb-1">Предельный дрейф</div>
            <div className="text-2xl font-bold text-slate-400">
              {driftLimit}%
            </div>
          </div>
          <div className="p-4 bg-slate-800/30 border border-slate-700 rounded-xl">
            <div className="text-xs text-slate-500 mb-1">Смещение верха</div>
            <div
              className={cn(
                'text-2xl font-bold',
                results.maxTopDisplacement > 100 ? 'text-rose-400' : 'text-cyan-400',
              )}
            >
              {results.maxTopDisplacement.toFixed(1)} см
            </div>
          </div>
        </div>
      )}

      {/* Bar Chart */}
      <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-slate-400">
            Параметры здания: {params.material} · {params.floors} этажей · {params.intensity} балл(ов) MSK-64
          </span>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-amber-400" />
              <span className="text-slate-400">Дрейф</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-cyan-400" />
              <span className="text-slate-400">Смещение</span>
            </div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={data}
            margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="floor"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={{ stroke: '#334155' }}
              tickLine={{ stroke: '#334155' }}
            />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={{ stroke: '#334155' }}
              tickLine={{ stroke: '#334155' }}
              orientation="right"
              domain={[0, Math.max(...data.map((d) => d.drift)) * 1.5 || 5]}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={driftLimit} stroke="#ef4444" strokeDasharray="4 4" />
            <Bar
              dataKey="drift"
              fill="url(#amberGradient)"
              radius={[4, 4, 0, 0]}
              animationDuration={1500}
              animationEasing="ease-out"
            />
            <defs>
              <linearGradient id="amberGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Drift profile legend */}
      {results && (
        <div className="mt-6">
          <div className="text-sm font-medium text-slate-300 mb-3">
            Профиль дрейфа по этажам:
          </div>
          <div className="space-y-2">
            {results.interstoryDriftPerFloor.map((d, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs text-slate-500 w-20">{i + 1}-кабат</span>
                <div className="flex-1 h-6 bg-slate-800/50 rounded-lg overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-lg transition-all duration-500',
                      d > driftLimit ? 'bg-rose-500' : d > 1.0 ? 'bg-amber-500' : 'bg-emerald-500',
                    )}
                    style={{ width: `${Math.min(d * 25, 100)}%` }}
                  />
                </div>
                <span className="text-xs text-slate-400 w-12 text-right">{d.toFixed(2)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
