export function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}

// Picks a localized display name from an object exposing name / nameKz / nameEn
// (used for MATERIALS, SOILS, REGIONS entries which don't share a common TS interface).
export function localizedName(
  entity: { name: string; nameKz?: string; nameEn?: string; nameRu?: string },
  lang: 'ru' | 'kk' | 'en',
): string {
  if (lang === 'kk') return entity.nameKz || entity.name;
  if (lang === 'en') return entity.nameEn || entity.name;
  return entity.nameRu || entity.name;
}
