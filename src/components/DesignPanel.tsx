import React, { useId, useState } from 'react';
import { ChevronDown, ChevronRight, Palette, Type, X } from 'lucide-react';
import type {
  ColorDesign,
  ColorPreset,
  FontStyleSpec,
  MenuDesign,
  TemplateId,
  TypographyDesign,
} from '../types/menu';
import {
  COLOR_PRESETS,
  FONT_OPTIONS,
  FONT_SIZE_PRESETS,
  TEMPLATES,
  WEIGHT_LABELS,
  getSupportedWeightsForFont,
} from '../data/presets';

interface DesignPanelProps {
  design: MenuDesign;
  selectedTemplate: TemplateId;
  isOpen: boolean;
  showMobileClose: boolean;
  onCloseMobile: () => void;
  onUpdateColors: (patch: Partial<ColorDesign>) => void;
  onApplyColorPreset: (preset: ColorPreset) => void;
  onUpdateFontGroup: (
    group: keyof TypographyDesign,
    patch: Partial<FontStyleSpec>
  ) => void;
  onSelectTemplate: (id: TemplateId) => void;
}

const COLOR_FIELDS: { key: keyof Omit<ColorDesign, 'presetId'>; label: string }[] = [
  { key: 'primary', label: 'Primary' },
  { key: 'secondary', label: 'Secondary' },
  { key: 'background', label: 'Background' },
  { key: 'text1', label: 'Text 1' },
  { key: 'text2', label: 'Text 2' },
];

const FONT_GROUPS: {
  key: keyof TypographyDesign;
  label: string;
  usage: string;
}[] = [
  { key: 'primary', label: 'Primary Font', usage: 'Food names & headings' },
  { key: 'secondary', label: 'Secondary Font', usage: 'Food descriptions' },
  { key: 'tertiary', label: 'Tertiary Font', usage: 'Food prices' },
];

