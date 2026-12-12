import React, { useEffect, useRef } from 'react';
import { ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';
import type {
  CanvasSelection,
  Establishment,
  FoodFieldKey,
  FoodItem,
} from '../types/menu';

interface MenuCanvasProps {
  establishment: Establishment;
  selection: CanvasSelection | null;
  onAddItem: () => void;
  onEditItem: (item: FoodItem, focusField?: FoodFieldKey) => void;
  onDeleteItem: (item: FoodItem) => void;
  onClearSelection: () => void;
}

export const MenuCanvas: React.FC<MenuCanvasProps> = ({
  establishment,
  selection,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onClearSelection,
}) => {
  const { items, currency, design, templateId } = establishment;
  const { colors, typography } = design;

  const elementRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!selection) return;
    const targetKey = selection.field
      ? `${selection.itemId}:${selection.field}`
      : selection.itemId;
    const node = elementRefs.current[targetKey];
    if (node) {
      node.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'nearest',
      });
    }
  }, [selection]);

  const canvasVars = {
    '--menu-primary': colors.primary,
    '--menu-secondary': colors.secondary,
    '--menu-bg': colors.background,
    '--menu-text1': colors.text1,
    '--menu-text2': colors.text2,
    '--menu-primary-font': typography.primary.fontFamily,
    '--menu-primary-size': `${typography.primary.fontSize}px`,
    '--menu-primary-weight': String(typography.primary.fontWeight),
    '--menu-secondary-font': typography.secondary.fontFamily,
    '--menu-secondary-size': `${typography.secondary.fontSize}px`,
    '--menu-secondary-weight': String(typography.secondary.fontWeight),
    '--menu-tertiary-font': typography.tertiary.fontFamily,
    '--menu-tertiary-size': `${typography.tertiary.fontSize}px`,
    '--menu-tertiary-weight': String(typography.tertiary.fontWeight),
  } as React.CSSProperties;

  return (
    <div
      className="canvas-viewport"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClearSelection();
        }
      }}
    >
      <section
        className={`menu-canvas menu-canvas--${templateId}`}
        style={canvasVars}
        lang="en"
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
                const isCardSelected =
                  selection?.itemId === item.id && !selection.field;
                const isNameSelected =
                  selection?.itemId === item.id && selection.field === 'name';
                const isDetailsSelected =
                  selection?.itemId === item.id && selection.field === 'details';
                const isImageSelected =
                  selection?.itemId === item.id && selection.field === 'image';
                const isPriceSelected =
                  selection?.itemId === item.id && selection.field === 'price';

                return (
                  <article
                    key={item.id}
                    ref={(el) => {
                      elementRefs.current[item.id] = el;
                    }}
                    className={`food-card ${
                      isCardSelected ? 'is-layer-selected' : ''
                    }`}
                    onClick={() => onEditItem(item)}
                  >
                    <div
                      ref={(el) => {
                        elementRefs.current[`${item.id}:image`] = el;
                      }}
                      className={`food-card__media ${
                        isImageSelected ? 'is-field-selected' : ''
                      }`}
                    >
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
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
                        <h2
                          ref={(el) => {
                            elementRefs.current[`${item.id}:name`] = el;
                          }}
                          className={`food-card__name ${
                            isNameSelected ? 'is-field-selected' : ''
                          }`}
                        >
                          {item.name}
                        </h2>
                        <span
                          ref={(el) => {
                            elementRefs.current[`${item.id}:price`] = el;
                          }}
                          className={`food-card__price ${
                            isPriceSelected ? 'is-field-selected' : ''
                          }`}
                        >
                          {currency}
                          {item.price}
                        </span>
                      </div>

                      <p
                        ref={(el) => {
                          elementRefs.current[`${item.id}:details`] = el;
                        }}
                        className={`food-card__details ${
                          isDetailsSelected ? 'is-field-selected' : ''
                        } ${!item.details ? 'is-empty-details' : ''}`}
                      >
                        {item.details || 'No details added'}
                      </p>
                    </div>

                    <div
                      className="food-card__actions"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="food-action-btn"
                        aria-label={`Edit ${item.name}`}
                        onClick={() => onEditItem(item)}
                      >
                        <Pencil size={13} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="food-action-btn food-action-btn--danger"
                        aria-label={`Delete ${item.name}`}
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
