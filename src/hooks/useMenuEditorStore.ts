import { useCallback, useEffect, useState } from 'react';
import type {
  ColorDesign,
  ColorPreset,
  EditorState,
  Establishment,
  FoodItem,
  LanguageCode,
  TemplateId,
  TypographyDesign,
  UserProfile,
} from '../types/menu';
import { INITIAL_EDITOR_STATE } from '../data/seedData';
import { createId } from '../utils/imageUtils';

const STORAGE_KEY = 'qr_menu_editor_state_v2';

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

  const addItem = useCallback(
    (itemData: Omit<FoodItem, 'id'>) => {
      const newItem: FoodItem = {
        ...itemData,
        id: createId('item'),
      };
      updateActiveEstablishment((est) => ({
        ...est,
        items: [...est.items, newItem],
      }));
      return newItem.id;
    },
    [updateActiveEstablishment]
  );

  const updateItem = useCallback(
    (itemId: string, patch: Partial<FoodItem>, langOverride?: LanguageCode) => {
      updateActiveEstablishment((est) => {
        const primaryLang = est.design.language.primaryLanguage;
        const targetLang = langOverride ?? est.design.language.activeLanguage;

        return {
          ...est,
          items: est.items.map((item) => {
            if (item.id !== itemId) return item;
            if (targetLang !== primaryLang) {
              const nextTranslation = { ...(item.translations?.[targetLang] ?? {}) };
              const sharedPatch: Partial<FoodItem> = {};
              if (patch.name !== undefined) nextTranslation.name = patch.name;
              if (patch.details !== undefined) nextTranslation.details = patch.details;
              if (patch.price !== undefined) sharedPatch.price = patch.price;
              if (patch.imageUrl !== undefined) sharedPatch.imageUrl = patch.imageUrl;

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
      });
    },
    [updateActiveEstablishment]
  );

  const deleteItem = useCallback(
    (itemId: string) => {
      updateActiveEstablishment((est) => ({
        ...est,
        items: est.items.filter((i) => i.id !== itemId),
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
    addItem,
    updateItem,
    deleteItem,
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
