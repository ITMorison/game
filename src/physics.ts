/**
 * SEISMOSCAN 4.0 — Physics Calculation Engine
 *
 * Физико-математический расчёт сейсмостойкости зданий.
 *
 * Модель основана на:
 *  - Шкале MSK-64 (Medvedev-Sponheuer-Karnik)
 *  — Модуль расчёта сейсмической нагрузки ( base shear )
 *  — Модель оценки несущей способности здания
 *  — Расчёте коэффициента запаса прочности (Safety Index K_s)
 *  — Расчёте межэтажного дрейфа и максимального смещения верха
 *  — Генерации сейсмограммы (синтетическая огибающая)
 */

import {
  AnalysisResult,
  BuildingMaterial,
  BuildingParams,
  CapacityResult,
  MaterialProps,
  SeismicLoad,
} from './types';
import {
  DRIFT_LIMITS,
  MATERIALS,
  MSK_SCALE,
  intensityToPGA,
  pgaToDescription,
  REGIONS,
  SOILS,
} from './data/msk64';

// ── Standard Constants ───────────────────────────────────────────
const G = 9.80665; // м/с² — ускорение свободного падения
const TON_TO_KN = 9.81; // 1 тонна = 9.81 кН
const DEFAULT_FLOOR_WEIGHT = 0.8; // т/м² — распределенный вес на этаж (типично 0.5–1.0)
const FLOOR_WEIGHT_FACTOR = 0.7; // коэффициент учёта перекрытий

// ── Main Calculation Engine ──────────────────────────────────────
export class SeismicCalculator {
  /**
   * Полный расчёт сейсмостойкости здания по входным параметрам.
   *
   * @param params — параметры здания и нагрузки
   * @returns AnalysisResult — результаты полного анализа
   */
  static calculate(params: BuildingParams): AnalysisResult {
    const material = MATERIALS[params.material] ?? MATERIALS.concrete;
    const soil = SOILS[params.soil] ?? SOILS.I;
    const region = REGIONS.find((r) => r.id === params.region) ?? REGIONS[4];

    // ── Шаг 1: PGA (пиковое ускорение) ───────────────────────────
    const pga = SeismicCalculator.intensityToPGAWithRegion(
      params.intensity,
      region
    );

    // ── Шаг 2: Вес здания ───────────────────────────────────────
    const buildingWeight = SeismicCalculator.calculateBuildingWeight(
      params,
      material
    );

    // ── Шаг 3: Сейсмическая нагрузка ─────────────────────────────
    const seismicLoad = SeismicCalculator.calculateSeismicLoad(
      pga,
      buildingWeight,
      soil,
      params.intensity,
      params,
      material
    );

    // ── Шаг 4: Несущая способность здания ────────────────────────
    const capacity = SeismicCalculator.calculateCapacity(
      params,
      material,
      soil
    );

    // ── Шаг 5: Коэффициент запаса прочности ───────────────────────
    const safetyIndex = SeismicCalculator.calculateSafetyIndex(
      capacity,
      seismicLoad
    );

    // ── Шаг 6: Предельный балл (макс. интенсивность выдержки) ────
    const limitingIntensity = SeismicCalculator.calculateLimitingIntensity(
      params,
      material,
      soil,
      region,
      capacity,
      seismicLoad.buildingWeight
    );

    // ── Шаг 7: Смещения и дрейф ───────────────────────────────────
    const driftAndDisplacement = SeismicCalculator.calculateDriftAndDisplacement(
      params,
      seismicLoad,
      capacity,
      material
    );

    // ── Шаг 8: Профиль напряжений (для 3D визуализации) ───────────
    const stressProfile = SeismicCalculator.calculateStressProfile(
      params.floors,
      safetyIndex,
      seismicLoad.pga
    );

    // ── Шаг 9: Сейсмограмма ───────────────────────────────────────
    const seismogram = SeismicCalculator.generateSeismogram(
      params.intensity,
      pga,
      params.floors
    );

    // ── Шаг 10: Статус и уровень риска ────────────────────────────
    const status = SeismicCalculator.determineStatus(safetyIndex);
    const risk = SeismicCalculator.calculateRiskLevel(
      safetyIndex,
      params.intensity,
      limitingIntensity
    );

    return {
      safetyIndex,
      limitingIntensity,
      status: status.status,
      statusText: status.text,
      statusColor: status.color,
      maxTopDisplacement: driftAndDisplacement.maxTopDisplacement,
      maxInterstoryDrift: driftAndDisplacement.maxInterstoryDrift,
      interstoryDriftPerFloor: driftAndDisplacement.interstoryDriftPerFloor,
      topDisplacementPerFloor: driftAndDisplacement.topDisplacementPerFloor,
      seismicLoad,
      capacity,
      stressProfile,
      seismogram,
      riskLevel: risk.level,
      riskPercentage: risk.percentage,
    };
  }

