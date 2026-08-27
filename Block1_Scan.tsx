import { useState } from 'react';
import {
  Camera,
  Upload,
  Zap,
  BarChart3,
  Building,
  Waves,
  Shield,
  FileText,
  Layers,
  Settings,
  Calculator,
} from 'lucide-react';
import { NAV_ITEMS, ICON_MAP } from '../navigation';
import { BuildingParams } from '../types';
import { cn } from '../utils';

interface Block1Props {
  params: BuildingParams;
  results: any;
  isCalculating: boolean;
  onParamsChange: (params: Partial<BuildingParams>) => void;
  onCalculate: () => void;
  uploadedImage: string | null;
  setUploadedImage: (img: string | null) => void;
  isOverview?: boolean;
}

export function Block1_Scan({
  params,
  results,
  isCalculating,
  uploadedImage,
  setUploadedImage,
  isOverview,
}: Block1Props) {
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setUploadedImage(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setUploadedImage(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  if (isOverview) {
    return (
      <div className="p-6 space-y-6">
        {/* Welcome Header */}
        <div className="text-center py-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-500 mb-4">
            <Building className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2">
            <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-rose-400 bg-clip-text text-transparent">
              SEISMOSCAN 4.0
            </span>
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto">
            Физико-математическая оценка сейсмостойкости зданий на основе
            фото/скана или введённых параметров. Система вычисляет предельную
            устойчивость здания (баллы MSK-64) и визуализирует физические нагрузки.
          </p>
        </div>

        {/* Quick Stats */}
        {results && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto mb-6">
            <div
              className={cn(
                'p-4 rounded-xl border text-center',
                results.safetyIndex < 1.0
                  ? 'bg-rose-900/20 border-rose-500/30'
                  : 'bg-emerald-900/20 border-emerald-500/30',
              )}
            >
              <div className="text-xs text-slate-500 mb-1">Safety Index K_s</div>
              <div
                className={cn(
                  'text-3xl font-bold',
                  results.safetyIndex < 1.0
                    ? 'text-rose-400'
                    : 'text-emerald-400',
                )}
              >
                {results.safetyIndex.toFixed(2)}
              </div>
            </div>
            <div className="p-4 rounded-xl border border-slate-700/50 text-center bg-slate-800/30">
              <div className="text-xs text-slate-500 mb-1">Предельный балл</div>
              <div className="text-3xl font-bold text-violet-400">
                {results.limitingIntensity} / 10
              </div>
            </div>
            <div className="p-4 rounded-xl border text-center bg-amber-900/20 border-amber-500/30">
              <div className="text-xs text-slate-500 mb-1">Статус</div>
              <div className="text-xl font-bold text-amber-400">
                {results.statusText}
              </div>
            </div>
          </div>
        )}

        {/* Block Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
          {[
            {
              id: 1,
              title: 'Сканер фото',
              desc: 'Загрузка и анализ фото/скана здания',
              icon: Camera,
              gradient: 'from-cyan-500 to-blue-500',
            },
            {
              id: 2,
              title: '3D модель здания',
              desc: 'Визуализация с цветовой индикацией деформаций',
              icon: Building,
              gradient: 'from-violet-500 to-purple-500',
            },
            {
              id: 3,
              title: 'Параметры',
              desc: 'Регион, грунт, материал, этажи, интенсивность',
              icon: Settings,
              gradient: 'from-amber-500 to-orange-500',
            },
            {
              id: 6,
              title: 'График смещения',
              desc: 'Бар-чарт смещения по этажам',
              icon: BarChart3,
              gradient: 'from-rose-500 to-pink-500',
            },
            {
              id: 7,
              title: 'Сейсмограмма',
              desc: 'Осциллограмма колебаний во времени',
              icon: Waves,
              gradient: 'from-emerald-500 to-teal-500',
            },
            {
              id: 8,
              title: 'Шкала риска',
              desc: 'Оценка риска по шкале MSK-64',
              icon: Shield,
              gradient: 'from-fuchsia-500 to-pink-500',
            },
          ].map((block) => (
            <div
              key={block.id}
              className="group bg-slate-800/30 border border-slate-700/50 rounded-xl p-4 hover:border-cyan-500/30 hover:bg-slate-800/50 transition-all"
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    'p-2 rounded-lg bg-gradient-to-br flex-shrink-0',
                    block.gradient,
                  )}
                >
                  <block.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {block.title}
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">{block.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Photo Scanner View ──
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
          <Camera className="h-5 w-5 text-cyan-400" />
        </div>
        <h2 className="text-xl font-bold text-white">Блок 1 — Фото/скан здания</h2>
      </div>

      {!uploadedImage ? (
        <div
          className="border-2 border-dashed border-slate-700 rounded-xl p-8 text-center hover:border-cyan-500/50 transition-colors cursor-pointer"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          <Camera className="h-12 w-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 mb-2">
            Перетащите фото здания или нажмите для загрузки
          </p>
          <label className="inline-block px-4 py-2 bg-slate-800 text-white rounded-lg cursor-pointer hover:bg-slate-700 transition-colors">
            <Upload className="h-4 w-4 inline mr-2" />
            Загрузить фото
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>
        </div>
      ) : (
        <div className="relative rounded-xl overflow-hidden border border-slate-700">
          <img
            src={uploadedImage}
            alt="Скан здания"
            className="w-full h-auto object-contain max-h-[600px]"
          />

          {/* Analysis overlay */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-sm rounded-lg p-3 space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-slate-300">Статус: обнаружено</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-cyan-400" />
                <span className="text-slate-300">Тип: многоквартирный дом</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-amber-400" />
                <span className="text-slate-300">Этажи: ~{params.floors}</span>
              </div>
            </div>
          </div>

          <div className="absolute bottom-4 right-4 flex gap-2">
            <button
              onClick={() => setUploadedImage(null)}
              className="px-3 py-1.5 bg-slate-800/80 text-slate-300 rounded-lg text-sm hover:bg-slate-700 transition-colors"
            >
              Очистить
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
