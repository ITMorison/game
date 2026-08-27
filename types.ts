/**
 * SEISMOSCAN 4.0 - Type Definitions
 * Физико-математический анализ и оценка сейсмостойкости зданий
 */

// ── Material Types ──────────────────────────────────────────────
export type BuildingMaterial = 'concrete' | 'brick' | 'panel';

export interface MaterialProps {
  id: BuildingMaterial;
  name: string;
  nameKz: string;
  nameRu: string;
  nameEn: string;
  color: string;
  baseCapacity: number; // тонн — базовая несущая способность на этаж
  ductility: number; // удк
  responseFactor: number; // R — коэффициент ответной модификации
  density: number; // кг/м³
  description: string;
}

// ── Soil Categories ────────────────────────────────────────────
export type SoilCategory = 'I' | 'II' | 'III';

export interface SoilProps {
  id: SoilCategory;
  name: string;
  nameKz: string;
  nameEn: string;
  amplification: number; // коэффициент усиления
  vs30: number; // м/с — средняя скорость сейсмических волн в верхнем слое
  description: string;
}

// ── Region ──────────────────────────────────────────────────────
export interface SeismicRegion {
  id: string;
  name: string;
  nameKz: string;
  nameEn: string;
  description: string;
  maxIntensity: number; // максимальная интенсивность в регионе
  // PGA по региону (g)
  pga: number;
}

// ── Building Parameters ─────────────────────────────────────────
export interface BuildingParams {
  region: string;
  soil: SoilCategory;
  material: BuildingMaterial;
  floors: number;
  floorHeight: number; // м
  buildingWidth: number; // м
  buildingLength: number; // м
  intensity: number; // баллы MSK-64 (от 1 до 10)
  importance: number; // коэффициент важности (Ie)
}

// ── Seismic Load Calculation Results ────────────────────────────
export interface SeismicLoad {
  pga: number; // g — пиковое ускорение
  soilFactor: number;
  seismicCoefficient: number;
  baseShear: number; // т — сдводная сила
  buildingWeight: number; // т — вес здания
}

// ── Building Capacity ──────────────────────────────────────────
export interface CapacityResult {
  totalCapacity: number; // т — суммарная несущая способность
  capacityPerFloor: number; // т/этаж
  materialFactor: number;
  ductility: number;
  responseFactor: number;
}

// ── Analysis Results ───────────────────────────────────────────
export interface AnalysisResult {
  // Core metrics
  safetyIndex: number; // K_s
  limitingIntensity: number; // максимальный балл MSK-64
  status: 'safe' | 'warning' | 'critical' | string;
  statusText: string;
  statusColor: string;

  // Displacement / drift
  maxTopDisplacement: number; // см
  maxInterstoryDrift: number; // %
  interstoryDriftPerFloor: number[];
  topDisplacementPerFloor: number[]; // см

  // Load info
  seismicLoad: SeismicLoad;
  capacity: CapacityResult;

  // Stress distribution (0..1 per floor)
  stressProfile: number[];

  // Seismogram data
  seismogram: { time: number; amplitude: number }[];

  // Risk
  riskLevel: 'low' | 'medium' | 'high' | 'extreme';
  riskPercentage: number; // 0..100
}

// ── UI State ────────────────────────────────────────────────────
export interface AppState {
  currentBlock: number;
  params: BuildingParams;
  results: AnalysisResult | null;
  isCalculating: boolean;
  uploadedImage: string | null;
}

export interface NavItem {
  id: number;
  label: string;
  labelKz: string;
  icon: string;
  blockNumber: string;
}