  // ───────────────────────────────────────────────────────────────
  //  Individual calculation methods
  // ───────────────────────────────────────────────────────────────

  /**
   * Преобразует интенсивность MSK-64 в PGA (g) с учётом региона.
   * Использует среднее значение PGA для интенсивности, модифицированное
   * региональным коэффициентом.
   */
  private static intensityToPGAWithRegion(
    intensity: number,
    region: { pga: number; maxIntensity: number }
  ): number {
    const basePGA = intensityToPGA(intensity);

    // Региональная коррекция
    const regionFactor = region.pga / 0.3; // 0.3g — условная норма
    const correctedPGA = basePGA * Math.min(Math.max(regionFactor, 0.5), 2.0);

    // Не превышаем максимальную интенсивность региона
    if (intensity > region.maxIntensity) {
      return correctedPGA * 1.5;
    }

    return correctedPGA;
  }

  /**
   * Рассчитывает вес здания (т).
   * W = площадь * высота * плотность + коэффициент перекрытий
   */
  private static calculateBuildingWeight(
    params: BuildingParams,
    material: MaterialProps
  ): number {
    const floorArea = params.buildingWidth * params.buildingLength;
    const totalHeight = params.floors * params.floorHeight;

    // Вес стен (объём * плотность)
    const wallVolume =
      2 *
      (params.buildingWidth + params.buildingLength) *
      totalHeight *
      0.3; // 30 см толщина стен

    const wallWeight = wallVolume * material.density * 0.001; // в тоннах

    // Вес перекрытий (на каждый этаж)
    const floorWeight = floorArea * DEFAULT_FLOOR_WEIGHT * FLOOR_WEIGHT_FACTOR;

    // Общий вес
    const totalWeight = wallWeight + floorWeight * params.floors;

    return Math.round(totalWeight);
  }

  /**
   * Рассчитывает сейсмическую нагрузку (base shear).
   * V = Cs * W, где Cs = PGA / (R * Ie) * коэффициент грунта
   */
  private static calculateSeismicLoad(
    pga: number,
    weight: number,
    soil: { amplification: number },
    intensity: number,
    params: BuildingParams,
    material: MaterialProps
  ): SeismicLoad {
    const importanceFactor = params.importance; // Ie
    const responseFactor = material.responseFactor; // R
    const soilFactor = soil.amplification;

    // Сейсмический коэффициент
    const seismicCoefficient = (pga / (responseFactor * importanceFactor)) * soilFactor;

    // Сдводная сила (base shear)
    const baseShear = seismicCoefficient * weight;

    return {
      pga,
      soilFactor,
      seismicCoefficient,
      baseShear: Math.round(baseShear * 10) / 10,
      buildingWeight: weight,
    };
  }

