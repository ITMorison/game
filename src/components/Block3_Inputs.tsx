import { useState } from 'react';
import {
  ChevronDown,
  Zap,
  Building,
  ThermometerSun,
  Layers,
} from 'lucide-react';
import { BuildingMaterial, BuildingParams, SoilCategory } from '../types';
import { MATERIALS, SOILS, REGIONS, MSK_SCALE } from '../data/msk64';
import { cn } from '../utils';

interface Block3Props {
  params: BuildingParams;
  results: any;
  isCalculating: boolean;
  onParamsChange: (params: Partial<BuildingParams>) => void;
  onCalculate: () => void;
  uploadedImage: string | null;
  setUploadedImage: (img: string | null) => void;
  isOverview?: boolean;
}

export function Block3_Inputs({
  params,
  results,
  isCalculating,
  onParamsChange,
  onCalculate,
}: Block3Props) {
  // ── Local form state ──────────────────────────────────────
  const [showMaterials, setShowMaterials] = useState(false);
  const [showSoils, setShowSoils] = useState(false);
  const [showRegions, setShowRegions] = useState(false);

  // Helper: clamp number
  const clamp = (v: number, min: number, max: number) =>
    Math.min(Math.max(v, min), max);

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
          <Zap className="h-5 w-5 text-cyan-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Блок 3 — Енгізу параметрлары</h2>
          <p className="text-sm text-slate-400">
            Сейсмостойкость есептіңіз үшін параметрлерді таңдаңыз
          </p>
        </div>
      </div>

      {/* Form Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ── Region ── */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
            <Building className="h-4 w-4 text-slate-500" />
            Аймақ / Region
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowRegions(!showRegions)}
              className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-lg text-left text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              <span>
                {REGIONS.find((r) => r.id === params.region)?.name || 'Таңдаңыз'}
              </span>
              <ChevronDown className="h-4 w-4 text-slate-500 transition-transform" />
            </button>
            {showRegions && (
              <div className="absolute z-10 w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                {REGIONS.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      onParamsChange({ region: r.id });
                      setShowRegions(false);
                    }}
                    className={cn(
                      'w-full px-4 py-2 text-left hover:bg-slate-700/50 transition-colors',
                      params.region === r.id ? 'bg-cyan-500/10 text-cyan-300' : 'text-slate-300',
                    )}
                  >
                    <div className="font-medium">{r.name}</div>
                    <div className="text-xs text-slate-500">{r.description}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Soil ── */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
            <ThermometerSun className="h-4 w-4 text-slate-500" />
            Грунт категориясы / Soil
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSoils(!showSoils)}
              className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-lg text-left text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              <span>
                {SOILS[params.soil]?.name || 'Таңдаңыз'}
              </span>
              <ChevronDown className="h-4 w-4 text-slate-500 transition-transform" />
            </button>
            {showSoils && (
              <div className="absolute z-10 w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                {Object.entries(SOILS).map(([key, soil]) => (
                  <button
                    key={key}
                    onClick={() => {
                      onParamsChange({ soil: key as SoilCategory });
                      setShowSoils(false);
                    }}
                    className={cn(
                      'w-full px-4 py-2 text-left hover:bg-slate-700/50 transition-colors',
                      params.soil === key ? 'bg-cyan-500/10 text-cyan-300' : 'text-slate-300',
                    )}
                  >
                    <div className="font-medium">{soil.name}</div>
                    <div className="text-xs text-slate-500">{soil.description}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Material ── */}
        <div className="space-y-2 md:col-span-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
            <Zap className="h-4 w-4 text-slate-500" />
            Материал / Material
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMaterials(!showMaterials)}
              className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-lg text-left text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: MATERIALS[params.material]?.color }}
                />
                <span>{MATERIALS[params.material]?.nameRu || 'Таңдаңыз'}</span>
              </div>
              <ChevronDown className="h-4 w-4 text-slate-500 transition-transform" />
            </button>
            {showMaterials && (
              <div className="absolute z-10 w-full mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-h-56 overflow-y-auto">
                {Object.entries(MATERIALS).map(([key, mat]) => (
                  <button
                    key={key}
                    onClick={() => {
                      onParamsChange({ material: key as BuildingMaterial });
                      setShowMaterials(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2 text-left hover:bg-slate-700/50 transition-colors',
                      params.material === key ? 'bg-cyan-500/10 text-cyan-300' : 'text-slate-300',
                    )}
                  >
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: mat.color }}
                    />
                    <div className="flex flex-col">
                      <span className="font-medium">{mat.nameRu}</span>
                      <span className="text-xs text-slate-500">{mat.description}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Floors ── */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
            <Layers className="h-4 w-4 text-slate-500" />
            Этаждар саны / Floors
          </label>
          <input
            type="number"
            min={1}
            max={50}
            value={params.floors}
            onChange={(e) => onParamsChange({ floors: clamp(parseInt(e.target.value) || 1, 1, 50) })}
            className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            style={{ width: '100%' }}
          />
        </div>

        {/* ── Intensity Slider ── */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
            <Zap className="h-4 w-4 text-slate-500" />
            MSK-64 интенсивностьы / Intensity (1–10)
          </label>
          <div className="px-2">
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={params.intensity}
              onChange={(e) => onParamsChange({ intensity: parseInt(e.target.value) })}
              className="w-full h-2 bg-slate-700 rounded-full accent-cyan-500"
            />
            <div className="flex justify-between mt-2 text-xs text-slate-500">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => (
                <span
                  key={v}
                  className={cn(
                    'px-1',
                    v === params.intensity ? 'text-cyan-300 font-bold' : '',
                  )}
                >
                  {v}
                </span>
              ))}
            </div>
            <div className="mt-1 text-center">
              <span className="text-2xl font-bold text-cyan-400">{params.intensity}</span>
              {' '}
              <span className="text-sm text-slate-400">
                {MSK_SCALE.find((e) => e.intensity === params.intensity)?.label || ''} балл
              </span>
            </div>
          </div>
        </div>

        {/* ── Building Dimensions ── */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
            <Building className="h-4 w-4 text-slate-500" />
            Ерістің еңі (м) / Width (m)
          </label>
          <input
            type="number"
            min={3}
            max={200}
            step={0.5}
            value={params.buildingWidth}
            onChange={(e) => onParamsChange({ buildingWidth: clamp(parseFloat(e.target.value) || 3, 3, 200) })}
            className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
            <Building className="h-4 w-4 text-slate-500" />
            Ерістің ұзындығы (м) / Length (m)
          </label>
          <input
            type="number"
            min={3}
            max={200}
            step={0.5}
            value={params.buildingLength}
            onChange={(e) => onParamsChange({ buildingLength: clamp(parseFloat(e.target.value) || 3, 3, 200) })}
            className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
            <Layers className="h-4 w-4 text-slate-500" />
            Этаж биіктілігі (м) / Floor Height (m)
          </label>
          <input
            type="number"
            min={2}
            max={10}
            step={0.1}
            value={params.floorHeight}
            onChange={(e) => onParamsChange({ floorHeight: clamp(parseFloat(e.target.value) || 2.8, 2, 10) })}
            className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
            <Building className="h-4 w-4 text-slate-500" />
            Маңыздылық коэффициенті (Ie) / Importance
          </label>
          <select
            value={params.importance}
            onChange={(e) => onParamsChange({ importance: parseFloat(e.target.value) })}
            className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          >
            <option value={0.8}>0.8 — Жалқа (Normal)</option>
            <option value={1.0}>1.0 — Қараптыға (High)</option>
            <option value={1.2}>1.2 — Өрісті (Emergency)</option>
            <option value={1.5}>1.5 — Стерильді (Critical)</option>
          </select>
        </div>
      </div>

      {/* ── Calculate Button ── */}
      <div className="flex justify-center pt-4">
        <button
          onClick={onCalculate}
          disabled={isCalculating}
          className={cn(
            'px-8 py-3 rounded-xl font-medium text-sm transition-all',
            'bg-gradient-to-r from-cyan-500 to-violet-500 text-white',
            'hover:from-cyan-400 hover:to-violet-400',
            'hover:shadow-lg hover:shadow-cyan-500/30',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'flex items-center gap-2',
          )}
        >
          {isCalculating ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Есептеу... / Calculating...
            </>
          ) : (
            <>
              <Zap className="h-4 w-4" />
              Есептеу / Calculate
            </>
          )}
        </button>
      </div>

      {/* ── Results Summary ── */}
      {results && (
        <div className="mt-6 p-4 bg-slate-800/30 border border-slate-700/50 rounded-xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-xs text-slate-500">K_s (Safety Index)</div>
              <div className="text-2xl font-bold text-cyan-400">{results.safetyIndex.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Предельный балл</div>
              <div className="text-2xl font-bold text-violet-400">{results.limitingIntensity} балл</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Верх смещение</div>
              <div className="text-2xl font-bold text-amber-400">{results.maxTopDisplacement.toFixed(1)} см</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Макс. дрейф</div>
              <div className="text-2xl font-bold text-rose-400">{results.maxInterstoryDrift.toFixed(2)}%</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
