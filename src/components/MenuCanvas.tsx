import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Globe,
  GripVertical,
  Info,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Trash2,
  Utensils,
} from 'lucide-react';
import type {
  Establishment,
  MenuCategory,
  MenuItem,
} from '../types/menu';
import { DIETARY_TAG_LABELS } from '../data/presets';
import {
  getCategoryField,
  getItemField,
  getLanguageMeta,
  getRestaurantField,
} from '../utils/localization';
import { readAndCompressImage } from '../utils/imageUtils';
import type { RestaurantFocusSection } from './editors/RestaurantInfoModal';

interface MenuCanvasProps {
  establishment: Establishment;
  onEditRestaurant: (section: RestaurantFocusSection) => void;
  onQuickUpdateRestaurantName: (name: string) => void;
  onQuickUploadRestaurantImage: (field: 'logoUrl' | 'coverUrl', dataUrl: string) => void;
  onAddCategory: () => void;
  onEditCategory: (category: MenuCategory) => void;
  onToggleCategoryVisibility: (category: MenuCategory) => void;
  onDeleteCategory: (category: MenuCategory) => void;
  onReorderCategories: (fromIndex: number, toIndex: number) => void;
  onAddItem: (category: MenuCategory) => void;
  onEditItem: (category: MenuCategory, item: MenuItem) => void;
  onQuickUpdateItemPrice: (categoryId: string, itemId: string, price: string) => void;
  onQuickUploadItemImage: (categoryId: string, itemId: string, dataUrl: string) => void;
  onDuplicateItem: (categoryId: string, itemId: string) => void;
  onDeleteItem: (category: MenuCategory, item: MenuItem) => void;
  onReorderItems: (categoryId: string, fromIndex: number, toIndex: number) => void;
  onSwitchToPrimaryLanguage: () => void;
}

const ITEM_SIZE_MAP = {
  sm: '0.94rem',
  md: '1.03rem',
  lg: '1.14rem',
};

const DESC_SIZE_MAP = {
  xs: '0.78rem',
  sm: '0.85rem',
  md: '0.93rem',
};