  /**
   * Рассчитывает несущую способность здания.
   * V_capacity = baseCapacity * floors * ductility * (R/3) * soilFactor
   */
  private static calculateCapacity(
    params: BuildingParams,
    material: MaterialProps,
    soil: { amplification: number }
  ): CapacityResult {
    const baseCapacity = material.baseCapacity;
    const ductility = material.ductility;
    const responseFactor = material.responseFactor;
    const soilFactor = soil.amplification;

    // Поправка на высоту (меньше устойчивость для высотных зданий)
    const heightFactor = Math.pow(params.floors, -0.15);

    // Поправка на плотность строительства
    const densityFactor = Math.min(
      Math.pow(params.buildingWidth * params.buildingLength, 0.3) * 0.8 + 0.6,
      1.3
    );

    // Несущая способность на этаж
    const capacityPerFloor =
      baseCapacity *
      (responseFactor / 3.0) *
      Math.sqrt(ductility) *
      densityFactor;

    // Суммарная несущая способность
    const totalCapacity = capacityPerFloor * params.floors * heightFactor * soilFactor;

    return {
      totalCapacity: Math.round(totalCapacity * 10) / 10,
      capacityPerFloor: Math.round(capacityPerFloor * 100) / 100,
      materialFactor: material.ductility,
      ductility,
      responseFactor,
    };
  }

  /**
   * Коэффициент запаса прочности: K_s = Capacity / Seismic_Load
   */
  private static calculateSafetyIndex(
    capacity: CapacityResult,
    load: SeismicLoad
  ): number {
    if (load.baseShear === 0) return Infinity;
    return Math.round((capacity.totalCapacity / load.baseShear) * 1000) / 1000;
  }

  /**
   * Предельный балл MSK-64 — максимальная интенсивность,
   * при которой здание выдерживает (K_s >= 1.0).
   * Бинарный поиск по шкале 1–10.
   */
  private static calculateLimitingIntensity(
    params: BuildingParams,
    material: MaterialProps,
    soil: { amplification: number },
    region: { pga: number; maxIntensity: number },
    capacity: CapacityResult,
    buildingWeight: number
  ): number {
    const originalIntensity = params.intensity;

    let low = 1;
    let high = 10;
    let result = 1;

    // Бинарный поиск
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);

      const testParams: BuildingParams = { ...params, intensity: mid };
      const testLoad = SeismicCalculator.calculateSeismicLoad(
        SeismicCalculator.intensityToPGAWithRegion(mid, region),
        buildingWeight, // фактический вес здания
        soil,
        mid,
        testParams,
        material
      );

      const testCapacity = SeismicCalculator.calculateCapacity(
        testParams,
        material,
        soil
      );

      const ks = testCapacity.totalCapacity / testLoad.baseShear;

      if (ks >= 1.0) {
        result = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }

