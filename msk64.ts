/**
 * SEISMOSCAN 4.0 — Справочные данные по шкале MSK-64
 * Medvedev-Sponheuer-Karnik (1964)
 */

import { BuildingMaterial, MaterialProps, SeismicRegion, SoilCategory, SoilProps } from '../types';

// ── MSK-64 Scale Definition ───────────────────────────────────
export interface MSKScaleEntry {
  intensity: number;
  label: string;
  roman: string;
  pgaMin: number; // g
  pgaMax: number; // g
  description: string;
  effects: string[];
}

export const MSK_SCALE: MSKScaleEntry[] = [
  {
    intensity: 1,
    label: 'I',
    roman: 'I',
    pgaMin: 0.0,
    pgaMax: 0.005,
    description: 'Оценить нельзя. Тremor не ощущается.',
    effects: ['Не ощущается'],
  },
  {
    intensity: 2,
    label: 'II',
    roman: 'II',
    pgaMin: 0.005,
    pgaMax: 0.01,
    description: 'Очень слабый. Ощущается только людьми в лежачем положении.',
    effects: ['Ощущается в покое'],
  },
  {
    intensity: 3,
    label: 'III',
    roman: 'III',
    effects: [
      'Дрожь стен, столешниц',
      'Звон колоколов',
      'Ощущение шелеста в ушах',
    ],
    description: 'Слабый. Ощущается стоящими людьми, дрожь небольших предметов.',
    pgaMin: 0.01,
    pgaMax: 0.03,
  },
  {
    intensity: 4,
    label: 'IV',
    roman: 'IV',
    effects: [
      'Дрожь столов, деревянных предметов',
      'Звон боковых колокольных',
      'Видна дрожь воды в стаканах',
    ],
    description: 'Лёгкий. Ощущается многими, дрожь построек.',
    pgaMin: 0.03,
    pgaMax: 0.06,
  },
  {
    intensity: 5,
    label: 'V',
    roman: 'V',
    effects: [
      'Колебания ламп, предметов на стенах',
      'Дрожь печей, труб',
      'Задействованы колокола звонника',
    ],
    description: 'Умеренный. Ощущается на улие, дрожь зданий.',
    pgaMin: 0.06,
    pgaMax: 0.12,
  },
  {
    intensity: 6,
    label: 'VI',
    roman: 'VI',
    effects: [
      'Дрожь значительная, заметная бегущим',
      'Разбегаются предметы с полок',
      'Покачиваются высокие растения',
    ],
    description: 'Сильный. Удары в стены, шум, разбегаются мелкие предметы.',
    pgaMin: 0.12,
    pgaMax: 0.25,
  },
  {
    intensity: 7,
    label: 'VII',
    roman: 'VII',
    effects: [
      'Нарушено равновесие стоящих людей',
      'Покачиваются высокие деревья',
      'Может поцарапать стены',
    ],
    description: 'Очень сильный. Может причинить лёгкое повреждение слабым зданиям.',
    pgaMax: 0.40,
    pgaMin: 0.25,
  },
  {
    intensity: 8,
    label: 'VIII',
    roman: 'VIII',
    effects: [
      'Повреждения в виде щелей и трещин',
      'Масса людей испытывает трудности с равновесием',
      'Опрокидываются деревья, мачты',
    ],
    description: 'Очень сильный разрушительный. Значительные повреждения зданий.',
    pgaMin: 0.40,
    pgaMax: 0.60,
  },
  {
    intensity: 9,
    label: 'IX',
    roman: 'IX',
    effects: [
      'Повреждение стен, перекрытий',
      'Частичное разрушение несущих конструкций',
      'Опрокидываются большинство деревьев',
    ],
    description: 'Разрушительный. Очень тяжёлые повреждения, частичное разрушение.',
    pgaMin: 0.60,
    pgaMax: 0.90,
  },
  {
    intensity: 10,
    label: 'X',
    roman: 'X',
    effects: [
      'Разрушение большинства зданий',
      'Смещаются фундаменты',
      'Опрокидываются почти все деревья',
    ],
    description: 'Катастрофический. Полное или почти полное разрушение многоквартирных зданий.',
    pgaMin: 0.90,
    pgaMax: 2.0,
  },
];

// ── Materials (Материалы зданий) ───────────────────────────────
export const MATERIALS: Record<BuildingMaterial, MaterialProps> = {
  concrete: {
    id: 'concrete',
    name: 'Железобетон',
    nameKz: 'Темірбетон',
    nameRu: 'Железобетон (ЖБ)',
    nameEn: 'Reinforced concrete (RC)',
    color: '#38bdf8',
    baseCapacity: 15.0, // т/этаж
    ductility: 4.5,
    responseFactor: 6.0,
    density: 2500,
    description: 'Железобетонные конструкции с хорошей пластичностью и ударной нагрузкой.',
  },
  brick: {
    id: 'brick',
    name: 'Кирпич',
    nameKz: 'Кірпіш қалау',
    nameRu: 'Кирпичная кладка',
    nameEn: 'Brick masonry',
    color: '#f59e0b',
    baseCapacity: 9.0,
    ductility: 1.5,
    responseFactor: 2.5,
    density: 1800,
    description: 'Кирпичные стены с умеренной прочностью, но низкой пластичностью.',
  },
  panel: {
    id: 'panel',
    name: 'Панель',
    nameKz: 'Панельді үй',
    nameRu: 'Панельный дом',
    nameEn: 'Panel building',
    color: '#a78bfa',
    baseCapacity: 7.0,
    ductility: 2.0,
    responseFactor: 3.0,
    density: 1200,
    description: 'Панельные стены — лёгкие, но менее устойчивые к сейсмическим нагрузкам.',
  },
};

