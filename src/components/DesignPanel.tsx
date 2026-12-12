import React, { useState } from 'react';
import {
  Check,
  ChevronRight,
  Globe,
  Info,
  Palette,
  Plus,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import type {
  CategoryHeadingStyle,
  ColorDesign,
  ColorPreset,
  LanguageCode,
  MenuCategory,
  MenuDesign,
  RestaurantInfo,
  TypographyDesign,
} from '../types/menu';
import { COLOR_PRESETS, FONT_OPTIONS, LANGUAGES } from '../data/presets';
import { countMissingTranslations, getLanguageMeta } from '../utils/localization';

interface DesignPanelProps {
  design: MenuDesign;
  restaurant: RestaurantInfo;
  categories: MenuCategory[];
  isOpen: boolean;
  onCloseMobile: () => void;
  onUpdateColors: (patch: Partial<ColorDesign>) => void;
  onApplyColorPreset: (preset: ColorPreset) => void;
  onUpdateTypography: (patch: Partial<TypographyDesign>) => void;
  onSetPrimaryLanguage: (lang: LanguageCode) => void;
  onAddLanguage: (lang: LanguageCode) => void;
  onRemoveLanguage: (lang: LanguageCode) => void;
  onSetActiveLanguage: (lang: LanguageCode) => void;
}

const COLOR_FIELDS: { key: keyof Omit<ColorDesign, 'presetId'>; label: string }[] = [
  { key: 'primary', label: 'Primary' },
  { key: 'secondary', label: 'Secondary' },
  { key: 'background', label: 'Background' },
  { key: 'text', label: 'Text' },
  { key: 'accent', label: 'Accent' },
];

const CATEGORY_STYLES: { value: CategoryHeadingStyle; label: string }[] = [
  { value: 'editorial-serif', label: 'Editorial' },
  { value: 'uppercase-tracked', label: 'Uppercase' },
  { value: 'bold-clean', label: 'Bold Clean' },
  { value: 'underlined', label: 'Underlined' },
];

export const DesignPanel: React.FC<DesignPanelProps> = ({
  design,
  restaurant,
  categories,
  isOpen,
  onCloseMobile,
  onUpdateColors,
  onApplyColorPreset,
  onUpdateTypography,
  onSetPrimaryLanguage,
  onAddLanguage,
  onRemoveLanguage,
  onSetActiveLanguage,
}) => {
  const { colors, typography, language } = design;
  const availableToAdd = LANGUAGES.filter(
    (l) => !language.configuredLanguages.includes(l.code)
  );
  const [selectedNewLang, setSelectedNewLang] = useState<LanguageCode>(
    availableToAdd[0]?.code ?? 'es'
  );

  const handleAddLanguage = () => {
    const target = availableToAdd.some((l) => l.code === selectedNewLang)
      ? selectedNewLang
      : availableToAdd[0]?.code;
    if (!target) return;
    onAddLanguage(target);
    const remaining = LANGUAGES.filter(
      (l) => !language.configuredLanguages.includes(l.code) && l.code !== target
    );
    if (remaining[0]) {
      setSelectedNewLang(remaining[0].code);
    }
  };

  return (
    <>
      {isOpen && (
        <div
          className="design-backdrop"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`design-panel ${isOpen ? 'is-open' : ''}`}
        aria-label="Design customization"
      >
        <div className="design-panel__header">
          <div className="design-panel__title-group">
            <span className="design-panel__sheet-grip" aria-hidden="true" />
            <h2 className="design-panel__title">Design</h2>
          </div>
          <button
            type="button"
            className="icon-btn design-panel__close"
            aria-label="Close Design panel"
            onClick={onCloseMobile}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="design-panel__scroll">
          {/* 1. Colors */}
          <details className="design-accordion" open>
            <summary className="design-accordion__summary">
              <ChevronRight size={14} className="design-accordion__chevron" aria-hidden="true" />
              <Palette size={14} className="design-accordion__icon" aria-hidden="true" />
              <span>Colors</span>
            </summary>
            <div className="design-accordion__content">
              <div className="control-block">
                <div className="control-label">Color Presets</div>
                <div className="preset-grid">
                  {COLOR_PRESETS.map((preset) => {
                    const isSelected = colors.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        className={`color-preset-btn ${isSelected ? 'is-selected' : ''}`}
                        aria-pressed={isSelected}
                        onClick={() => onApplyColorPreset(preset)}
                      >
                        <span className="color-preset-btn__dots" aria-hidden="true">
                          <span style={{ backgroundColor: preset.colors.background }} />
                          <span style={{ backgroundColor: preset.colors.primary }} />
                          <span style={{ backgroundColor: preset.colors.accent }} />
                        </span>
                        <span className="color-preset-btn__name">{preset.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="control-block">
                <div className="control-label">Custom Palette</div>
                <div className="color-inputs-list">
                  {COLOR_FIELDS.map(({ key, label }) => {
                    const inputId = `color-input-${key}`;
                    const value = colors[key];
                    return (
                      <div key={key} className="color-row">
                        <label htmlFor={inputId} className="color-row__label">
                          {label}
                        </label>
                        <div className="color-row__controls">
                          <input
                            id={inputId}
                            type="color"
                            className="color-swatch-input"
                            value={value}
                            onChange={(e) => onUpdateColors({ [key]: e.target.value })}
                          />
                          <input
                            type="text"
                            aria-label={`${label} hex color`}
                            className="color-hex-input"
                            value={value.toUpperCase()}
                            maxLength={7}
                            onChange={(e) => {
                              const next = e.target.value.trim();
                              if (/^#[0-9a-fA-F]{6}$/.test(next)) {
                                onUpdateColors({ [key]: next });
                              }
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </details>

          {/* 2. Typography */}
          <details className="design-accordion">
            <summary className="design-accordion__summary">
              <ChevronRight size={14} className="design-accordion__chevron" aria-hidden="true" />
              <Type size={14} className="design-accordion__icon" aria-hidden="true" />
              <span>Typography</span>
            </summary>
            <div className="design-accordion__content">
              <div className="control-block">
                <label htmlFor="heading-font-select" className="control-label">
                  Heading Font
                </label>
                <select
                  id="heading-font-select"
                  className="panel-select"
                  value={typography.headingFont}
                  onChange={(e) => onUpdateTypography({ headingFont: e.target.value })}
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.label} value={f.value}>
                      {f.label} ({f.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="control-block">
                <label htmlFor="body-font-select" className="control-label">
                  Body Font
                </label>
                <select
                  id="body-font-select"
                  className="panel-select"
                  value={typography.bodyFont}
                  onChange={(e) => onUpdateTypography({ bodyFont: e.target.value })}
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.label} value={f.value}>
                      {f.label} ({f.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="control-block">
                <div className="control-label">Category Heading Style</div>
                <div className="segmented-grid">
                  {CATEGORY_STYLES.map((st) => (
                    <button
                      key={st.value}
                      type="button"
                      className={`segmented-btn ${
                        typography.categoryStyle === st.value ? 'is-selected' : ''
                      }`}
                      aria-pressed={typography.categoryStyle === st.value}
                      onClick={() => onUpdateTypography({ categoryStyle: st.value })}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-row-2">
                <div className="control-block">
                  <label htmlFor="item-size-select" className="control-label">
                    Item Size
                  </label>
                  <select
                    id="item-size-select"
                    className="panel-select"
                    value={typography.itemTitleSize}
                    onChange={(e) =>
                      onUpdateTypography({
                        itemTitleSize: e.target.value as TypographyDesign['itemTitleSize'],
                      })
                    }
                  >
                    <option value="sm">Compact</option>
                    <option value="md">Medium</option>
                    <option value="lg">Large</option>
                  </select>
                </div>

                <div className="control-block">
                  <label htmlFor="item-weight-select" className="control-label">
                    Item Weight
                  </label>
                  <select
                    id="item-weight-select"
                    className="panel-select"
                    value={typography.itemTitleWeight}
                    onChange={(e) =>
                      onUpdateTypography({
                        itemTitleWeight: e.target.value as TypographyDesign['itemTitleWeight'],
                      })
                    }
                  >
                    <option value="500">Medium (500)</option>
                    <option value="600">Semibold (600)</option>
                    <option value="700">Bold (700)</option>
                  </select>
                </div>
              </div>

              <div className="control-row-2">
                <div className="control-block">
                  <label htmlFor="desc-size-select" className="control-label">
                    Desc. Size
                  </label>
                  <select
                    id="desc-size-select"
                    className="panel-select"
                    value={typography.descriptionSize}
                    onChange={(e) =>
                      onUpdateTypography({
                        descriptionSize: e.target.value as TypographyDesign['descriptionSize'],
                      })
                    }
                  >
                    <option value="xs">Small</option>
                    <option value="sm">Regular</option>
                    <option value="md">Relaxed</option>
                  </select>
                </div>

                <div className="control-block">
                  <label htmlFor="desc-weight-select" className="control-label">
                    Desc. Weight
                  </label>
                  <select
                    id="desc-weight-select"
                    className="panel-select"
                    value={typography.descriptionWeight}
                    onChange={(e) =>
                      onUpdateTypography({
                        descriptionWeight: e.target.value as TypographyDesign['descriptionWeight'],
                      })
                    }
                  >
                    <option value="400">Regular (400)</option>
                    <option value="500">Medium (500)</option>
                  </select>
                </div>
              </div>

              <div className="control-block">
                <div className="control-label-row">
                  <label htmlFor="base-scale-range" className="control-label">
                    Text Scale
                  </label>
                  <span className="control-value-badge">
                    {Math.round(typography.baseScale * 100)}%
                  </span>
                </div>
                <input
                  id="base-scale-range"
                  type="range"
                  min={0.88}
                  max={1.12}
                  step={0.02}
                  className="panel-range"
                  value={typography.baseScale}
                  onChange={(e) =>
                    onUpdateTypography({ baseScale: parseFloat(e.target.value) })
                  }
                />
              </div>
            </div>
          </details>

          {/* 3. Language */}
          <details className="design-accordion">
            <summary className="design-accordion__summary">
              <ChevronRight size={14} className="design-accordion__chevron" aria-hidden="true" />
              <Globe size={14} className="design-accordion__icon" aria-hidden="true" />
              <span>Language</span>
            </summary>
            <div className="design-accordion__content">
              <div className="control-block">
                <label htmlFor="primary-lang-select" className="control-label">
                  Primary Language
                </label>
                <select
                  id="primary-lang-select"
                  className="panel-select"
                  value={language.primaryLanguage}
                  onChange={(e) =>
                    onSetPrimaryLanguage(e.target.value as LanguageCode)
                  }
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label} ({l.nativeLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div className="control-block">
                <div className="control-label">Menu Languages (Editing View)</div>
                <div className="lang-list">
                  {language.configuredLanguages.map((code) => {
                    const meta = getLanguageMeta(code);
                    const isPrimary = code === language.primaryLanguage;
                    const isActive = code === language.activeLanguage;
                    const missing = countMissingTranslations(
                      restaurant,
                      categories,
                      code,
                      language.primaryLanguage
                    );
                    return (
                      <div
                        key={code}
                        className={`lang-row ${isActive ? 'is-active' : ''}`}
                      >
                        <button
                          type="button"
                          className="lang-row__select"
                          aria-pressed={isActive}
                          onClick={() => onSetActiveLanguage(code)}
                        >
                          <span className="lang-row__name">
                            {meta.label}
                            {isPrimary && (
                              <span className="lang-badge lang-badge--primary">
                                Primary
                              </span>
                            )}
                          </span>
                          <span className="lang-row__meta">
                            {isPrimary
                              ? 'Base menu content'
                              : missing === 0
                              ? 'All items translated'
                              : `${missing} untranslated`}
                          </span>
                        </button>
                        <div className="lang-row__actions">
                          {isActive && (
                            <Check size={14} className="lang-row__check" aria-hidden="true" />
                          )}
                          {!isPrimary && (
                            <button
                              type="button"
                              className="icon-btn icon-btn--xs"
                              aria-label={`Remove ${meta.label}`}
                              onClick={() => onRemoveLanguage(code)}
                            >
                              <Trash2 size={13} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {availableToAdd.length > 0 && (
                <div className="control-block">
                  <label htmlFor="add-lang-select" className="control-label">
                    Add Language
                  </label>
                  <div className="add-lang-row">
                    <select
                      id="add-lang-select"
                      className="panel-select"
                      value={selectedNewLang}
                      onChange={(e) =>
                        setSelectedNewLang(e.target.value as LanguageCode)
                      }
                    >
                      {availableToAdd.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.label} ({l.nativeLabel})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={handleAddLanguage}
                    >
                      <Plus size={14} aria-hidden="true" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              )}

              {language.activeLanguage !== language.primaryLanguage && (
                <div className="lang-hint-box">
                  <Info size={14} aria-hidden="true" />
                  <p>
                    Editing in{' '}
                    <strong>{getLanguageMeta(language.activeLanguage).label}</strong>.
                    Updates saved here won&apos;t overwrite your{' '}
                    {getLanguageMeta(language.primaryLanguage).label} menu content.
                  </p>
                </div>
              )}
            </div>
          </details>
        </div>
      </aside>
    </>
  );
};
