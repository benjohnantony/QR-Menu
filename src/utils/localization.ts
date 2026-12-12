import type {
  CategoryTranslation,
  ItemTranslation,
  LanguageCode,
  MenuCategory,
  MenuItem,
  RestaurantInfo,
  RestaurantTranslation,
} from '../types/menu';
import { LANGUAGES } from '../data/presets';

export function getLanguageMeta(code: LanguageCode) {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

export function getRestaurantField(
  restaurant: RestaurantInfo,
  field: keyof RestaurantTranslation,
  activeLanguage: LanguageCode,
  primaryLanguage: LanguageCode
): { value: string; isTranslated: boolean; primaryValue: string } {
  const primaryValue = restaurant[field] ?? '';
  if (activeLanguage === primaryLanguage) {
    return { value: primaryValue, isTranslated: true, primaryValue };
  }
  const translated = restaurant.translations?.[activeLanguage]?.[field];
  if (translated !== undefined && translated !== '') {
    return { value: translated, isTranslated: true, primaryValue };
  }
  return { value: primaryValue, isTranslated: false, primaryValue };
}

export function getCategoryField(
  category: MenuCategory,
  field: keyof CategoryTranslation,
  activeLanguage: LanguageCode,
  primaryLanguage: LanguageCode
): { value: string; isTranslated: boolean; primaryValue: string } {
  const primaryValue = category[field] ?? '';
  if (activeLanguage === primaryLanguage) {
    return { value: primaryValue, isTranslated: true, primaryValue };
  }
  const translated = category.translations?.[activeLanguage]?.[field];
  if (translated !== undefined && translated !== '') {
    return { value: translated, isTranslated: true, primaryValue };
  }
  return { value: primaryValue, isTranslated: false, primaryValue };
}

export function getItemField(
  item: MenuItem,
  field: keyof ItemTranslation,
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
  restaurant: RestaurantInfo,
  categories: MenuCategory[],
  targetLanguage: LanguageCode,
  primaryLanguage: LanguageCode
): number {
  if (targetLanguage === primaryLanguage) return 0;
  let missing = 0;
  const rTrans = restaurant.translations?.[targetLanguage];
  if (!rTrans?.name) missing += 1;
  if (restaurant.description && !rTrans?.description) missing += 1;
  for (const cat of categories) {
    const cTrans = cat.translations?.[targetLanguage];
    if (!cTrans?.name) missing += 1;
    if (cat.description && !cTrans?.description) missing += 1;
    for (const item of cat.items) {
      const iTrans = item.translations?.[targetLanguage];
      if (!iTrans?.name) missing += 1;
      if (item.description && !iTrans?.description) missing += 1;
    }
  }
  return missing;
}