export const MenuCanvas: React.FC<MenuCanvasProps> = ({
  establishment,
  onEditRestaurant,
  onQuickUpdateRestaurantName,
  onQuickUploadRestaurantImage,
  onAddCategory,
  onEditCategory,
  onToggleCategoryVisibility,
  onDeleteCategory,
  onReorderCategories,
  onAddItem,
  onEditItem,
  onQuickUpdateItemPrice,
  onQuickUploadItemImage,
  onDuplicateItem,
  onDeleteItem,
  onReorderItems,
  onSwitchToPrimaryLanguage,
}) => {
  const { restaurant, categories, design, templateId } = establishment;
  const { colors, typography, language } = design;
  const activeLang = language.activeLanguage;
  const primaryLang = language.primaryLanguage;
  const isSecondaryLang = activeLang !== primaryLang;
  const langMeta = getLanguageMeta(activeLang);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingRestName, setEditingRestName] = useState(false);
  const [restNameDraft, setRestNameDraft] = useState('');
  const [editingPriceKey, setEditingPriceKey] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState('');

  // Drag state
  const [dragCategoryIndex, setDragCategoryIndex] = useState<number | null>(null);
  const [dragOverCategoryIndex, setDragOverCategoryIndex] = useState<number | null>(null);
  const [dragItemState, setDragItemState] = useState<{
    categoryId: string;
    index: number;
  } | null>(null);
  const [dragOverItemKey, setDragOverItemKey] = useState<string | null>(null);

  const coverFileRef = useRef<HTMLInputElement>(null);
  const logoFileRef = useRef<HTMLInputElement>(null);
  const itemFileRef = useRef<HTMLInputElement>(null);
  const pendingItemPhotoTarget = useRef<{ categoryId: string; itemId: string } | null>(
    null
  );

  const restName = getRestaurantField(restaurant, 'name', activeLang, primaryLang);
  const restDesc = getRestaurantField(restaurant, 'description', activeLang, primaryLang);
  const restAddress = getRestaurantField(restaurant, 'address', activeLang, primaryLang);
  const restHours = getRestaurantField(restaurant, 'hours', activeLang, primaryLang);
  const restExtra = getRestaurantField(restaurant, 'extraInfo', activeLang, primaryLang);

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

  const handleDirectImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    handler: (dataUrl: string) => void,
    maxDim: number
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndCompressImage(file, maxDim);
      handler(dataUrl);
    } finally {
      e.target.value = '';
    }
  };

  const commitRestaurantName = () => {
    setEditingRestName(false);
    const trimmed = restNameDraft.trim();
    if (trimmed && trimmed !== restName.value) {
      onQuickUpdateRestaurantName(trimmed);
    }
  };

  const commitPriceEdit = (categoryId: string, item: MenuItem) => {
    setEditingPriceKey(null);
    const trimmed = priceDraft.trim();
    if (trimmed && trimmed !== item.price) {
      onQuickUpdateItemPrice(categoryId, item.id, trimmed);
    }
  };

  return (
    <div
      className="canvas-viewport"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setSelectedId(null);
        }
      }}
    >
      {/* Hidden shared file inputs for instant photo replacement on canvas */}
      <input
        ref={coverFileRef}
        type="file"
        accept="image/*"
        className="visually-hidden"
        aria-label="Upload cover image"
        onChange={(e) =>
          handleDirectImageUpload(
            e,
            (url) => onQuickUploadRestaurantImage('coverUrl', url),
            1100
          )
        }
      />
      <input
        ref={logoFileRef}
        type="file"
        accept="image/*"
        className="visually-hidden"
        aria-label="Upload restaurant logo"
        onChange={(e) =>
          handleDirectImageUpload(
            e,
            (url) => onQuickUploadRestaurantImage('logoUrl', url),
            400
          )
        }
      />
      <input
        ref={itemFileRef}
        type="file"
        accept="image/*"
        className="visually-hidden"
        aria-label="Upload dish photograph"
        onChange={(e) => {
          const target = pendingItemPhotoTarget.current;
          if (!target) return;
          handleDirectImageUpload(
            e,
            (url) => onQuickUploadItemImage(target.categoryId, target.itemId, url),
            720
          );
        }}
      />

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

      <article
        className={`menu-canvas menu-canvas--${templateId} cat-style--${typography.categoryStyle}`}
        style={canvasVars}
        lang={activeLang}
        dir={langMeta.dir ?? 'ltr'}
        aria-label={`${restName.value} QR Menu Canvas`}
      >
        {/* Restaurant Header */}
        <header className="menu-header">
          <div
            className={`menu-cover editable-region ${
              selectedId === 'rest-cover' ? 'is-selected' : ''
            }`}
            onClick={() => setSelectedId('rest-cover')}
          >
            {restaurant.coverUrl ? (
              <img
                src={restaurant.coverUrl}
                alt={`${restName.value} cover`}
                className="menu-cover__img"
              />
            ) : (
              <div className="menu-cover__placeholder">
                <Camera size={20} aria-hidden="true" />
                <span>Add Cover Photo</span>
              </div>
            )}
            <div className="region-actions region-actions--top-right">
              <button
                type="button"
                className="canvas-pill-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  coverFileRef.current?.click();
                }}
              >
                <Camera size={12} aria-hidden="true" />
                <span>{restaurant.coverUrl ? 'Change Cover' : 'Add Cover'}</span>
              </button>
              <button
                type="button"
                className="canvas-pill-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditRestaurant('media');
                }}
              >
                <Pencil size={12} aria-hidden="true" />
                <span>Edit Info</span>
              </button>
            </div>
          </div>

          <div className="menu-identity">
            <div
              className={`menu-logo-wrap editable-region ${
                selectedId === 'rest-logo' ? 'is-selected' : ''
              }`}
              onClick={() => setSelectedId('rest-logo')}
            >
              {restaurant.logoUrl ? (
                <img
                  src={restaurant.logoUrl}
                  alt={`${restName.value} logo`}
                  className="menu-logo__img"
                />
              ) : (
                <div className="menu-logo__placeholder">
                  <Utensils size={20} aria-hidden="true" />
                </div>
              )}
              <button
                type="button"
                className="logo-edit-badge"
                aria-label="Change restaurant logo"
                onClick={(e) => {
                  e.stopPropagation();
                  logoFileRef.current?.click();
                }}
              >
                <Camera size={11} aria-hidden="true" />
              </button>
            </div>

            <div
              className={`menu-title-block editable-region ${
                selectedId === 'rest-name' ? 'is-selected' : ''
              }`}
              onClick={() => setSelectedId('rest-name')}
            >
              {editingRestName ? (
                <input
                  type="text"
                  className="inline-canvas-input inline-canvas-input--title"
                  value={restNameDraft}
                  autoFocus
                  aria-label="Edit restaurant name"
                  onChange={(e) => setRestNameDraft(e.target.value)}
                  onBlur={commitRestaurantName}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitRestaurantName();
                    if (e.key === 'Escape') setEditingRestName(false);
                  }}
                />
              ) : (
                <div className="menu-title-row">
                  <h1
                    className="menu-restaurant-name"
                    onDoubleClick={() => {
                      setRestNameDraft(restName.value);
                      setEditingRestName(true);
                    }}
                  >
                    {restName.value}
                  </h1>
                  <button
                    type="button"
                    className="inline-edit-trigger"
                    aria-label="Edit restaurant name"
                    onClick={(e) => {
                      e.stopPropagation();
                      setRestNameDraft(restName.value);
                      setEditingRestName(true);
                    }}
                  >
                    <Pencil size={12} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            <div
              className={`menu-desc-block editable-region ${
                selectedId === 'rest-desc' ? 'is-selected' : ''
              }`}
              onClick={() => setSelectedId('rest-desc')}
            >
              <p className="menu-restaurant-desc">
                {restDesc.value || 'Add a short description of your restaurant...'}
              </p>
              <button
                type="button"
                className="inline-edit-trigger"
                aria-label="Edit restaurant description"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditRestaurant('general');
                }}
              >
                <Pencil size={12} aria-hidden="true" />
              </button>
            </div>

            <div
              className={`menu-meta-block editable-region ${
                selectedId === 'rest-contact' ? 'is-selected' : ''
              }`}
              onClick={() => setSelectedId('rest-contact')}
            >
              <div className="menu-meta-chips">
                {restAddress.value && (
                  <span className="menu-meta-chip">
                    <MapPin size={12} aria-hidden="true" />
                    <span>{restAddress.value}</span>
                  </span>
                )}
                {restHours.value && (
                  <span className="menu-meta-chip">
                    <Clock size={12} aria-hidden="true" />
                    <span>{restHours.value}</span>
                  </span>
                )}
                {restaurant.phone && (
                  <span className="menu-meta-chip">
                    <Phone size={12} aria-hidden="true" />
                    <span>{restaurant.phone}</span>
                  </span>
                )}
                {restaurant.email && (
                  <span className="menu-meta-chip">
                    <Mail size={12} aria-hidden="true" />
                    <span>{restaurant.email}</span>
                  </span>
                )}
              </div>
              <button
                type="button"
                className="inline-edit-trigger"
                aria-label="Edit address and contact details"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditRestaurant('contact');
                }}
              >
                <Pencil size={12} aria-hidden="true" />
              </button>
            </div>

            <div
              className={`menu-extra-block editable-region ${
                selectedId === 'rest-extra' ? 'is-selected' : ''
              }`}
              onClick={() => setSelectedId('rest-extra')}
            >
              {restExtra.value ? (
                <p className="menu-extra-note">
                  <Info size={12} aria-hidden="true" />
                  <span>{restExtra.value}</span>
                </p>
              ) : (
                <p className="menu-extra-note is-placeholder">
                  <Info size={12} aria-hidden="true" />
                  <span>Add allergen, Wi-Fi, or service note...</span>
                </p>
              )}
              <button
                type="button"
                className="inline-edit-trigger"
                aria-label="Edit additional restaurant information"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditRestaurant('extra');
                }}
              >
                <Pencil size={12} aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        {/* Categories & Menu Items */}
        <div className="menu-categories">
          {categories.map((category, catIndex) => {
            const catName = getCategoryField(category, 'name', activeLang, primaryLang);
            const catDesc = getCategoryField(
              category,
              'description',
              activeLang,
              primaryLang
            );
            const isCatSelected = selectedId === category.id;
            const isDragTarget = dragOverCategoryIndex === catIndex;

            return (
              <section
                key={category.id}
                className={`menu-category ${!category.visible ? 'is-hidden-cat' : ''} ${
                  isCatSelected ? 'is-selected' : ''
                } ${isDragTarget ? 'is-drag-over' : ''}`}
                aria-label={catName.value}
                onDragOver={(e) => {
                  if (dragCategoryIndex === null) return;
                  e.preventDefault();
                  setDragOverCategoryIndex(catIndex);
                }}
                onDragLeave={() => {
                  if (dragOverCategoryIndex === catIndex) {
                    setDragOverCategoryIndex(null);
                  }
                }}
                onDrop={(e) => {
                  if (dragCategoryIndex === null) return;
                  e.preventDefault();
                  onReorderCategories(dragCategoryIndex, catIndex);
                  setDragCategoryIndex(null);
                  setDragOverCategoryIndex(null);
                }}
              >
                <div
                  className={`menu-category__header editable-region ${
                    category.backgroundImageUrl ? 'has-bg-img' : ''
                  }`}
                  style={
                    category.backgroundImageUrl
                      ? { backgroundImage: `url("${category.backgroundImageUrl}")` }
                      : undefined
                  }
                  onClick={() => setSelectedId(category.id)}
                >
                  {category.backgroundImageUrl && (
                    <div className="menu-category__scrim" aria-hidden="true" />
                  )}
                  <div className="menu-category__heading-wrap">
                    <div className="menu-category__title-row">
                      <h2 className="menu-category__title">{catName.value}</h2>
                      {!category.visible && (
                        <span className="visibility-pill">Hidden</span>
                      )}
                    </div>
                    {catDesc.value && (
                      <p className="menu-category__desc">{catDesc.value}</p>
                    )}
                  </div>

                  <div
                    className="category-controls"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span
                      className="drag-handle"
                      draggable
                      title="Drag to reorder category"
                      aria-label={`Drag to reorder ${catName.value}`}
                      onDragStart={() => {
                        setDragCategoryIndex(catIndex);
                        setDragItemState(null);
                      }}
                      onDragEnd={() => {
                        setDragCategoryIndex(null);
                        setDragOverCategoryIndex(null);
                      }}
                    >
                      <GripVertical size={13} aria-hidden="true" />
                    </span>
                    <button
                      type="button"
                      className="cat-ctrl-btn"
                      aria-label={`Move ${catName.value} up`}
                      disabled={catIndex === 0}
                      onClick={() => onReorderCategories(catIndex, catIndex - 1)}
                    >
                      <ArrowUp size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="cat-ctrl-btn"
                      aria-label={`Move ${catName.value} down`}
                      disabled={catIndex === categories.length - 1}
                      onClick={() => onReorderCategories(catIndex, catIndex + 1)}
                    >
                      <ArrowDown size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="cat-ctrl-btn"
                      aria-label={
                        category.visible
                          ? `Hide ${catName.value}`
                          : `Show ${catName.value}`
                      }
                      onClick={() => onToggleCategoryVisibility(category)}
                    >
                      {category.visible ? (
                        <Eye size={13} aria-hidden="true" />
                      ) : (
                        <EyeOff size={13} aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      className="cat-ctrl-btn"
                      aria-label={`Edit ${catName.value}`}
                      onClick={() => onEditCategory(category)}
                    >
                      <Pencil size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="cat-ctrl-btn cat-ctrl-btn--danger"
                      aria-label={`Delete ${catName.value}`}
                      onClick={() => onDeleteCategory(category)}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="menu-items-list">
                  {category.items.length === 0 ? (
                    <div className="empty-category-box">
                      No dishes in this category yet. Add your first item below.
                    </div>
                  ) : (
                    category.items.map((item, itemIndex) => {
                      const itemName = getItemField(
                        item,
                        'name',
                        activeLang,
                        primaryLang
                      );
                      const itemDesc = getItemField(
                        item,
                        'description',
                        activeLang,
                        primaryLang
                      );
                      const isItemSelected = selectedId === item.id;
                      const itemDragKey = `${category.id}:${item.id}`;
                      const isPriceEditing = editingPriceKey === item.id;

                      return (
                        <div
                          key={item.id}
                          className={`menu-item-card editable-region ${
                            isItemSelected ? 'is-selected' : ''
                          } ${
                            item.availability === 'hidden' ? 'is-hidden-item' : ''
                          } ${
                            item.availability === 'sold-out' ? 'is-sold-out' : ''
                          } ${dragOverItemKey === itemDragKey ? 'is-drag-over' : ''}`}
                          onClick={() => setSelectedId(item.id)}
                          onDragOver={(e) => {
                            if (
                              !dragItemState ||
                              dragItemState.categoryId !== category.id
                            ) {
                              return;
                            }
                            e.preventDefault();
                            setDragOverItemKey(itemDragKey);
                          }}
                          onDragLeave={() => {
                            if (dragOverItemKey === itemDragKey) {
                              setDragOverItemKey(null);
                            }
                          }}
                          onDrop={(e) => {
                            if (
                              !dragItemState ||
                              dragItemState.categoryId !== category.id
                            ) {
                              return;
                            }
                            e.preventDefault();
                            onReorderItems(
                              category.id,
                              dragItemState.index,
                              itemIndex
                            );
                            setDragItemState(null);
                            setDragOverItemKey(null);
                          }}
                        >
                          <div className="menu-item-card__main">
                            <div className="menu-item-card__info">
                              <div className="menu-item-card__top">
                                <span
                                  className={`diet-indicator diet-indicator--${item.dietaryType}`}
                                  title={
                                    item.dietaryType === 'veg'
                                      ? 'Vegetarian'
                                      : item.dietaryType === 'vegan'
                                      ? 'Vegan'
                                      : 'Non-Vegetarian'
                                  }
                                >
                                  <span />
                                </span>
                                <h3 className="menu-item-card__name">
                                  {itemName.value}
                                </h3>
                              </div>

                              {itemDesc.value && (
                                <p className="menu-item-card__desc">
                                  {itemDesc.value}
                                </p>
                              )}

                              <div className="menu-item-card__footer">
                                {isPriceEditing ? (
                                  <div
                                    className="inline-price-wrap"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <span className="inline-price-currency">
                                      {restaurant.currency}
                                    </span>
                                    <input
                                      type="text"
                                      className="inline-canvas-input inline-canvas-input--price"
                                      value={priceDraft}
                                      autoFocus
                                      aria-label={`Edit price for ${itemName.value}`}
                                      onChange={(e) => setPriceDraft(e.target.value)}
                                      onBlur={() => commitPriceEdit(category.id, item)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          commitPriceEdit(category.id, item);
                                        }
                                        if (e.key === 'Escape') {
                                          setEditingPriceKey(null);
                                        }
                                      }}
                                    />
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    className="menu-item-card__price-btn"
                                    aria-label={`Edit price ${restaurant.currency}${item.price} for ${itemName.value}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setPriceDraft(item.price);
                                      setEditingPriceKey(item.id);
                                    }}
                                  >
                                    {restaurant.currency}
                                    {item.price}
                                  </button>
                                )}

                                {item.availability === 'sold-out' && (
                                  <span className="status-tag status-tag--soldout">
                                    Sold Out
                                  </span>
                                )}
                                {item.availability === 'hidden' && (
                                  <span className="status-tag status-tag--hidden">
                                    Hidden
                                  </span>
                                )}
                                {item.tags.map((tag) => (
                                  <span key={tag} className="diet-tag">
                                    {DIETARY_TAG_LABELS[tag]}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {item.imageUrl ? (
                              <div className="menu-item-card__media">
                                <img
                                  src={item.imageUrl}
                                  alt={itemName.value}
                                  className="menu-item-card__img"
                                />
                                <button
                                  type="button"
                                  className="item-photo-btn"
                                  aria-label={`Change photograph for ${itemName.value}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    pendingItemPhotoTarget.current = {
                                      categoryId: category.id,
                                      itemId: item.id,
                                    };
                                    itemFileRef.current?.click();
                                  }}
                                >
                                  <Camera size={12} aria-hidden="true" />
                                </button>
                              </div>
                            ) : (
                              templateId === 'foodie' && (
                                <button
                                  type="button"
                                  className="menu-item-card__media-empty"
                                  aria-label={`Add photograph for ${itemName.value}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    pendingItemPhotoTarget.current = {
                                      categoryId: category.id,
                                      itemId: item.id,
                                    };
                                    itemFileRef.current?.click();
                                  }}
                                >
                                  <Camera size={16} aria-hidden="true" />
                                  <span>Photo</span>
                                </button>
                              )
                            )}
                          </div>

                          <div
                            className="item-controls"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span
                              className="drag-handle"
                              draggable
                              title="Drag to reorder item"
                              aria-label={`Drag to reorder ${itemName.value}`}
                              onDragStart={() => {
                                setDragItemState({
                                  categoryId: category.id,
                                  index: itemIndex,
                                });
                                setDragCategoryIndex(null);
                              }}
                              onDragEnd={() => {
                                setDragItemState(null);
                                setDragOverItemKey(null);
                              }}
                            >
                              <GripVertical size={12} aria-hidden="true" />
                            </span>
                            <button
                              type="button"
                              className="item-ctrl-btn"
                              aria-label={`Move ${itemName.value} up`}
                              disabled={itemIndex === 0}
                              onClick={() =>
                                onReorderItems(category.id, itemIndex, itemIndex - 1)
                              }
                            >
                              <ArrowUp size={12} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="item-ctrl-btn"
                              aria-label={`Move ${itemName.value} down`}
                              disabled={itemIndex === category.items.length - 1}
                              onClick={() =>
                                onReorderItems(category.id, itemIndex, itemIndex + 1)
                              }
                            >
                              <ArrowDown size={12} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="item-ctrl-btn"
                              aria-label={`Edit ${itemName.value}`}
                              onClick={() => onEditItem(category, item)}
                            >
                              <Pencil size={12} aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              className="item-ctrl-btn"
                              aria-label={`Duplicate ${itemName.value}`}
                              onClick={() => onDuplicateItem(category.id, item.id)}
                            >
                              <Copy size={12} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="item-ctrl-btn item-ctrl-btn--danger"
                              aria-label={`Delete ${itemName.value}`}
                              onClick={() => onDeleteItem(category, item)}
                            >
                              <Trash2 size={12} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}

                  <button
                    type="button"
                    className="add-item-btn"
                    onClick={() => onAddItem(category)}
                  >
                    <Plus size={15} aria-hidden="true" />
                    <span>Add Item</span>
                  </button>
                </div>
              </section>
            );
          })}

          <button
            type="button"
            className="add-category-btn"
            onClick={onAddCategory}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Add Category</span>
          </button>
        </div>
      </article>
    </div>
  );
};