const FontGroupControl: React.FC<{
  label: string;
  usage: string;
  spec: FontStyleSpec;
  onChange: (patch: Partial<FontStyleSpec>) => void;
}> = ({ label, usage, spec, onChange }) => {
  const familyId = useId();
  const sizeInputId = useId();
  const sizeSelectId = useId();
  const weightId = useId();

  const supportedWeights = getSupportedWeightsForFont(spec.fontFamily);
  const presetMatch = FONT_SIZE_PRESETS.includes(spec.fontSize)
    ? String(spec.fontSize)
    : '';

  return (
    <div className="font-group-card">
      <div className="font-group-card__head">
        <span className="font-group-card__title">{label}</span>
        <span className="font-group-card__usage">{usage}</span>
      </div>

      <div className="control-block">
        <label htmlFor={familyId} className="control-label">
          Font Family
        </label>
        <select
          id={familyId}
          className="panel-select"
          value={spec.fontFamily}
          onChange={(e) => onChange({ fontFamily: e.target.value })}
        >
          {FONT_OPTIONS.map((f) => (
            <option key={f.label} value={f.value}>
              {f.label} ({f.category})
            </option>
          ))}
        </select>
      </div>

      <div className="control-row-2">
        <div className="control-block">
          <label htmlFor={sizeInputId} className="control-label">
            Font Size
          </label>
          <div className="px-combo">
            <input
              id={sizeInputId}
              type="number"
              min={1}
              max={120}
              className="px-combo__input"
              value={spec.fontSize}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 120) {
                  onChange({ fontSize: parsed });
                }
              }}
            />
            <span className="px-combo__unit">px</span>
            <div className="px-combo__select-wrap">
              <ChevronDown
                size={12}
                className="px-combo__chevron"
                aria-hidden="true"
              />
              <select
                id={sizeSelectId}
                aria-label={`${label} preset size`}
                className="px-combo__select"
                value={presetMatch}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!Number.isNaN(val)) {
                    onChange({ fontSize: val });
                  }
                }}
              >
                <option value="" disabled>
                  px
                </option>
                {FONT_SIZE_PRESETS.map((sz) => (
                  <option key={sz} value={String(sz)}>
                    {sz}px
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="control-block">
          <label htmlFor={weightId} className="control-label">
            Font Weight
          </label>
          <select
            id={weightId}
            className="panel-select"
            value={spec.fontWeight}
            onChange={(e) =>
              onChange({ fontWeight: parseInt(e.target.value, 10) })
            }
          >
            {supportedWeights.map((w) => (
              <option key={w} value={w}>
                {WEIGHT_LABELS[w] ?? String(w)}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

const TemplateMiniPreview: React.FC<{
  templateId: TemplateId;
  colors: ColorDesign;
}> = ({ templateId, colors }) => {
  return (
    <div
      className={`tpl-thumb tpl-thumb--${templateId}`}
      style={{
        backgroundColor: colors.background,
        color: colors.text1,
        borderColor: colors.secondary,
      }}
      aria-hidden="true"
    >
      <div className="tpl-thumb__body">
        <div className="tpl-thumb__rows">
          <div className="tpl-thumb__row">
            <span
              className="tpl-thumb__img"
              style={{ backgroundColor: colors.primary }}
            />
            <div className="tpl-thumb__stack">
              <span
                className="tpl-thumb__bar"
                style={{ backgroundColor: colors.text1 }}
              />
              <span
                className="tpl-thumb__bar tpl-thumb__bar--short"
                style={{ backgroundColor: colors.text2 }}
              />
            </div>
            <span
              className="tpl-thumb__price"
              style={{ backgroundColor: colors.primary }}
            />
          </div>
          <div className="tpl-thumb__row">
            <span
              className="tpl-thumb__img"
              style={{ backgroundColor: colors.secondary }}
            />
            <div className="tpl-thumb__stack">
              <span
                className="tpl-thumb__bar"
                style={{ backgroundColor: colors.text1 }}
              />
              <span
                className="tpl-thumb__bar tpl-thumb__bar--short"
                style={{ backgroundColor: colors.text2 }}
              />
            </div>
            <span
              className="tpl-thumb__price"
              style={{ backgroundColor: colors.primary }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const DesignPanel: React.FC<DesignPanelProps> = ({
  design,
  selectedTemplate,
  isOpen,
  showMobileClose,
  onCloseMobile,
  onUpdateColors,
  onApplyColorPreset,
  onUpdateFontGroup,
  onSelectTemplate,
}) => {
  const [activeTab, setActiveTab] = useState<'customize' | 'templates'>('customize');
  const { colors, typography } = design;

  return (
    <>
      {isOpen && (
        <div
          className="panel-backdrop panel-backdrop--design"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`design-panel ${isOpen ? 'is-open' : ''}`}
        aria-label="Design panel"
      >
        <div className="design-panel__header">
          <div className="design-panel__title-group">
            <span className="design-panel__sheet-grip" aria-hidden="true" />
            <div className="panel-mode-tabs" role="tablist" aria-label="Design mode">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'customize'}
                className={`panel-mode-tab ${
                  activeTab === 'customize' ? 'is-active' : ''
                }`}
                onClick={() => setActiveTab('customize')}
              >
                Customize
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'templates'}
                className={`panel-mode-tab ${
                  activeTab === 'templates' ? 'is-active' : ''
                }`}
                onClick={() => setActiveTab('templates')}
              >
                Templates
              </button>
            </div>
          </div>
          {showMobileClose && (
            <button
              type="button"
              className="icon-btn panel-mobile-close"
              aria-label="Close Design panel"
              onClick={onCloseMobile}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="design-panel__scroll">
          {activeTab === 'customize' ? (
            <>
              {/* A. Colors */}
              <details className="design-accordion" open>
                <summary className="design-accordion__summary">
                  <ChevronRight
                    size={14}
                    className="design-accordion__chevron"
                    aria-hidden="true"
                  />
                  <Palette
                    size={14}
                    className="design-accordion__icon"
                    aria-hidden="true"
                  />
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
                            className={`color-preset-btn ${
                              isSelected ? 'is-selected' : ''
                            }`}
                            aria-pressed={isSelected}
                            onClick={() => onApplyColorPreset(preset)}
                          >
                            <span
                              className="color-preset-btn__dots"
                              aria-hidden="true"
                            >
                              <span
                                style={{ backgroundColor: preset.colors.background }}
                              />
                              <span
                                style={{ backgroundColor: preset.colors.primary }}
                              />
                              <span
                                style={{ backgroundColor: preset.colors.secondary }}
                              />
                            </span>
                            <span className="color-preset-btn__name">
                              {preset.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="control-block">
                    <div className="control-label">Custom Colors</div>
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
                                onChange={(e) =>
                                  onUpdateColors({ [key]: e.target.value })
                                }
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

              {/* B. Typography */}
              <details className="design-accordion" open>
                <summary className="design-accordion__summary">
                  <ChevronRight
                    size={14}
                    className="design-accordion__chevron"
                    aria-hidden="true"
                  />
                  <Type
                    size={14}
                    className="design-accordion__icon"
                    aria-hidden="true"
                  />
                  <span>Typography</span>
                </summary>
                <div className="design-accordion__content">
                  {FONT_GROUPS.map((group) => (
                    <FontGroupControl
                      key={group.key}
                      label={group.label}
                      usage={group.usage}
                      spec={typography[group.key]}
                      onChange={(patch) => onUpdateFontGroup(group.key, patch)}
                    />
                  ))}
                </div>
              </details>
            </>
          ) : (
            <div className="panel-templates-section">
              <p className="panel-templates-hint">
                Switch layouts anytime—your food items stay intact.
              </p>
              <div className="panel-templates-grid">
                {TEMPLATES.map((tpl) => {
                  const isSelected = tpl.id === selectedTemplate;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      className={`template-card ${isSelected ? 'is-selected' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => onSelectTemplate(tpl.id)}
                    >
                      <TemplateMiniPreview templateId={tpl.id} colors={colors} />
                      <span className="template-card__meta">
                        <span className="template-card__name">{tpl.name}</span>
                        <span className="template-card__tagline">{tpl.tagline}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
