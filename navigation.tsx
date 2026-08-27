import {
  Building,
  Camera,
  FileText,
  LayoutDashboard,
  BarChart3,
  Map,
  Settings,
  Shield,
  Waves,
} from 'lucide-react';

import { NavItem } from './types';

export const NAV_ITEMS: NavItem[] = [
  {
    id: 0,
    label: 'Басты бет',
    labelKz: 'Басты бет',
    blockNumber: 'Блок 1',
    icon: 'LayoutDashboard',
  },
  {
    id: 1,
    label: 'Сканер фото',
    labelKz: 'Фото сканері',
    blockNumber: 'Блок 1',
    icon: 'Camera',
  },
  {
    id: 2,
    label: '3D модель',
    labelKz: '3D модель',
    blockNumber: 'Блок 2/5',
    icon: 'Building',
  },
  {
    id: 3,
    label: 'Енгізу параметрлары',
    labelKz: 'Параметрлар енгізу',
    blockNumber: 'Блок 3',
    icon: 'Settings',
  },
  {
    id: 4,
    label: 'График смещения',
    labelKz: 'Сығыштық график',
    blockNumber: 'Блок 6',
    icon: 'BarChart3',
  },
  {
    id: 5,
    label: 'Сейсмограмма',
    labelKz: 'Сейзмограмма',
    blockNumber: 'Блок 7',
    icon: 'Waves',
  },
  {
    id: 6,
    label: 'Шкала риска',
    labelKz: 'Риск шкаласы',
    blockNumber: 'Блок 8',
    icon: 'Shield',
  },
  {
    id: 7,
    label: 'PDF есеп',
    labelKz: 'PDF есеп',
    blockNumber: 'Блок 9',
    icon: 'FileText',
  },
];

export const ICON_MAP: Record<string, React.ComponentType<any>> = {
  LayoutDashboard,
  Camera,
  Building,
  Settings,
  BarChart3,
  Map,
  Shield,
  Waves,
  FileText,
};

export const DEFAULT_PARAMS = {
  region: 'almaty',
  soil: 'II' as const,
  material: 'concrete' as const,
  floors: 5,
  floorHeight: 2.8,
  buildingWidth: 25,
  buildingLength: 35,
  intensity: 7,
  importance: 1.0,
};