    return result;
  }

  /**
   * Рассчитывает межэтажный дрейф и максимальное смещение верха.
   *
   * Использует модель прогиба стержня с распределённой нагрузкой.
   * Профиль смещения приближён к синусоиде первой формы колебания:
   *   δ(x) = δ_max * (x/H)^(1.5)
   *
   * @returns interstoryDriftPerFloor (%), topDisplacementPerFloor (см)
   */
  private static calculateDriftAndDisplacement(
    params: BuildingParams,
    load: SeismicLoad,
    capacity: CapacityResult,
    material: MaterialProps
  ): {
    maxTopDisplacement: number;
    maxInterstoryDrift: number;
    interstoryDriftPerFloor: number[];
    topDisplacementPerFloor: number[];
  } {
    const H = params.floors * params.floorHeight; // высота здания, м

    // ── Максимальное смещение верха (см) ─────────────────────────────
    // Формула: δ_max = (PGA * T²) / (4π²) * (R / Ie) * soilFactor
    // где T = 0.08 * H^0.75 — период собственного колебания
    const T = 0.08 * Math.pow(H, 0.75); // период, с
    const R = material.responseFactor;
    const Ie = params.importance;
    const soilFactor = load.soilFactor;
    const pga = load.pga;

    // Смещение верха в метрах
    const maxDisplacementM =
      (pga * T * T) / (4 * Math.PI * Math.PI) * (R / Ie) * soilFactor;

    // Ограничения: не более 5% высоты, не менее 0.01%
    const clampedDisp = Math.min(
      Math.max(maxDisplacementM, H * 0.0001),
      H * 0.05
    );

    const maxTopDisplacement = Math.round(clampedDisp * 100 * 100) / 100; // см

    // ── Профиль смещения по этажам ──────────────────────────────────
    // δ_floor(i) = δ_max * (i/n)^1.5 — первая форма колебания
    const topDisplacementPerFloor: number[] = [];
    const interstoryDriftPerFloor: number[] = [];

    let prevDisplacement = 0;

    for (let i = 1; i <= params.floors; i++) {
      const ratio = Math.pow(i / params.floors, 1.5);
      const displacement = clampedDisp * ratio;
      topDisplacementPerFloor.push(
        Math.round((displacement * 100) * 100) / 100 // см
      );

      // Межэтажный дрейф (%)
      const storyDrift = displacement - prevDisplacement;
      const floorHeight = params.floorHeight;
      const driftRatio =
        floorHeight > 0 ? (storyDrift / floorHeight) * 100 : 0;
      interstoryDriftPerFloor.push(
        Math.round(driftRatio * 1000) / 1000
      );

      prevDisplacement = displacement;
    }

    const maxInterstoryDrift = Math.max(...interstoryDriftPerFloor);

    return {
      maxTopDisplacement,
      maxInterstoryDrift: Math.round(maxInterstoryDrift * 1000) / 1000,
      interstoryDriftPerFloor,
      topDisplacementPerFloor,
    };
  }

  /**
   * Профиль напряжений для 3D-визуализации.
   * Возвращает массив значений от 0 (зелёный — без нагрузки) до 1 (красный — критический).
   * Верхние этажи более подвержены нагрузке (первая форма колебания).
   */
  private static calculateStressProfile(
    floors: number,
    safetyIndex: number,
    pga: number
  ): number[] {
    const profile: number[] = [];

    for (let i = 1; i <= floors; i++) {
      // Напряжение возрастает с высотой (первая форма колебания)
      const heightFactor = Math.pow(i / floors, 1.5);

      // Нормируем на коэффициент запаса прочности и PGA
      const stress = Math.min(
        1.0,
        heightFactor * (0.3 + 0.7 * (pga / 0.4)) * (1.0 / Math.max(0.01, safetyIndex))
      );

      profile.push(Math.round(stress * 1000) / 1000);
    }

    return profile;
  }

  /**
   * Генерирует синтетическую сейсмограмму.
   * Использует модель Блая (Brune) с модификацией полосы пропускания.
   *
   * @param intensity — интенсивность MSK-64
   * @param pga — пиковое ускорение (g)
   * @param floors — количество этажей (влияет на спектр)
   * @returns массив точек {time, amplitude}
   */
  private static generateSeismogram(
    intensity: number,
    pga: number,
    floors: number
  ): { time: number; amplitude: number }[] {
    const points: { time: number; amplitude: number }[] = [];
    const duration = Math.min(intensity * 2, 15); // секунд
    const dt = 0.02; // шаг дискретизации, с
    const nPoints = Math.floor(duration / dt);

    // Параметры модели Блая
    const fc = 1.0 / (0.5 * duration); // центральная частота (Гц)
    const fPeak = Math.max(0.5, 3.0 / Math.log(floors + 2)); // пиковая частота
    const omega = 2 * Math.PI * fPeak;

    // Огибающая (кусочно-линейная)
    const envelope = (t: number): number => {
      if (t < duration * 0.3) {
        return (t / (duration * 0.3)) * 0.5 + 0.5;
      }
      if (t < duration * 0.6) {
        return 1.0;
      }
      if (t < duration * 0.85) {
        return 1.0 - ((t - duration * 0.6) / (duration * 0.45)) * 0.7;
      }
      return 0.3 - ((t - duration * 0.85) / (duration * 0.15)) * 0.3;
    };

    // Многополосный шум с модуляцией
    for (let i = 0; i < nPoints; i++) {
      const t = i * dt;
      const env = envelope(t);

      // Суперпозиция нескольких частот
      let signal = 0;
      const components = [
        { freq: fPeak, amp: 1.0 },
        { freq: fPeak * 1.7, amp: 0.4 },
        { freq: fPeak * 0.5, amp: 0.3 },
        { freq: fPeak * 2.3, amp: 0.2 },
      ];

      for (const comp of components) {
        const phase = (2 * Math.PI * comp.freq * t) % (2 * Math.PI);
        // Добавляем небольшую случайность для реалистичности
        const noise = (Math.sin(t * 7.3 + comp.freq * 11) * 0.15);
        signal += comp.amp * Math.sin(phase + noise) * (1 + noise);
      }

      // Фильтрация Блая: 2*(πf*fc) / (1 + (πf*fc)²)
      const bln = 2 * (omega * fc) / (1 + Math.pow(omega * fc, 2));

      // Масштабируем на PGA
      let amplitude = signal * env * bln * pga * 0.35;

      // Затухание затлённой части
      if (t > duration * 0.85) {
        amplitude = amplitude * (1 - (t - duration * 0.85) / (duration * 0.15));
      }

      points.push({
        time: Math.round(t * 100) / 100,
        amplitude: Math.round(amplitude * 10000) / 10000,
      });
    }

    return points;
  }

  /**
   * Определяет статус безопасности здания.
   */
  private static determineStatus(safetyIndex: number): {
    status: string;
    text: string;
    color: string;
  } {
    if (safetyIndex < 0.5) {
      return {
        status: 'critical',
        text: 'ҚАУІПТІ (ОПАСНО)',
        color: '#ef4444',
      };
    }
    if (safetyIndex < 1.0) {
      return {
        status: 'warning',
        text: 'ҚАУІПТІ (Опасно)',
        color: '#f59e0b',
      };
    }
    if (safetyIndex < 1.5) {
      return {
        status: 'safe',
        text: 'ҚАУІПСІЗ (Безопасно)',
        color: '#22c55e',
      };
    }
    return {
      status: 'safe',
      text: 'ҚАУІПСІЗ (Безопасно)',
      color: '#22c55e',
    };
  }

  /**
   * Рассчитывает уровень риска (0–100%) и категорию.
   */
  private static calculateRiskLevel(
    safetyIndex: number,
    intensity: number,
    limitingIntensity: number
  ): { level: 'low' | 'medium' | 'high' | 'extreme'; percentage: number } {
    // Процент риска: чем ниже K_s, тем выше риск
    let percentage: number;

    if (safetyIndex >= 2.0) {
      percentage = Math.max(0, 50 - safetyIndex * 20);
    } else if (safetyIndex >= 1.0) {
      percentage = 30 + (1.0 - safetyIndex) * 50;
    } else {
      percentage = 80 + (1.0 - safetyIndex) * 20;
    }

    percentage = Math.max(0, Math.min(100, percentage));

    // Учитываем превышение запрошенного балла предельного
    const exceedFactor = intensity > limitingIntensity ? (intensity - limitingIntensity) / 10 : 0;
    percentage = Math.min(100, percentage + exceedFactor * 100);

    let level: 'low' | 'medium' | 'high' | 'extreme';
    if (percentage < 25) level = 'low';
    else if (percentage < 50) level = 'medium';
    else if (percentage < 75) level = 'high';
    else level = 'extreme';

    return {
      level,
      percentage: Math.round(percentage),
    };
  }
}

// ── Utility: Stress to color (heatmap) ───────────────────────────
/**
 * Преобразует значение напряжения (0..1) в цвет.
 * 0 = зелёный (#22c55e), 0.5 = жёлтый (#f59e0b), 1 = красный (#ef4444)
 */
export function stressToColor(stress: number): string {
  const t = Math.max(0, Math.min(1, stress));

  // Интерполяция между зелёным и красным
  const r = Math.round(255 * t);
  const g = Math.round(255 * (1 - t) * (1 - t * 0.7));
  const b = 0;

  return `rgb(${r}, ${g}, ${b})`;
}

// ── Utility: Floor status description ────────────────────────────
export function floorStatusDescription(stress: number): string {
  if (stress < 0.3) return 'Сау, жоғары деңгейді көрсетеді';
  if (stress < 0.6) return 'Қауіпсіз, жұйқырүйлі';
  if (stress < 0.8) return 'Негізгі қауіп, мониторинг керек';
  if (stress < 0.95) return 'Жоғары қауіп, жұқтыру қажет';
  return 'Түйіндік қауіп, сіріқтау мүмкін';
}

// ── Utility functions are already exported individually above ────
export type { AnalysisResult };
