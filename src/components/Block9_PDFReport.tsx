import { useState } from 'react';
import {
  FileText,
  Download,
  Check,
  AlertCircle,
  Info,
  Printer,
  Share2,
} from 'lucide-react';
import { AnalysisResult, BuildingParams } from '../types';
import { MATERIALS, SOILS, MSK_SCALE } from '../data/msk64';
import { cn } from '../utils';
import jsPDF from 'jspdf';

interface Block9Props {
  params: BuildingParams;
  results: AnalysisResult | null;
  isCalculating: boolean;
  onParamsChange: (params: Partial<BuildingParams>) => void;
  onCalculate: () => void;
  uploadedImage: string | null;
  setUploadedImage: (img: string | null) => void;
}

export function Block9_PDFReport({ params, results, uploadedImage }: Block9Props) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  const formatDate = () => {
    return new Date().toLocaleString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const generatePDF = async () => {
    if (!results) return;

    setIsGenerating(true);

    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = 210;
      const margin = 15;

      // ── Header ──
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageWidth, 25, 'F');

      doc.setFontSize(18);
      doc.setTextColor(100, 200, 255);
      doc.text('SEISMOSCAN 4.0', margin, 12);

      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.text('Физико-математическая оценка сейсмостойкости', margin, 20);

      doc.setTextColor(200, 200, 200);
      doc.text(`Отчёт № ${formatDate().split(' ')[0].split('.').reverse().join('-')}-${results.safetyIndex.toFixed(0)}`, pageWidth - margin, 12);
      doc.text(`Дата: ${formatDate()}`, pageWidth - margin, 20);

      // ── Section 1: Input Parameters ──
      let y = 35;
      doc.setFontSize(14);
      doc.setTextColor(100, 200, 255);
      doc.text('1. Входные параметры (Блок 3)', margin, y);

      doc.setFontSize(10);
      doc.setTextColor(180, 180, 180);

      const paramRows = [
        ['Регион/Аймақ', params.region],
        ['Грунт', SOILS[params.soil]?.name || params.soil],
        ['Материал', MATERIALS[params.material]?.nameRu || params.material],
        ['Этажи', `${params.floors}`],
        ['Биіктілік', `${params.floors * params.floorHeight} м`],
        ['Этаж биіктілігі', `${params.floorHeight} м`],
        ['Площадь', `${params.buildingWidth} x ${params.buildingLength} м`],
        ['Интенсивность MSK-64', `${params.intensity} баллов`],
        ['Коэффициент важности', `${params.importance}`],
      ];

      paramRows.forEach(([label, value]) => {
        y += 6;
        doc.text(`${label}:`, margin, y);
        doc.setTextColor(200, 200, 200);
        doc.text(String(value), margin + 60, y);
        doc.setTextColor(180, 180, 180);
      });

      // ── Section 2: Analysis Results ──
      y += 12;
      doc.setFontSize(14);
      doc.setTextColor(100, 200, 255);
      doc.text('2. Результаты расчёта (Блок 6)', margin, y);

      doc.setFontSize(10);
      doc.setTextColor(180, 180, 180);

      const resultRows = [
        ['Safety Index (K_s)', `${results.safetyIndex.toFixed(3)}`],
        ['Запас прочности', results.safetyIndex >= 1.0 ? 'Достаточен' : 'Недостаточен'],
        ['Предельный балл выдержки', `${results.limitingIntensity} балл(ов) MSK-64`],
        ['Статус', results.statusText],
        ['Сдвиг основания', `${results.seismicLoad.baseShear.toFixed(1)} т`],
        ['Вес здания', `${results.seismicLoad.buildingWeight} т`],
        ['PGA (пиковое ускорение)', `${results.seismicLoad.pga.toFixed(3)} g`],
        ['Макс. смещение верха', `${results.maxTopDisplacement.toFixed(1)} см`],
        ['Макс. межэтажный дрейф', `${results.maxInterstoryDrift.toFixed(2)}%`],
        ['Уровень риска', `${results.riskPercentage}%`],
      ];

      resultRows.forEach(([label, value]) => {
        y += 6;
        doc.text(`${label}:`, margin, y);
        doc.setTextColor(200, 200, 200);
        doc.text(String(value), margin + 70, y);
        doc.setTextColor(180, 180, 180);
      });

      // Status highlighting
      if (results.safetyIndex < 1.0) {
        y += 12;
        doc.setFillColor(220, 20, 60);
        doc.rect(margin, y, pageWidth - 2 * margin, 12, 'F');
        doc.setFontSize(12);
        doc.setTextColor(255, 255, 255);
        doc.text('ВНИМАНИЕ! Статус: ' + results.statusText, margin + 5, y + 8);
      }

      // ── Section 3: Floor-by-Floor Analysis ──
      y += 20;
      doc.setFontSize(14);
      doc.setTextColor(100, 200, 255);
      doc.text('3. Анализ по этажам (Блок 6)', margin, y);

      // Table header
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      y += 8;

      doc.setFillColor(30, 41, 65);
      doc.rect(margin, y - 4, pageWidth - 2 * margin, 8, 'F');
      doc.setTextColor(200, 200, 200);
      doc.text('Этаж', margin + 5, y);
      doc.text('Дрейф (%)', margin + 35, y);
      doc.text('Смещение (см)', margin + 65, y);
      doc.text('Напряжение', margin + 105, y);
      doc.text('Статус', margin + 140, y);

      // Floor data rows
      results.interstoryDriftPerFloor.forEach((drift, i) => {
        y += 5;
        doc.setTextColor(180, 180, 180);
        doc.text(`${i + 1}`, margin + 5, y);
        doc.text(drift.toFixed(2), margin + 35, y);
        doc.text(results.topDisplacementPerFloor[i].toFixed(1), margin + 65, y);
        doc.text(results.stressProfile[i].toFixed(3), margin + 105, y);

        const status = results.stressProfile[i] > 0.7
          ? 'Критично'
          : results.stressProfile[i] > 0.3
            ? 'Жоғары'
            : 'Сау';
        doc.text(status, margin + 140, y);
      });

      // ── Section 4: Seismogram Summary ──
      y += 15;
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(14);
      doc.setTextColor(100, 200, 255);
      doc.text('4. Сейсмограмма (Блок 7)', margin, y);

      doc.setFontSize(10);
      doc.setTextColor(180, 180, 180);
      y += 8;

      const seismogramStats = [
        ['Продолжительность', `${results.seismogram.length * 0.02} с`],
        ['Количество точек', `${results.seismogram.length}`],
        ['Максимальная амплитуда', `${Math.max(...results.seismogram.map((d: any) => Math.abs(d.amplitude))).toFixed(4)} g`],
        ['Средняя амплитуда', `${(results.seismogram.reduce((sum: number, d: any) => sum + Math.abs(d.amplitude), 0) / results.seismogram.length).toFixed(4)} g`],
      ];

      seismogramStats.forEach(([label, value]) => {
        y += 6;
        doc.text(`${label}:`, margin, y);
        doc.setTextColor(200, 200, 200);
        doc.text(String(value), margin + 60, y);
        doc.setTextColor(180, 180, 180);
      });

      // ── Section 5: Risk Assessment ──
      y += 15;
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(14);
      doc.setTextColor(100, 200, 255);
      doc.text('5. Оценка риска (Блок 8)', margin, y);

      doc.setFontSize(10);
      doc.setTextColor(180, 180, 180);
      y += 8;

      const riskRows = [
        ['Уровень риска', `${results.riskPercentage}%`],
        ['Категория', results.riskLevel],
        ['Категория риска', results.riskPercentage < 25 ? 'Низкий' : results.riskPercentage < 50 ? 'Средний' : results.riskPercentage < 75 ? 'Высокий' : 'Критический'],
        ['Интенсивность MSK-64', `${params.intensity}/10`],
        ['Предельная интенсивность', `${results.limitingIntensity}/10`],
      ];

      riskRows.forEach(([label, value]) => {
        y += 6;
        doc.text(`${label}:`, margin, y);
        doc.setTextColor(200, 200, 200);
        doc.text(String(value), margin + 60, y);
        doc.setTextColor(180, 180, 180);
      });

      // ── Footer ──
      y += 25;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text('SEISMOSCAN 4.0 — Физико-математическая оценка сейсмостойкости', margin, 280);
      doc.text('Внимание: Настоящий отчёт основан на упрощённой модели расчёта.', margin, 285);
      doc.text('Для точной оценки рекомендуется консультация с инженером-сейсмологом.', margin, 290);

      // Save
      doc.save(`SEISMOSCAN_report_${formatDate().replace(/\s/g, '_')}.pdf`);

      setGenerated(true);
      setTimeout(() => setGenerated(false), 3000);
    } catch (error) {
      console.error('PDF generation error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/30">
          <FileText className="h-5 w-5 text-rose-400" />
        </div>
        <h2 className="text-xl font-bold text-white">Блок 9 — PDF есеп / Report</h2>
      </div>

      {/* Report Content Preview */}
      <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-6 mb-6">
        <div className="border border-slate-700/50 rounded-lg p-4 bg-slate-900/50">
          <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
            <h3 className="text-lg font-bold text-white">SEISMOSCAN 4.0</h3>
            <div className="text-xs text-slate-500">
              {formatDate()}
            </div>
          </div>

          <div className="space-y-3 text-sm max-h-80 overflow-y-auto">
            <div>
              <span className="text-slate-500">Регион:</span>
              <span className="text-slate-300 ml-2">{params.region}</span>
            </div>
            <div>
              <span className="text-slate-500">Материал:</span>
              <span className="text-slate-300 ml-2">{MATERIALS[params.material]?.nameRu}</span>
            </div>
            <div>
              <span className="text-slate-500">Этажи:</span>
              <span className="text-slate-300 ml-2">{params.floors}</span>
            </div>
            <div>
              <span className="text-slate-500">Интенсивность MSK-64:</span>
              <span className="text-slate-300 ml-2">{params.intensity} балл</span>
            </div>

            {results && (
              <>
                <div className="border-t border-slate-700 pt-3 mt-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-slate-500">K_s:</span>
                      <span className="text-cyan-300 font-bold ml-2">{results.safetyIndex.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Предельный балл:</span>
                      <span className="text-violet-300 font-bold ml-2">{results.limitingIntensity} балл</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Смещение верха:</span>
                      <span className="text-amber-300 font-bold ml-2">{results.maxTopDisplacement.toFixed(1)} см</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Макс. дрейф:</span>
                      <span className="text-rose-300 font-bold ml-2">{results.maxInterstoryDrift.toFixed(2)}%</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500">Статус:</span>
                      <span
                        className={cn(
                          'font-bold ml-2',
                          results.safetyIndex < 1.0 ? 'text-rose-400' : 'text-emerald-400',
                        )}
                      >
                        {results.statusText}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {uploadedImage && (
            <div className="mt-4">
              <img
                src={uploadedImage}
                alt="Building scan"
                className="w-full h-20 object-cover rounded border border-slate-700/50"
              />
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4">
        <button
          onClick={generatePDF}
          disabled={isGenerating || !results}
          className={cn(
            'px-6 py-3 rounded-xl font-medium text-sm flex items-center gap-2',
            'transition-all duration-200',
            results
              ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white hover:from-rose-400 hover:to-pink-400 hover:shadow-lg hover:shadow-rose-500/30'
              : 'bg-slate-700 text-slate-500 cursor-not-allowed',
          )}
        >
          {isGenerating ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Генерация PDF...
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Жүкпақтыру PDF / Download PDF
            </>
          )}
        </button>

        {generated && (
          <div className="flex items-center gap-2 text-emerald-400">
            <Check className="h-4 w-4" />
            <span className="text-sm">Отчёт сгенерирован!</span>
          </div>
        )}
      </div>

      {/* Info Note */}
      <div className="mt-6 p-4 bg-slate-800/30 border border-slate-700/50 rounded-xl">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium text-slate-300 mb-1">О отчёте:</h4>
            <p className="text-sm text-slate-400">
              PDF-отчёт включает полный физико-математический анализ: входные параметры,
              результаты расчётов (K_s, дрейф, смещения), данные сейсмограммы,
              оценку риска по шкале MSK-64 и выводы о сейсмостойкости здания.
              Отчёт соответствует методике SEISMOSCAN 4.0.
            </p>
            <p className="text-xs text-slate-500 mt-2">
              Примечание: расчёт выполняется по упрощённой инженерной модели.
              Точные оценки требуют согласования с проектными нормами и правилами.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
