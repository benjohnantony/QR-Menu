import { useCallback, useEffect, useState } from 'react';
import type {
  ColorDesign,
  ColorPreset,
  EditorState,
  Establishment,
  LanguageCode,
  MenuCategory,
  MenuItem,
  RestaurantInfo,
  TemplateId,
  TypographyDesign,
  UserProfile,
} from '../types/menu';
import { INITIAL_EDITOR_STATE } from '../data/seedData';
import { createId } from '../utils/imageUtils';

const STORAGE_KEY = 'qr_menu_editor_state_v1';

function loadInitialState(): EditorState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_EDITOR_STATE;
    const parsed = JSON.parse(raw) as EditorState;
    if (
      parsed &&
      Array.isArray(parsed.establishments) &&
      parsed.establishments.length > 0 &&
      parsed.activeEstablishmentId
    ) {
      return parsed;
    }
  } catch {
    // Fallback to initial seed data when storage is unreadable or malformed
  }
  return INITIAL_EDITOR_STATE;
}

export function useMenuEditorStore() {
  const [state, setState] = useState<EditorState>(loadInitialState);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageError(null);
    } catch {
      setStorageError(
        'Unable to save changes locally (browser storage limit reached). Try using smaller images.'
      );
    }
  }, [state]);

  const activeEstablishment: Establishment =
    state.establishments.find((e) => e.id === state.activeEstablishmentId) ??
    state.establishments[0];

  const updateActiveEstablishment = useCallback(
    (updater: (est: Establishment) => Establishment) => {
      setState((prev) => ({
        ...prev,
        establishments: prev.establishments.map((est) =>
          est.id === prev.activeEstablishmentId ? updater(est) : est
        ),
      }));
    },
    []
  );

  const selectEstablishment = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      activeEstablishmentId: id,
    }));
  }, []);

  const updateRestaurant = useCallback(
    (
      patch: Partial<RestaurantInfo>,
      langOverride?: LanguageCode
    ) => {
      updateActiveEstablishment((est) => {
        const primaryLang = est.design.language.primaryLanguage;
        const targetLang = langOverride ?? est.design.language.activeLanguage;

        if (targetLang !== primaryLang) {
          const translatableKeys = ['name', 'description', 'address', 'hours', 'extraInfo'] as const;
          const nextTranslation = { ...(est.restaurant.translations?.[targetLang] ?? {}) };
          const sharedPatch: Partial<RestaurantInfo> = {};

          for (const [k, v] of Object.entries(patch)) {
            if ((translatableKeys as readonly string[]).includes(k)) {
              (nextTranslation as Record<string, string | undefined>)[k] = v as string;
            } else if (k !== 'translations') {
              (sharedPatch as Record<string, unknown>)[k] = v;
            }
          }

          return {
            ...est,
            restaurant: {
              ...est.restaurant,
              ...sharedPatch,
              translations: {
                ...(est.restaurant.translations ?? {}),
                [targetLang]: nextTranslation,
              },
            },
          };
        }

        return {
          ...est,
          restaurant: {
            ...est.restaurant,
            ...patch,
          },
        };
      });
    },
    [updateActiveEstablishment]
  );

  const addCategory = useCallback(
    (data: Omit<MenuCategory, 'id' | 'items'>) => {
      const newCategory: MenuCategory = {
        ...data,
        id: createId('cat'),
        items: [],
      };
      updateActiveEstablishment((est) => ({
        ...est,
        categories: [...est.categories, newCategory],
      }));
      return newCategory.id;
    },
    [updateActiveEstablishment]
  );

  const updateCategory = useCallback(
    (
      categoryId: string,
      patch: Partial<MenuCategory>,
      langOverride?: LanguageCode
    ) => {
      updateActiveEstablishment((est) => {
        const primaryLang = est.design.language.primaryLanguage;
        const targetLang = langOverride ?? est.design.language.activeLanguage;

        return {
          ...est,
          categories: est.categories.map((cat) => {
            if (cat.id !== categoryId) return cat;
            if (targetLang !== primaryLang) {
              const nextTranslation = { ...(cat.translations?.[targetLang] ?? {}) };
              const sharedPatch: Partial<MenuCategory> = {};
              if (patch.name !== undefined) nextTranslation.name = patch.name;
              if (patch.description !== undefined) nextTranslation.description = patch.description;
              if (patch.backgroundImageUrl !== undefined) {
                sharedPatch.backgroundImageUrl = patch.backgroundImageUrl;
              }
              if (patch.visible !== undefined) sharedPatch.visible = patch.visible;

              return {
                ...cat,
                ...sharedPatch,
                translations: {
                  ...(cat.translations ?? {}),
                  [targetLang]: nextTranslation,
                },
              };
            }
            return { ...cat, ...patch };
          }),
        };
      });
    },
    [updateActiveEstablishment]
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      updateActiveEstablishment((est) => ({
        ...est,
        categories: est.categories.filter((c) => c.id !== categoryId),
      }));
    },
    [updateActiveEstablishment]
  );

  const reorderCategories = useCallback(
    (fromIndex: number, toIndex: number) => {
      updateActiveEstablishment((est) => {
        if (
          fromIndex === toIndex ||
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= est.categories.length ||
          toIndex >= est.categories.length
        ) {
          return est;
        }
        const next = [...est.categories];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return { ...est, categories: next };
      });
    },
    [updateActiveEstablishment]
  );

  const addItem = useCallback(
    (categoryId: string, itemData: Omit<MenuItem, 'id'>) => {
      const newItem: MenuItem = {
        ...itemData,
        id: createId('item'),
      };
      updateActiveEstablishment((est) => ({
        ...est,
        categories: est.categories.map((cat) =>
          cat.id === categoryId
            ? { ...cat, items: [...cat.items, newItem] }
            : cat
        ),
      }));
      return newItem.id;
    },
    [updateActiveEstablishment]
  );

  const updateItem = useCallback(
    (
      categoryId: string,
      itemId: string,
      patch: Partial<MenuItem>,
      langOverride?: LanguageCode
    ) => {
      updateActiveEstablishment((est) => {
        const primaryLang = est.design.language.primaryLanguage;
        const targetLang = langOverride ?? est.design.language.activeLanguage;

        return {
          ...est,
          categories: est.categories.map((cat) => {
            if (cat.id !== categoryId) return cat;
            return {
              ...cat,
              items: cat.items.map((item) => {
                if (item.id !== itemId) return item;
                if (targetLang !== primaryLang) {
                  const nextTranslation = { ...(item.translations?.[targetLang] ?? {}) };
                  const sharedPatch: Partial<MenuItem> = {};
                  if (patch.name !== undefined) nextTranslation.name = patch.name;
                  if (patch.description !== undefined) nextTranslation.description = patch.description;
                  if (patch.price !== undefined) sharedPatch.price = patch.price;
                  if (patch.imageUrl !== undefined) sharedPatch.imageUrl = patch.imageUrl;
                  if (patch.dietaryType !== undefined) sharedPatch.dietaryType = patch.dietaryType;
                  if (patch.tags !== undefined) sharedPatch.tags = patch.tags;
                  if (patch.availability !== undefined) sharedPatch.availability = patch.availability;

                  return {
                    ...item,
                    ...sharedPatch,
                    translations: {
                      ...(item.translations ?? {}),
                      [targetLang]: nextTranslation,
                    },
                  };
                }
                return { ...item, ...patch };
              }),
            };
          }),
        };
      });
    },
    [updateActiveEstablishment]
  );

  const duplicateItem = useCallback(
    (categoryId: string, itemId: string) => {
      updateActiveEstablishment((est) => ({
        ...est,
        categories: est.categories.map((cat) => {
          if (cat.id !== categoryId) return cat;
          const idx = cat.items.findIndex((i) => i.id === itemId);
          if (idx === -1) return cat;
          const orig = cat.items[idx];
          const copy: MenuItem = {
            ...orig,
            id: createId('item'),
            name: `${orig.name} (Copy)`,
            tags: [...orig.tags],
            translations: orig.translations
              ? JSON.parse(JSON.stringify(orig.translations))
              : undefined,
          };
          const nextItems = [...cat.items];
          nextItems.splice(idx + 1, 0, copy);
          return { ...cat, items: nextItems };
        }),
      }));
    },
    [updateActiveEstablishment]
  );

  const deleteItem = useCallback(
    (categoryId: string, itemId: string) => {
      updateActiveEstablishment((est) => ({
        ...est,
        categories: est.categories.map((cat) =>
          cat.id === categoryId
            ? { ...cat, items: cat.items.filter((i) => i.id !== itemId) }
            : cat
        ),
      }));
    },
    [updateActiveEstablishment]
  );

  const reorderItems = useCallback(
    (categoryId: string, fromIndex: number, toIndex: number) => {
      updateActiveEstablishment((est) => ({
        ...est,
        categories: est.categories.map((cat) => {
          if (cat.id !== categoryId) return cat;
          if (
            fromIndex === toIndex ||
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= cat.items.length ||
            toIndex >= cat.items.length
          ) {
            return cat;
          }
          const nextItems = [...cat.items];
          const [moved] = nextItems.splice(fromIndex, 1);
          nextItems.splice(toIndex, 0, moved);
          return { ...cat, items: nextItems };
        }),
      }));
    },
    [updateActiveEstablishment]
  );

  const updateColors = useCallback(
    (patch: Partial<ColorDesign>) => {
      updateActiveEstablishment((est) => ({
        ...est,
        design: {
          ...est.design,
          colors: {
            ...est.design.colors,
            ...patch,
            presetId: patch.presetId ?? 'custom',
          },
        },
      }));
    },
    [updateActiveEstablishment]
  );

  const applyColorPreset = useCallback(
    (preset: ColorPreset) => {
      updateActiveEstablishment((est) => ({
        ...est,
        design: {
          ...est.design,
          colors: {
            presetId: preset.id,
            ...preset.colors,
          },
        },
      }));
    },
    [updateActiveEstablishment]
  );

  const updateTypography = useCallback(
    (patch: Partial<TypographyDesign>) => {
      updateActiveEstablishment((est) => ({
        ...est,
        design: {
          ...est.design,
          typography: {
            ...est.design.typography,
            ...patch,
          },
        },
      }));
    },
    [updateActiveEstablishment]
  );

  const setPrimaryLanguage = useCallback(
    (lang: LanguageCode) => {
      updateActiveEstablishment((est) => {
        const configured = est.design.language.configuredLanguages.includes(lang)
          ? est.design.language.configuredLanguages
          : [lang, ...est.design.language.configuredLanguages];
        return {
          ...est,
          design: {
            ...est.design,
            language: {
              ...est.design.language,
              primaryLanguage: lang,
              configuredLanguages: configured,
            },
          },
        };
      });
    },
    [updateActiveEstablishment]
  );

  const addLanguage = useCallback(
    (lang: LanguageCode) => {
      updateActiveEstablishment((est) => {
        if (est.design.language.configuredLanguages.includes(lang)) return est;
        return {
          ...est,
          design: {
            ...est.design,
            language: {
              ...est.design.language,
              configuredLanguages: [...est.design.language.configuredLanguages, lang],
            },
          },
        };
      });
    },
    [updateActiveEstablishment]
  );

  const removeLanguage = useCallback(
    (lang: LanguageCode) => {
      updateActiveEstablishment((est) => {
        if (lang === est.design.language.primaryLanguage) return est;
        const nextConfigured = est.design.language.configuredLanguages.filter(
          (l) => l !== lang
        );
        const nextActive =
          est.design.language.activeLanguage === lang
            ? est.design.language.primaryLanguage
            : est.design.language.activeLanguage;
        return {
          ...est,
          design: {
            ...est.design,
            language: {
              ...est.design.language,
              configuredLanguages: nextConfigured,
              activeLanguage: nextActive,
            },
          },
        };
      });
    },
    [updateActiveEstablishment]
  );

  const setActiveLanguage = useCallback(
    (lang: LanguageCode) => {
      updateActiveEstablishment((est) => ({
        ...est,
        design: {
          ...est.design,
          language: {
            ...est.design.language,
            activeLanguage: lang,
          },
        },
      }));
    },
    [updateActiveEstablishment]
  );

  const setTemplate = useCallback(
    (templateId: TemplateId) => {
      updateActiveEstablishment((est) => ({
        ...est,
        templateId,
      }));
    },
    [updateActiveEstablishment]
  );

  const updateUserProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        ...patch,
      },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState(INITIAL_EDITOR_STATE);
  }, []);

  return {
    establishments: state.establishments,
    activeEstablishment,
    user: state.user,
    storageError,
    dismissStorageError: () => setStorageError(null),
    selectEstablishment,
    updateRestaurant,
    addCategory,
    updateCategory,
    deleteCategory,
    reorderCategories,
    addItem,
    updateItem,
    duplicateItem,
    deleteItem,
    reorderItems,
    updateColors,
    applyColorPreset,
    updateTypography,
    setPrimaryLanguage,
    addLanguage,
    removeLanguage,
    setActiveLanguage,
    setTemplate,
    updateUserProfile,
    resetDemoData,
  };
}
