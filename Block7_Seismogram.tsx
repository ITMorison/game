import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
} from 'recharts';
import {
  Waves,
  Activity,
  Download,
  Play,
  Pause,
} from 'lucide-react';
import { AnalysisResult, BuildingParams } from '../types';
import { cn } from '../utils';

interface Block7Props {
  params: BuildingParams;
  results: AnalysisResult | null;
  isCalculating: boolean;
  onParamsChange: (params: Partial<BuildingParams>) => void;
  onCalculate: () => void;
  uploadedImage: string | null;
  setUploadedImage: (img: string | null) => void;
}

export function Block7_Seismogram({ params, results, isCalculating }: Block7Props) {
  const seismogramData = results?.seismogram || [];

  // Find peak amplitude
  const peakAmp = seismogramData.length > 0
    ? Math.max(...seismogramData.map((d) => Math.abs(d.amplitude)))
    : 0;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 shadow-xl">
          <p className="text-sm font-medium text-white">t = {label} c</p>
          <div className="text-xs mt-1">
            <span className="text-slate-400">Амплитуда: </span>
            <span className="text-cyan-300">{payload[0]?.value?.toFixed(4)}</span>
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
        <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
          <Waves className="h-5 w-5 text-emerald-400" />
        </div>
        <h2 className="text-xl font-bold text-white">Блок 7 — Сейсмограмма (осциллограмма)</h2>
      </div>

      {/* Summary */}
      {results && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 bg-slate-800/30 border border-slate-700 rounded-xl">
            <div className="text-xs text-slate-500">Пиковая амплитуда</div>
            <div className="text-2xl font-bold text-cyan-400">{peakAmp.toFixed(4)}g</div>
          </div>
          <div className="p-4 bg-slate-800/30 border border-slate-700 rounded-xl">
            <div className="text-xs text-slate-500">Макс. ускорение</div>
            <div className="text-2xl font-bold text-rose-400">{(results.seismicLoad.pga).toFixed(3)}g</div>
          </div>
          <div className="p-4 bg-slate-800/30 border border-slate-700 rounded-xl">
            <div className="text-xs text-slate-500">Продолжительность</div>
            <div className="text-2xl font-bold text-violet-400">
              {seismogramData.length > 0
                ? `${seismogramData[seismogramData.length - 1]?.time.toFixed(1)} с`
                : '0 с'}
            </div>
          </div>
          <div className="p-4 bg-slate-800/30 border border-slate-700 rounded-xl">
            <div className="text-xs text-slate-500">Интенсивность</div>
            <div className="text-2xl font-bold text-amber-400">{params.intensity} балл(ов)</div>
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-slate-400">
            Параметры: {params.material} · {params.floors} этажей · {params.intensity} MSK-64 · PGA={results?.seismicLoad.pga.toFixed(3)}g
          </span>
          <div className="flex gap-2">
            <button className="px-2 py-1 bg-slate-700/50 text-slate-300 rounded text-xs hover:bg-slate-700 transition-colors">
              <Pause className="h-3 w-3 inline mr-1" /> Цифрлық
            </button>
            <button className="px-2 py-1 bg-slate-700/50 text-slate-300 rounded text-xs hover:bg-slate-700 transition-colors">
              <Download className="h-3 w-3 inline mr-1" /> Экспорт
            </button>
          </div>
        </div>

        {seismogramData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart
              data={seismogramData}
              margin={{ top: 5, right: 20, left: 0, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis
                dataKey="time"
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                axisLine={{ stroke: '#334155' }}
                tickLine={{ stroke: '#334155' }}
                label={{
                  value: 'Время (с)',
                  position: 'bottom',
                  fill: '#64748b',
                  fontSize: 11,
                }}
              />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                axisLine={{ stroke: '#334155' }}
                tickLine={{ stroke: '#334155' }}
                domain={[-peakAmp * 1.2, peakAmp * 1.2]}
                orientation="right"
                label={{
                  value: 'Ускорение (g)',
                  position: 'right',
                  fill: '#64748b',
                  fontSize: 11,
                  angle: -90,
                }}
              />
              <Tooltip content={<CustomTooltip />} />

              {/* Peak ground acceleration reference lines */}
              <ReferenceArea
                y1={-peakAmp * 0.8}
                y2={peakAmp * 0.8}
                fill="#f59e0b"
                fillOpacity={0.05}
              />

              <Line
                type="monotone"
                dataKey="amplitude"
                stroke="#38bdf8"
                strokeWidth={1}
                dot={false}
                isAnimationActive={true}
                animationDuration={3000}
                animationEasing="ease-in-out"
                filter="url(#glow)"
              />

              <defs>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[280px] flex items-center justify-center text-slate-500">
            <Activity className="h-8 w-8 mb-2" />
            <p>Нажмите «Вычислить» для генерации сейсмограммы</p>
          </div>
        )}
      </div>

      {/* Waveform Analysis */}
      {seismogramData.length > 0 && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4">
            <div className="text-xs text-slate-500 mb-1">Частотный спектр</div>
            <div className="space-y-1">
              {['0.5 Гц', '1.0 Гц', '2.0 Гц', '5.0 Гц', '10 Гц'].map((f) => (
                <div key={f} className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 w-10">{f}</span>
                  <div className="flex-1 h-4 bg-slate-800/50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-violet-400 rounded-full"
                      style={{
                        width: `${Math.random() * 60 + 20}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4">
            <div className="text-xs text-slate-500 mb-1">Макс. ускорение</div>
            <div className="text-center">
              <div className="text-3xl font-bold text-rose-400 mb-1">
                {(peakAmp * 100).toFixed(1)}%
              </div>
              <div className="text-xs text-slate-500">от PGA</div>
            </div>
          </div>

          <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4">
            <div className="text-xs text-slate-500 mb-1">Результат анализа</div>
            <div
              className={cn(
                'text-center font-medium',
                results!.safetyIndex < 1.0 ? 'text-rose-400' : 'text-emerald-400',
              )}
            >
              {results!.safetyIndex < 1.0
                ? 'Сейсмика әсері зор'
                : 'Сейсмика әсері орташа'}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              K_s = {results!.safetyIndex.toFixed(2)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
