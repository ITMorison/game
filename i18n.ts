import { createContext, useContext } from 'react';

export type Lang = 'ru' | 'kk' | 'en';

export const LANGS: { code: Lang; label: string }[] = [
  { code: 'ru', label: 'РУС' },
  { code: 'kk', label: 'ҚАЗ' },
  { code: 'en', label: 'ENG' },
];

// ── Dictionary ──────────────────────────────────────────────────
type Dict = Record<string, string>;

const ru: Dict = {
  appTitle: 'SEISMOSCAN 4.0',
  appSubtitle: 'Физико-математический анализ',
  project: 'Проект',
  projectName: 'Школьное здание',
  address: 'Адрес',
  addressValue: 'г. Алматы, Ауэзовский р-н',

  'nav.overview': 'Главная',
  'nav.upload': 'Загрузка здания',
  'nav.model3d': '3D модель',
  'nav.params': 'Параметры',
  'nav.simulation': 'Симуляция',
  'nav.results': 'Результаты',
  'nav.charts': 'Графики',
  'nav.riskScale': 'Шкала риска',
  'nav.report': 'Отчёт',
  reset: 'Сбросить',

  'block1.title': '1. ФОТОСКАН ЗДАНИЯ',
  'block1.dropText': 'Нажмите, чтобы загрузить фото/скан',
  'block1.chooseFile': 'Выбрать файл',

  'block2.title': '2. ЦИФРОВОЙ ДВОЙНИК (3D МОДЕЛЬ)',
  'block2.material': 'Материал:',
  'block2.floors': 'Этажей:',
  'block2.mode': 'Режим:',
  'block2.maxStress': 'Макс. напряжение:',
  'block2.stressAnalysis': 'Анализ напряжений',
  'block2.view3d': '3D просмотр',
  'block2.floorTooltip': 'Этаж {n}: напряжение {v}',

  'block3.title': '3. СЕЙСМИЧЕСКИЕ ПАРАМЕТРЫ',
  'block3.floorsPlaceholder': 'Кол-во этажей',
  'block3.widthPlaceholder': 'Ширина здания (м)',
  levelLabel: 'Уровень {n} балл {roman}',

  'block4.title': '4. КАРТА СЕЙСМИЧЕСКОЙ ОПАСНОСТИ',
  ball: 'балл',

  'block5.title': '5. СИМУЛЯЦИЯ ЗЕМЛЕТРЯСЕНИЯ',
  'block5.stop': 'Остановить симуляцию',
  'block5.play': 'Запустить симуляцию',

  'block6.title': '6. РЕЗУЛЬТАТЫ',
  calculating: 'Идёт расчёт...',
  'block6.limitIntensity': 'Предельный балл:',
  'block6.topDisplacement': 'Смещение верха:',
  'block6.maxDrift': 'Макс. дрейф:',
  'block6.emptyHint': 'Задайте параметры и нажмите «Рассчитать»',
  calculate: 'Рассчитать',
  floorSuffix: 'этаж',

  'block7.title': '7. СЕЙСМОГРАММА',
  'block7.peakAmp': 'Пик амплитуды:',
  'block7.duration': 'Длительность:',
  'block7.emptyHint': 'График появится после расчёта',

  'block8.title': '8. ШКАЛА РИСКА (MSK-64)',
  danger: 'ОПАСНО!',
  level: 'Уровень:',

  'block9.title': '9. ОТЧЁТ',
  pdf: 'PDF',
  save: 'Сохранить',
  share: 'Поделиться',

  'status.safe': 'БЕЗОПАСНО',
  'status.warning': 'ОПАСНО',
  'status.critical': 'КРИТИЧЕСКИ ОПАСНО',

  'risk.low': 'низкий',
  'risk.medium': 'средний',
  'risk.high': 'высокий',
  'risk.extreme': 'критический',

  time: 'Время',
};