// ── Soil Categories (Категории грунта) ─────────────────────────
export const SOILS: Record<SoilCategory, SoilProps> = {
  I: {
    id: 'I',
    name: 'I категория',
    nameKz: 'I санат',
    nameEn: 'Category I (hard soil)',
    description: 'Твёрдый грунт (скаловая основа, глина, песок плотный). Наименьшее усиление.',
    amplification: 1.0,
    vs30: 800,
  },
  II: {
    id: 'II',
    name: 'II категория',
    nameKz: 'II санат',
    nameEn: 'Category II (medium soil)',
    description: 'Средней твёрдости грунт (супесь, мягкий песок, слегка жидкая глина).',
    amplification: 1.3,
    vs30: 400,
  },
   III: {
    id: 'III',
    name: 'III категория',
    nameKz: 'III санат',
    nameEn: 'Category III (soft soil)',
    description: 'Мягкий грунт (жидкая или твёрдая глина, торф). Наибольшее усиление.',
    amplification: 1.6,
    vs30: 200,
  },
};

// ── Seismic Regions (Регионы Казахстана и соседей) ──────────────
export const REGIONS: SeismicRegion[] = [
  {
    id: 'almaty',
    name: 'Алматы',
    nameKz: 'Алматы',
    nameEn: 'Almaty',
    description: 'Сейсмический район IV по ПСКО-2. Полоса Алатау.',
    maxIntensity: 8,
    pga: 0.4,
  },
  {
    id: 'altau',
    name: 'Алтай',
    nameKz: 'Алтай',
    nameEn: 'Altai',
    description: 'Сейсмический район V по ПСКО-2. Граница Алтая.',
    maxIntensity: 9,
    pga: 0.7,
  },
  {
    id: 'chuya',
    name: 'Чуя-Батыр',
    nameKz: 'Шу',
    nameEn: 'Chuya-Batyr',
    description: 'Умеренно сейсмичный район.',
    maxIntensity: 6,
    pga: 0.15,
  },
  {
    id: 'baikonur',
    name: 'Байконур',
    nameKz: 'Байқоңыр',
    nameEn: 'Baikonur',
    description: 'Сейсмический район III по ПСКО-2.',
    maxIntensity: 5,
    pga: 0.06,
  },
  {
    id: 'astana',
    name: 'Нур-Султан',
    nameKz: 'Нұр-Сұлтан',
    nameEn: 'Nur-Sultan',
    description: 'Сейсмический район II по ПСКО-2.',
    maxIntensity: 4,
    pga: 0.03,
  },
  {
    id: 'shymkent',
    name: 'Шымкент',
    nameKz: 'Шымкент',
    nameEn: 'Shymkent',
    description: 'Сейсмический район III по ПСКО-2.',
    maxIntensity: 6,
    pga: 0.13,
  },
  {
    id: 'custom',
    name: 'Другой регион',
    nameKz: 'Басқа аймақ',
    nameEn: 'Other region',
    description: 'Индивидуальный ввод параметров.',
    maxIntensity: 10,
    pga: 0.3,
  },
];

// ── Drift Limits (Предельные дрейфы) ───────────────────────────
export const DRIFT_LIMITS: Record<BuildingMaterial, number> = {
  concrete: 0.02, // 2%
  brick: 0.015, // 1.5%
  panel: 0.012, // 1.2%
};

// ── Helper Functions ─────────────────────────────────────────────
export function getMaterialById(id: BuildingMaterial): MaterialProps {
  return MATERIALS[id];
}

export function getSoilById(id: SoilCategory): SoilProps {
  return SOILS[id];
}

export function getRegionById(id: string): SeismicRegion | undefined {
  return REGIONS.find((r) => r.id === id);
}

export function intensityToPGA(intensity: number): number {
  if (intensity <= 1) return 0.002;
  if (intensity >= 10) return 0.9;
  const idx = MSK_SCALE.findIndex((e) => e.intensity >= intensity);
  const entry = MSK_SCALE[idx >= 0 ? idx : MSK_SCALE.length - 1];
  return (entry.pgaMin + entry.pgaMax) / 2;
}

export function pgaToDescription(pga: number): string {
  const entry = MSK_SCALE.reduce((prev, curr) =>
    Math.abs(curr.pgaMin - pga) < Math.abs(prev.pgaMin - pga) ? curr : prev
  );
  return entry.description;
}
