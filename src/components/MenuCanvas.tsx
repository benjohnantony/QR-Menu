import React from 'react';
import { Globe, ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Establishment, FoodItem } from '../types/menu';
import { getFoodItemField, getLanguageMeta } from '../utils/localization';

interface MenuCanvasProps {
  establishment: Establishment;
  onAddItem: () => void;
  onEditItem: (item: FoodItem) => void;
  onDeleteItem: (item: FoodItem) => void;
  onSwitchToPrimaryLanguage: () => void;
}

const ITEM_SIZE_MAP = {
  sm: '0.96rem',
  md: '1.08rem',
  lg: '1.22rem',
};

const DESC_SIZE_MAP = {
  xs: '0.8rem',
  sm: '0.88rem',
  md: '0.96rem',
};

export const MenuCanvas: React.FC<MenuCanvasProps> = ({
  establishment,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onSwitchToPrimaryLanguage,
}) => {
  const { items, currency, design, templateId } = establishment;
  const { colors, typography, language } = design;
  const activeLang = language.activeLanguage;
  const primaryLang = language.primaryLanguage;
  const isSecondaryLang = activeLang !== primaryLang;
  const langMeta = getLanguageMeta(activeLang);

  const canvasVars = {
    '--menu-primary': colors.primary,
    '--menu-secondary': colors.secondary,
    '--menu-bg': colors.background,
    '--menu-text': colors.text,
    '--menu-accent': colors.accent,
    '--menu-heading-font': typography.headingFont,
    '--menu-body-font': typography.bodyFont,
    '--menu-item-size': ITEM_SIZE_MAP[typography.itemTitleSize],
    '--menu-item-weight': typography.itemTitleWeight,
    '--menu-desc-size': DESC_SIZE_MAP[typography.descriptionSize],
    '--menu-desc-weight': typography.descriptionWeight,
    '--menu-scale': String(typography.baseScale),
  } as React.CSSProperties;

  return (
    <div className="canvas-viewport">
      {isSecondaryLang && (
        <div className="canvas-lang-banner">
          <Globe size={14} aria-hidden="true" />
          <span>
            Editing <strong>{langMeta.label}</strong> view
          </span>
          <button
            type="button"
            className="canvas-lang-banner__btn"
            onClick={onSwitchToPrimaryLanguage}
          >
            Back to {getLanguageMeta(primaryLang).label}
          </button>
        </div>
      )}

      <section
        className={`menu-canvas menu-canvas--${templateId}`}
        style={canvasVars}
        lang={activeLang}
        dir={langMeta.dir ?? 'ltr'}
        aria-label="Food Menu Canvas"
      >
        <div className="menu-items-container">
          {items.length === 0 ? (
            <div className="empty-menu-box">
              <p>No food items yet. Add your first dish to begin.</p>
            </div>
          ) : (
            <div className="menu-items-grid">
              {items.map((item) => {
                const itemName = getFoodItemField(
                  item,
                  'name',
                  activeLang,
                  primaryLang
                );
                const itemDetails = getFoodItemField(
                  item,
                  'details',
                  activeLang,
                  primaryLang
                );

                return (
                  <article
                    key={item.id}
                    className="food-card"
                    onClick={() => onEditItem(item)}
                  >
                    <div className="food-card__media">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={itemName.value}
                          className="food-card__img"
                        />
                      ) : (
                        <div className="food-card__placeholder" aria-hidden="true">
                          <ImageIcon size={22} />
                        </div>
                      )}
                    </div>

                    <div className="food-card__body">
                      <div className="food-card__top">
                        <h2 className="food-card__name">{itemName.value}</h2>
                        <span className="food-card__price">
                          {currency}
                          {item.price}
                        </span>
                      </div>

                      {itemDetails.value && (
                        <p className="food-card__details">{itemDetails.value}</p>
                      )}
                    </div>

                    <div
                      className="food-card__actions"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="food-action-btn"
                        aria-label={`Edit ${itemName.value}`}
                        onClick={() => onEditItem(item)}
                      >
                        <Pencil size={13} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="food-action-btn food-action-btn--danger"
                        aria-label={`Delete ${itemName.value}`}
                        onClick={() => onDeleteItem(item)}
                      >
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <button
            type="button"
            className="add-food-item-btn"
            onClick={onAddItem}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Add Food Item</span>
          </button>
        </div>
      </section>
    </div>
  );
};