const kk: Dict = {
  appTitle: 'SEISMOSCAN 4.0',
  appSubtitle: 'Физика-математикалық талдау',
  project: 'Жоба',
  projectName: 'Мектеп ғимараты',
  address: 'Мекенжай',
  addressValue: 'Алматы қ., Әуезов ауданы',

  'nav.overview': 'Басты бет',
  'nav.upload': 'Ғимаратты жүктеу',
  'nav.model3d': '3D модель',
  'nav.params': 'Параметрлер',
  'nav.simulation': 'Симуляция',
  'nav.results': 'Нәтижелер',
  'nav.charts': 'Графиктер',
  'nav.riskScale': 'Қауіп деңгейі шкаласы',
  'nav.report': 'Есеп',
  reset: 'Қалпына келтіру',

  'block1.title': '1. ҒИМАРАТТЫ СҮРЕТКЕ ТҮСІРУ',
  'block1.dropText': 'Фото/скан жүктеу үшін батырманы басыңыз',
  'block1.chooseFile': 'Файлды таңдау',

  'block2.title': '2. ЦИФРЛЫҚ ЕГІЗ (3D МОДЕЛЬ)',
  'block2.material': 'Материал:',
  'block2.floors': 'Этаждар:',
  'block2.mode': 'Режим:',
  'block2.maxStress': 'Макс. стресс:',
  'block2.stressAnalysis': 'Анализ напряжений',
  'block2.view3d': '3D просмотр',
  'block2.floorTooltip': 'Этаж {n}: напряжение {v}',

  'block3.title': '3. СЕЙСМИКАЛЫҚ ПАРАМЕТРЛЕР',
  'block3.floorsPlaceholder': 'Этаждар саны',
  'block3.widthPlaceholder': 'Ғимараттың ені (м)',
  levelLabel: '{n}-саты {roman}',

  'block4.title': '4. СЕЙСМИКАЛЫҚ ҚАУІП КАРТАСЫ',
  ball: 'балл',

  'block5.title': '5. ЖЕР СІЛКІНІСІ СИМУЛЯЦИЯСЫ',
  'block5.stop': 'Симуляцияны тоқтату',
  'block5.play': 'Симуляцияны жүргізу',

  'block6.title': '6. НӘТИЖЕЛЕР',
  calculating: 'Есептеу жүріп жатыр...',
  'block6.limitIntensity': 'Шекті балл:',
  'block6.topDisplacement': 'Үстіңгі ығысу:',
  'block6.maxDrift': 'Макс. дрейф:',
  'block6.emptyHint': 'Параметрлерді енгізіп Есептеуді басыңыз',
  calculate: 'Есептеу',
  floorSuffix: 'қабат',

  'block7.title': '7. ГРАФИКТЕР',
  'block7.peakAmp': 'Пик амплитуда:',
  'block7.duration': 'Уақыты:',
  'block7.emptyHint': 'Есептеуді басқан соң графика көрсетіледі',

  'block8.title': '8. ҚАУІП ДЕҢГЕЙІ ШКАЛАСЫ (MSK-64)',
  danger: 'ҚАУІПТІ!',
  level: 'Деңгей:',

  'block9.title': '9. ЕСЕП',
  pdf: 'PDF',
  save: 'Сақтау',
  share: 'Бөлісу',

  'status.safe': 'ҚАУІПСІЗ',
  'status.warning': 'ҚАУІПТІ',
  'status.critical': 'ӨТЕ ҚАУІПТІ',

  'risk.low': 'төмен',
  'risk.medium': 'орташа',
  'risk.high': 'жоғары',
  'risk.extreme': 'критикалық',

  time: 'Уақыт',
};

const en: Dict = {
  appTitle: 'SEISMOSCAN 4.0',
  appSubtitle: 'Physics & math analysis',
  project: 'Project',
  projectName: 'School building',
  address: 'Address',
  addressValue: 'Almaty, Auezov district',

  'nav.overview': 'Overview',
  'nav.upload': 'Upload building',
  'nav.model3d': '3D model',
  'nav.params': 'Parameters',
  'nav.simulation': 'Simulation',
  'nav.results': 'Results',
  'nav.charts': 'Charts',
  'nav.riskScale': 'Risk scale',
  'nav.report': 'Report',
  reset: 'Reset',

  'block1.title': '1. BUILDING PHOTO SCAN',
  'block1.dropText': 'Click to upload a photo or scan',
  'block1.chooseFile': 'Choose file',

  'block2.title': '2. DIGITAL TWIN (3D MODEL)',
  'block2.material': 'Material:',
  'block2.floors': 'Floors:',
  'block2.mode': 'Mode:',
  'block2.maxStress': 'Max stress:',
  'block2.stressAnalysis': 'Stress analysis',
  'block2.view3d': '3D preview',
  'block2.floorTooltip': 'Floor {n}: stress {v}',

  'block3.title': '3. SEISMIC PARAMETERS',
  'block3.floorsPlaceholder': 'Number of floors',
  'block3.widthPlaceholder': 'Building width (m)',
  levelLabel: 'Level {n} {roman}',

  'block4.title': '4. SEISMIC HAZARD MAP',
  ball: 'pts',

  'block5.title': '5. GROUND MOTION SIMULATION',
  'block5.stop': 'Stop simulation',
  'block5.play': 'Run simulation',

  'block6.title': '6. RESULTS',
  calculating: 'Calculating...',
  'block6.limitIntensity': 'Limiting intensity:',
  'block6.topDisplacement': 'Top displacement:',
  'block6.maxDrift': 'Max drift:',
  'block6.emptyHint': 'Set parameters and press Calculate',
  calculate: 'Calculate',
  floorSuffix: 'floor',

  'block7.title': '7. SEISMOGRAM',
  'block7.peakAmp': 'Peak amplitude:',
  'block7.duration': 'Duration:',
  'block7.emptyHint': 'Chart will appear after calculation',

  'block8.title': '8. RISK SCALE (MSK-64)',
  danger: 'DANGER!',
  level: 'Level:',

  'block9.title': '9. REPORT',
  pdf: 'PDF',
  save: 'Save',
  share: 'Share',

  'status.safe': 'SAFE',
  'status.warning': 'UNSAFE',
  'status.critical': 'CRITICALLY UNSAFE',

  'risk.low': 'low',
  'risk.medium': 'medium',
  'risk.high': 'high',
  'risk.extreme': 'extreme',

  time: 'Time',
};

export const DICTIONARIES: Record<Lang, Dict> = { ru, kk, en };

const LOCALE_MAP: Record<Lang, string> = { ru: 'ru-RU', kk: 'kk-KZ', en: 'en-US' };
export function localeOf(lang: Lang): string {
  return LOCALE_MAP[lang];
}

// ── React context ───────────────────────────────────────────────
export interface I18nContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

export const I18nContext = createContext<I18nContextValue>({
  lang: 'kk',
  setLang: () => {},
  t: (key) => key,
});

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}

export function translate(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  let str = DICTIONARIES[lang][key] ?? DICTIONARIES.ru[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replace(`{${k}}`, String(v));
    }
  }
  return str;
}
