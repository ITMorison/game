import { useState, useCallback, useEffect } from 'react';
import {
  Upload, Camera, Zap, Building, BarChart3, Waves, Shield,
  FileText, Download, Play, Pause, Settings, Globe, Clock,
  CheckCircle, Activity, RotateCw,
} from 'lucide-react';
import {
  BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
  LineChart, Line,
} from 'recharts';
import { SeismicCalculator, stressToColor } from './physics';
import { AnalysisResult, BuildingParams, BuildingMaterial, SoilCategory } from './types';
import { DEFAULT_PARAMS } from './navigation';
import { MATERIALS, SOILS, REGIONS, MSK_SCALE } from './data/msk64';
import { cn, localizedName } from './utils';
import { I18nContext, useI18n, translate, localeOf, LANGS, Lang } from './i18n';

// ── Sidebar ──────────────────────────────────────────────────────
function Sidebar({
  setSearchParams,
}: {
  setSearchParams: (params: Partial<BuildingParams>) => void;
}) {
  const { t } = useI18n();
  const items = [
    { icon: Camera, label: t('nav.overview') },
    { icon: Upload, label: t('nav.upload') },
    { icon: Building, label: t('nav.model3d') },
    { icon: Settings, label: t('nav.params') },
    { icon: Activity, label: t('nav.simulation') },
    { icon: BarChart3, label: t('nav.results') },
    { icon: Waves, label: t('nav.charts') },
    { icon: Shield, label: t('nav.riskScale') },
    { icon: FileText, label: t('nav.report') },
  ];

  return (
    <aside className="flex h-screen w-64 flex-col overflow-y-auto bg-[#0b101b] border-r border-slate-800">
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="relative flex h-8 w-8 shrink-0 items-center justify-center">
            <div className="absolute inset-0 rounded-lg bg-cyan-500/30 blur-sm" />
            <Building className="relative z-10 h-5 w-5 text-cyan-400" />
          </div>
          <span className="font-bold text-white">{t('appTitle')}</span>
        </div>
      </div>
      <nav className="flex-1 py-2">
        {items.map((item, i) => (
          <a
            key={i}
            href={`#block-${i + 1}`}
            className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-400 hover:bg-slate-800/30 hover:text-white transition-colors"
          >
            <item.icon className="h-4 w-4" />
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
      <div className="p-3 border-t border-slate-800">
        <button
          onClick={() => setSearchParams(DEFAULT_PARAMS)}
          className="w-full px-3 py-2 text-xs text-slate-400 hover:text-white hover:bg-slate-800/30 rounded transition-colors flex items-center justify-center gap-1"
        >
          <RotateCw className="h-3 w-3" />
          {t('reset')}
        </button>
      </div>
    </aside>
  );
}

// ── Dashboard Card ───────────────────────────────────────────────
function DashboardCard({
  id,
  title,
  children,
  className = '',
}: {
  id: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      id={id}
      className={cn(
        'bg-[#0f172a] border border-slate-800 rounded-xl p-4',
        'transition-all duration-200 hover:border-cyan-500/30',
        className,
      )}
    >
      <h3 className="text-sm font-medium text-cyan-400 mb-3 flex items-center gap-2">
        <Zap className="h-3 w-3" />
        <span>{title}</span>
      </h3>
      {children}
    </div>
  );
}

// ── Block 1: Photo Scan ───────────────────────────────────────────
function Block1_Photo({
  uploadedImage,
  setUploadedImage,
}: {
  uploadedImage: string | null;
  setUploadedImage: (img: string | null) => void;
}) {
  const { t } = useI18n();
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setUploadedImage(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-3">
      {!uploadedImage ? (
        <div className="border-2 border-dashed border-slate-700 rounded-lg h-32 flex flex-col items-center justify-center text-center cursor-pointer hover:border-cyan-500/50 transition-colors">
          <Camera className="h-6 w-6 text-slate-600 mb-2" />
          <p className="text-xs text-slate-500">{t('block1.dropText')}</p>
          <label className="mt-1 text-xs px-3 py-1 bg-slate-800 rounded cursor-pointer text-slate-300 hover:bg-slate-700 flex items-center gap-1">
            <Upload className="h-3 w-3" />
            {t('block1.chooseFile')}
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      ) : (
        <div className="relative rounded-lg overflow-hidden border border-slate-700">
          <img src={uploadedImage} alt="Building" className="w-full h-32 object-cover" />
          <div className="absolute inset-0 border-2 border-cyan-400/40 rounded-lg pointer-events-none" />
        </div>
      )}
    </div>
  );
}

// ── Block 2: 3D Model ────────────────────────────────────────────
function Block2_3DModel({
  params,
  results,
}: {
  params: BuildingParams;
  results: AnalysisResult | null;
}) {
  const { t, lang } = useI18n();
  const stressProfile = results?.stressProfile || Array(params.floors).fill(0);
  const material = MATERIALS[params.material];

  return (
    <div className="space-y-3">
      <div className="bg-slate-900/50 rounded-lg h-36 flex items-end justify-center gap-0.5 p-2 overflow-hidden">
        {Array.from({ length: params.floors }).map((_, i) => (
          <div
            key={i}
            className="relative w-4 rounded-t-lg transition-all group"
            style={{
              height: `${Math.max(8, ((i + 1) / params.floors) * 100)}%`,
              backgroundColor: stressToColor(stressProfile[i] || 0),
            }}
            title={t('block2.floorTooltip', { n: i + 1, v: stressProfile[i]?.toFixed(2) ?? '0.00' })}
          >
            <span
              className="absolute -rotate-90 left-1/2 -translate-x-1/2 bottom-full mb-1 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100"
              style={{ color: stressToColor(stressProfile[i] || 0) }}
            >
              {stressProfile[i]?.toFixed(2)}
            </span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-slate-500">{t('block2.material')}</span>
          <span className="text-white ml-1">{material ? localizedName(material, lang) : ''}</span>
        </div>
        <div>
          <span className="text-slate-500">{t('block2.floors')}</span>
          <span className="text-white ml-1">{params.floors}</span>
        </div>
        <div>
          <span className="text-slate-500">{t('block2.mode')}</span>
          <span className={`ml-1 font-medium ${results ? 'text-cyan-300' : 'text-slate-500'}`}>
            {results ? t('block2.stressAnalysis') : t('block2.view3d')}
          </span>
        </div>
        <div>
          <span className="text-slate-500">{t('block2.maxStress')}</span>
          <span className="text-white ml-1">
            {results ? Math.max(...stressProfile).toFixed(2) : '0.00'}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Block 3: Input Parameters ────────────────────────────────────
function Block3_Inputs({
  params,
  onParamsChange,
}: {
  params: BuildingParams;
  onParamsChange: (p: Partial<BuildingParams>) => void;
}) {
  const { t, lang } = useI18n();
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2">
        <select
          value={params.region}
          onChange={(e) => onParamsChange({ region: e.target.value })}
          className="px-2 py-1.5 bg-slate-900/50 border border-slate-700 rounded text-xs text-white"
        >
          {REGIONS.map((r) => (
            <option key={r.id} value={r.id}>{localizedName(r, lang)}</option>
          ))}
        </select>

        <select
          value={params.intensity}
          onChange={(e) => onParamsChange({ intensity: parseInt(e.target.value) })}
          className="px-2 py-1.5 bg-slate-900/50 border border-slate-700 rounded text-xs text-white"
        >
          {Array.from({ length: 10 }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              {t('levelLabel', { n: i + 1, roman: MSK_SCALE[i]?.roman || '' })}
            </option>
          ))}
        </select>

        <select
          value={params.soil}
          onChange={(e) => onParamsChange({ soil: e.target.value as SoilCategory })}
          className="px-2 py-1.5 bg-slate-900/50 border border-slate-700 rounded text-xs text-white"
        >
          {Object.entries(SOILS).map(([k, s]) => (
            <option key={k} value={k}>{localizedName(s, lang)}</option>
          ))}
        </select>

        <select
          value={params.material}
          onChange={(e) => onParamsChange({ material: e.target.value as BuildingMaterial })}
          className="px-2 py-1.5 bg-slate-900/50 border border-slate-700 rounded text-xs text-white"
        >
          {Object.entries(MATERIALS).map(([k, m]) => (
            <option key={k} value={k}>{localizedName(m, lang)}</option>
          ))}
        </select>

        <input
          type="number" min={1} max={50}
          value={params.floors}
          onChange={(e) => onParamsChange({ floors: Math.max(1, parseInt(e.target.value) || 1) })}
          className="px-2 py-1.5 bg-slate-900/50 border border-slate-700 rounded text-xs text-white"
          placeholder={t('block3.floorsPlaceholder')}
        />

        <input
          type="number" min={1} max={100} step={0.5}
          value={params.buildingWidth}
          onChange={(e) => onParamsChange({ buildingWidth: parseFloat(e.target.value) || 25 })}
          className="px-2 py-1.5 bg-slate-900/50 border border-slate-700 rounded text-xs text-white"
          placeholder={t('block3.widthPlaceholder')}
        />
      </div>
    </div>
  );
}

// ── Block 4: Seismic Map ──────────────────────────────────────────
function Block4_SeismicMap() {
  const { t, lang } = useI18n();
  const regions = REGIONS.map((r) => ({
    name: localizedName(r, lang),
    intensity: r.maxIntensity,
    color: r.maxIntensity >= 8
      ? '#ef4444'
      : r.maxIntensity >= 6
        ? '#f59e0b'
        : r.maxIntensity >= 4
          ? '#eab308'
          : '#22c55e',
  }));

  return (
    <div className="space-y-3">
      <div className="bg-slate-900/50 rounded-lg h-32 relative overflow-hidden">
        <div className="absolute inset-0 flex items-end gap-1 p-2">
          {regions.map((r, i) => (
            <div key={i} className="flex-1 flex flex-col items-center">
              <div
                className="w-full rounded-t-sm relative group"
                style={{
                  height: `${(r.intensity / 10) * 100}%`,
                  backgroundColor: r.color,
                  minHeight: '4px',
                }}
                title={`${r.name}: ${r.intensity} ${t('ball')}`}
              >
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[8px] text-slate-400 opacity-0 group-hover:opacity-100 whitespace-nowrap">
                  {r.name}: {r.intensity}
                </span>
              </div>
              <span className="text-[7px] text-slate-600 mt-1 rotate-45 origin-left">
                {r.name}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-center gap-3 text-xs">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-slate-500">0-4 {t('ball')}</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-amber-400" />
          <span className="text-slate-500">5-7 {t('ball')}</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-rose-400" />
          <span className="text-slate-500">8-10 {t('ball')}</span>
        </div>
      </div>
    </div>
  );
}

// ── Block 5: Ground Simulation ───────────────────────────────────
function Block5_GroundSimulation({ results }: { results: AnalysisResult | null }) {
  const { t } = useI18n();
  const [playing, setPlaying] = useState(true);

  const waveData = Array.from({ length: 40 }, (_, i) => ({
    x: i,
    y: results
      ? Math.sin(i * 0.3) * results.stressProfile[i % results.stressProfile.length] * 30
      : Math.sin(i * 0.3) * 5,
  }));

  return (
    <div className="space-y-3">
      <div className="bg-slate-900/50 rounded-lg h-24 relative">
        <svg width="100%" height="80" className="w-full h-full" viewBox="0 0 400 80">
          <defs>
            <linearGradient id="waveGrad5" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b7d4" />
              <stop offset="50%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>
          <path
            d={waveData.map((d, i) => {
              const x = (i / 39) * 400;
              const y = 40 - d.y;
              return i === 0 ? `M${x} ${y}` : `L${x} ${y}`;
            }).join(' ')}
            fill="none"
            stroke="url(#waveGrad5)"
            strokeWidth="1.5"
            className={playing ? 'animate-pulse' : ''}
          />
        </svg>
      </div>
      <div className="flex justify-center">
        <button
          onClick={() => setPlaying(!playing)}
          className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs flex items-center gap-1"
        >
          {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {playing ? t('block5.stop') : t('block5.play')}
        </button>
      </div>
    </div>
  );
}

// ── Block 6: Results ─────────────────────────────────────────────
function Block6_Results({
  params,
  results,
  isCalculating,
  onCalculate,
}: {
  params: BuildingParams;
  results: AnalysisResult | null;
  isCalculating: boolean;
  onCalculate: () => void;
}) {
  const { t } = useI18n();
  const floorLabel = (i: number) => `${i + 1}-${t('floorSuffix')}`;
  const data = results
    ? results.interstoryDriftPerFloor.map((drift, i) => ({
        floor: floorLabel(i),
        drift,
        stress: results.stressProfile[i] || 0,
      }))
    : Array.from({ length: params.floors }, (_, i) => ({
        floor: floorLabel(i),
        drift: 0,
        stress: 0,
      }));

  if (isCalculating) {
    return (
      <div className="text-center py-4">
        <div className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-cyan-400/30 border-t-cyan-400" />
        <p className="text-xs text-slate-500 mt-2">{t('calculating')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {results ? (
        <>
          <div
            className={cn(
              'p-2 rounded-lg text-center text-xs font-bold',
              results.safetyIndex < 1.0
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
            )}
          >
            {t(`status.${results.status}`)}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-slate-500">K_s:</span>
              <span className="text-cyan-300 font-bold ml-1">{results.safetyIndex.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-slate-500">{t('block6.limitIntensity')}</span>
              <span className="text-violet-300 font-bold ml-1">{results.limitingIntensity}</span>
            </div>
            <div>
              <span className="text-slate-500">{t('block6.topDisplacement')}</span>
              <span className={`font-bold ml-1 ${results.maxTopDisplacement > 100 ? 'text-rose-400' : 'text-cyan-300'}`}>
                {results.maxTopDisplacement.toFixed(1)} см
              </span>
            </div>
            <div>
              <span className="text-slate-500">{t('block6.maxDrift')}</span>
              <span className="text-amber-300 font-bold ml-1">{results.maxInterstoryDrift.toFixed(2)}%</span>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={80}>
            <RechartsBarChart data={data} barSize={8}>
              <CartesianGrid strokeDasharray="1 1" stroke="#334155" />
              <XAxis dataKey="floor" tick={{ fill: '#94a3b8', fontSize: 8 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 8 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', fontSize: '10px' }}
                formatter={(val: unknown, name: string): [string, string] => [
                  typeof val === 'number' ? val.toFixed(2) : String(val),
                  name,
                ]}
              />
              <ReferenceLine y={2.0} stroke="#ef4444" strokeDasharray="2 2" />
              <Bar dataKey="drift" fill="#f59e0b" radius={[2, 2, 0, 0]} />
            </RechartsBarChart>
          </ResponsiveContainer>
        </>
      ) : (
        <div className="text-center py-4">
          <Zap className="h-6 w-6 text-slate-600 mx-auto mb-1" />
          <p className="text-xs text-slate-500 mb-2">{t('block6.emptyHint')}</p>
          <button
            onClick={onCalculate}
            className="px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-violet-500 text-white rounded text-xs"
          >
            {t('calculate')}
          </button>
        </div>
      )}
    </div>
  );
}

// ── Block 7: Seismogram ──────────────────────────────────────────
function Block7_Seismogram({ results }: { results: AnalysisResult | null }) {
  const { t } = useI18n();
  const seismogramData = results?.seismogram || [];

  if (!results || seismogramData.length === 0) {
    return (
      <div className="text-center py-4 text-xs text-slate-500">
        <Activity className="h-5 w-5 mx-auto mb-1" />
        <p>{t('block7.emptyHint')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-1 text-xs">
        <div>
          <span className="text-slate-500">{t('block7.peakAmp')}</span>
          <span className="text-cyan-300 font-bold ml-1">
            {Math.max(...seismogramData.map((d) => Math.abs(d.amplitude))).toFixed(4)}g
          </span>
        </div>
        <div>
          <span className="text-slate-500">{t('block7.duration')}</span>
          <span className="text-violet-300 font-bold ml-1">
            {seismogramData[seismogramData.length - 1]?.time.toFixed(0)} с
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={70}>
        <LineChart data={seismogramData} margin={{ top: 1, right: 0, left: 0, bottom: 1 }}>
          <Line
            type="monotone"
            dataKey="amplitude"
            stroke="#38bdf8"
            strokeWidth={0.8}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Block 8: Risk Scale ──────────────────────────────────────────
function Block8_RiskScale({ params, results }: { params: BuildingParams; results: AnalysisResult | null }) {
  const { t } = useI18n();
  const riskPct = results?.riskPercentage ?? 0;
  const riskColor = riskPct < 25 ? '#22c55e' : riskPct < 50 ? '#f59e0b' : riskPct < 75 ? '#f97316' : '#ef4444';

  return (
    <div className="space-y-3">
      {results && (
        <div
          className={cn(
            'p-2 rounded text-center text-xs font-bold',
            results.safetyIndex < 1.0
              ? 'bg-rose-900/30 text-rose-300'
              : 'bg-emerald-900/30 text-emerald-300',
          )}
        >
          {t(`status.${results.status}`)} · K_s={results.safetyIndex.toFixed(2)}
        </div>
      )}

      <div className="h-8 bg-gradient-to-r from-cyan-400 via-amber-400 to-rose-500 rounded-full relative">
        <div
          className="absolute top-[-4px] w-2 h-4 border-2 border-white rounded-sm"
          style={{ left: `${((params.intensity - 1) / 9) * 100}%` }}
        />
        {params.intensity >= 8 && (
          <div className="absolute -top-3 right-0 text-xs text-rose-400 font-bold">
            {t('danger')}
          </div>
        )}
      </div>

      <div className="flex justify-between text-[8px] text-slate-600">
        <span>I (1)</span>
        <span>IV (4)</span>
        <span>VII (7)</span>
        <span>X (10)</span>
      </div>

      <div className="h-4 bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${riskPct}%`, backgroundColor: riskColor }}
        />
      </div>
      <div className="text-center text-xs">
        <span className="text-slate-500">{t('level')} </span>
        <span className="font-bold" style={{ color: riskColor }}>
          {t(`risk.${results?.riskLevel || 'low'}`)}
        </span>
        <span className="text-slate-500"> ({riskPct}%)</span>
      </div>
    </div>
  );
}

// ── Block 9: PDF Report ──────────────────────────────────────────
function Block9_PDFReport({ results }: { results: AnalysisResult | null }) {
  const { t } = useI18n();
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  const generatePDF = () => {
    if (!results) return;
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setGenerated(true);
      setTimeout(() => setGenerated(false), 3000);
    }, 1000);
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={generatePDF}
        disabled={generating || !results}
        className={cn(
          'px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1',
          'transition-all',
          results
            ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white hover:shadow-md'
            : 'bg-slate-800 text-slate-500 cursor-not-allowed',
        )}
      >
        {generating ? (
          <div className="h-3 w-3 animate-spin rounded-full border border-white border-t-transparent" />
        ) : (
          <Download className="h-3 w-3" />
        )}
        {t('pdf')}
      </button>
      <button
        disabled={!results}
        className={cn(
          'px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1',
          'bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700',
          !results && 'opacity-50 cursor-not-allowed',
        )}
      >
        <Globe className="h-3 w-3" />
        {t('save')}
      </button>
      <button
        disabled={!results}
        className={cn(
          'px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1',
          'bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700',
          !results && 'opacity-50 cursor-not-allowed',
        )}
      >
        <FileText className="h-3 w-3" />
        {t('share')}
      </button>
      {generated && <CheckCircle className="h-4 w-4 text-emerald-400 animate-bounce" />}
    </div>
  );
}

// ── Header ───────────────────────────────────────────────────────
function Header() {
  const { t, lang, setLang } = useI18n();
  const now = new Date();
  const timeStr = now.toLocaleTimeString(localeOf(lang), { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString(localeOf(lang));

  return (
    <header className="h-14 bg-[#0b1020] border-b border-slate-800 flex items-center justify-between px-4 shrink-0">
      <div className="flex items-center gap-2">
        <Building className="h-5 w-5 text-cyan-400" />
        <span className="font-bold text-white">{t('appTitle')}</span>
        <span className="text-slate-600">·</span>
        <span className="text-sm text-slate-300">{t('appSubtitle')}</span>
      </div>
      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2 text-slate-400">
          <Clock className="h-4 w-4" />
          <span>{dateStr} {timeStr}</span>
        </div>

        {/* Language switcher */}
        <div className="flex items-center gap-1 bg-slate-900/60 border border-slate-700 rounded-lg p-0.5">
          <Globe className="h-4 w-4 text-slate-500 ml-1.5" />
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => setLang(l.code)}
              className={cn(
                'px-2 py-1 rounded text-xs font-semibold transition-colors',
                lang === l.code
                  ? 'bg-cyan-500/20 text-cyan-300'
                  : 'text-slate-500 hover:text-white',
              )}
            >
              {l.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-500">
          {t('project')}: {t('projectName')}
        </div>
      </div>
    </header>
  );
}

// ── Main Dashboard ───────────────────────────────────────────────
function getInitialLang(): Lang {
  if (typeof window === 'undefined') return 'kk';
  const saved = window.localStorage.getItem('seismoscan-lang');
  if (saved === 'ru' || saved === 'kk' || saved === 'en') return saved;
  return 'kk';
}

export default function App() {
  const [params, setParams] = useState<BuildingParams>(DEFAULT_PARAMS);
  const [results, setResults] = useState<AnalysisResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [lang, setLangState] = useState<Lang>(getInitialLang);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    window.localStorage.setItem('seismoscan-lang', l);
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang],
  );

  const handleParamsChange = useCallback(
    (newParams: Partial<BuildingParams>) => {
      setParams((prev) => ({ ...prev, ...newParams }));
    },
    [],
  );

  const calculate = useCallback(() => {
    setIsCalculating(true);
    setTimeout(() => {
      const res = SeismicCalculator.calculate(params);
      setResults(res);
      setIsCalculating(false);
    }, 600);
  }, [params]);

  useEffect(() => {
    calculate();
  }, [calculate]);

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      <div className="flex h-screen w-full bg-[#0b101b] overflow-hidden font-sans">
        {/* Sidebar */}
        <Sidebar setSearchParams={handleParamsChange} />

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />

          {/* Dashboard Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 h-[calc(100vh-56px)] overflow-y-auto">
            {/* Block 1: Photo Scan */}
            <DashboardCard id="block-1" title={t('block1.title')} className="sm:col-span-2">
              <Block1_Photo
                uploadedImage={uploadedImage}
                setUploadedImage={setUploadedImage}
              />
            </DashboardCard>

            {/* Block 2: 3D Model */}
            <DashboardCard id="block-2" title={t('block2.title')} className="sm:col-span-2">
              <Block2_3DModel params={params} results={results} />
            </DashboardCard>

            {/* Block 3: Parameters */}
            <DashboardCard id="block-3" title={t('block3.title')}>
              <Block3_Inputs params={params} onParamsChange={handleParamsChange} />
            </DashboardCard>

            {/* Block 4: Seismic Map */}
            <DashboardCard id="block-4" title={t('block4.title')}>
              <Block4_SeismicMap />
            </DashboardCard>

            {/* Block 5: Ground Simulation */}
            <DashboardCard id="block-5" title={t('block5.title')}>
              <Block5_GroundSimulation results={results} />
            </DashboardCard>

            {/* Block 6: Results */}
            <DashboardCard id="block-6" title={t('block6.title')} className="sm:col-span-2">
              <Block6_Results
                params={params}
                results={results}
                isCalculating={isCalculating}
                onCalculate={calculate}
              />
            </DashboardCard>

            {/* Block 7: Seismogram */}
            <DashboardCard id="block-7" title={t('block7.title')}>
              <Block7_Seismogram results={results} />
            </DashboardCard>

            {/* Block 8: Risk Scale */}
            <DashboardCard id="block-8" title={t('block8.title')}>
              <Block8_RiskScale params={params} results={results} />
            </DashboardCard>

            {/* Block 9: PDF Report */}
            <DashboardCard id="block-9" title={t('block9.title')}>
              <Block9_PDFReport results={results} />
            </DashboardCard>
          </div>
        </div>
      </div>
    </I18nContext.Provider>
  );
}