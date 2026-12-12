import React, { useState } from 'react';
import { ChevronDown, ChevronUp, LayoutTemplate } from 'lucide-react';
import type { ColorDesign, TemplateId } from '../types/menu';
import { TEMPLATES } from '../data/presets';

interface TemplateStripProps {
  selectedTemplate: TemplateId;
  colors: ColorDesign;
  onSelectTemplate: (id: TemplateId) => void;
}

const TemplateMiniPreview: React.FC<{
  templateId: TemplateId;
  colors: ColorDesign;
}> = ({ templateId, colors }) => {
  return (
    <div
      className={`tpl-thumb tpl-thumb--${templateId}`}
      style={{
        backgroundColor: colors.background,
        color: colors.text,
        borderColor: colors.secondary,
      }}
      aria-hidden="true"
    >
      <div
        className="tpl-thumb__hero"
        style={{ backgroundColor: colors.primary }}
      >
        <span
          className="tpl-thumb__dot"
          style={{ backgroundColor: colors.accent }}
        />
      </div>
      <div className="tpl-thumb__body">
        <div
          className="tpl-thumb__line tpl-thumb__line--title"
          style={{ backgroundColor: colors.primary }}
        />
        <div className="tpl-thumb__rows">
          <div className="tpl-thumb__row">
            <span
              className="tpl-thumb__bar"
              style={{ backgroundColor: colors.text }}
            />
            {templateId === 'modern' || templateId === 'foodie' ? (
              <span
                className="tpl-thumb__img"
                style={{ backgroundColor: colors.accent }}
              />
            ) : (
              <span
                className="tpl-thumb__price"
                style={{ backgroundColor: colors.secondary }}
              />
            )}
          </div>
          <div className="tpl-thumb__row">
            <span
              className="tpl-thumb__bar tpl-thumb__bar--short"
              style={{ backgroundColor: colors.text }}
            />
            <span
              className="tpl-thumb__price"
              style={{ backgroundColor: colors.secondary }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const TemplateStrip: React.FC<TemplateStripProps> = ({
  selectedTemplate,
  colors,
  onSelectTemplate,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`template-dock ${collapsed ? 'is-collapsed' : ''}`}>
      {collapsed ? (
        <button
          type="button"
          className="template-dock__pill"
          onClick={() => setCollapsed(false)}
          aria-expanded="false"
        >
          <LayoutTemplate size={15} aria-hidden="true" />
          <span>
            Template:{' '}
            <strong>
              {TEMPLATES.find((t) => t.id === selectedTemplate)?.name ?? 'Classic'}
            </strong>
          </span>
          <ChevronUp size={15} aria-hidden="true" />
        </button>
      ) : (
        <div className="template-dock__bar" role="region" aria-label="Menu Templates">
          <div className="template-dock__scroller">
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
                  <span className="template-card__name">{tpl.name}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="template-dock__collapse"
            aria-label="Collapse template selector"
            onClick={() => setCollapsed(true)}
          >
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
