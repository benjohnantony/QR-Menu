import type {
  FoodItem,
  FoodItemTranslation,
  LanguageCode,
} from '../types/menu';
import { LANGUAGES } from '../data/presets';

export function getLanguageMeta(code: LanguageCode) {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

export function getFoodItemField(
  item: FoodItem,
  field: keyof FoodItemTranslation,
  activeLanguage: LanguageCode,
  primaryLanguage: LanguageCode
): { value: string; isTranslated: boolean; primaryValue: string } {
  const primaryValue = item[field] ?? '';
  if (activeLanguage === primaryLanguage) {
    return { value: primaryValue, isTranslated: true, primaryValue };
  }
  const translated = item.translations?.[activeLanguage]?.[field];
  if (translated !== undefined && translated !== '') {
    return { value: translated, isTranslated: true, primaryValue };
  }
  return { value: primaryValue, isTranslated: false, primaryValue };
}

export function countMissingTranslations(
  items: FoodItem[],
  targetLanguage: LanguageCode,
  primaryLanguage: LanguageCode
): number {
  if (targetLanguage === primaryLanguage) return 0;
  let missing = 0;
  for (const item of items) {
    const trans = item.translations?.[targetLanguage];
    if (!trans?.name) missing += 1;
    if (item.details && !trans?.details) missing += 1;
  }
  return missing;
}
