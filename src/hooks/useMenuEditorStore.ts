import { useCallback, useEffect, useState } from 'react';
import type {
  ColorDesign,
  ColorPreset,
  EditorState,
  Establishment,
  FoodItem,
  FontStyleSpec,
  TemplateId,
  TypographyDesign,
  UserProfile,
} from '../types/menu';
import { INITIAL_EDITOR_STATE } from '../data/seedData';
import { clampWeightToFont } from '../data/presets';
import { createId } from '../utils/imageUtils';

const STORAGE_KEY = 'qr_menu_editor_state_v3';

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
    (itemId: string, patch: Partial<FoodItem>) => {
      updateActiveEstablishment((est) => ({
        ...est,
        items: est.items.map((item) =>
          item.id === itemId ? { ...item, ...patch } : item
        ),
      }));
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

  const updateFontGroup = useCallback(
    (group: keyof TypographyDesign, patch: Partial<FontStyleSpec>) => {
      updateActiveEstablishment((est) => {
        const current = est.design.typography[group];
        const nextFont = patch.fontFamily ?? current.fontFamily;
        const requestedWeight = patch.fontWeight ?? current.fontWeight;
        const safeWeight = clampWeightToFont(nextFont, requestedWeight);

        return {
          ...est,
          design: {
            ...est.design,
            typography: {
              ...est.design.typography,
              [group]: {
                ...current,
                ...patch,
                fontFamily: nextFont,
                fontWeight: safeWeight,
              },
            },
          },
        };
      });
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
    updateFontGroup,
    setTemplate,
    updateUserProfile,
    resetDemoData,
  };
}
