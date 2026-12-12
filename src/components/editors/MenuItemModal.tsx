import React, { useEffect, useId, useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import type {
  DietaryTag,
  DietaryType,
  ItemAvailability,
  LanguageCode,
  MenuItem,
} from '../../types/menu';
import { DIETARY_TAG_LABELS } from '../../data/presets';
import { getItemField, getLanguageMeta } from '../../utils/localization';
import { readAndCompressImage } from '../../utils/imageUtils';
import { ModalDialog } from '../ModalDialog';

interface MenuItemModalProps {
  open: boolean;
  onClose: () => void;
  item?: MenuItem | null;
  categoryName: string;
  currency: string;
  activeLanguage: LanguageCode;
  primaryLanguage: LanguageCode;
  onSave: (data: Omit<MenuItem, 'id'>) => void;
}

const DIETARY_TYPES: { value: DietaryType; label: string }[] = [
  { value: 'veg', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'non-veg', label: 'Non-Veg' },
];

const AVAILABILITY_OPTIONS: { value: ItemAvailability; label: string }[] = [
  { value: 'available', label: 'Available' },
  { value: 'sold-out', label: 'Sold Out' },
  { value: 'hidden', label: 'Hidden' },
];

export const MenuItemModal: React.FC<MenuItemModalProps> = ({
  open,
  onClose,
  item,
  categoryName,
  currency,
  activeLanguage,
  primaryLanguage,
  onSave,
}) => {
  const isEditing = Boolean(item);
  const isSecondaryLang = isEditing && activeLanguage !== primaryLanguage;
  const activeLangLabel = getLanguageMeta(activeLanguage).label;
  const primaryLangLabel = getLanguageMeta(primaryLanguage).label;

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [dietaryType, setDietaryType] = useState<DietaryType>('veg');
  const [tags, setTags] = useState<DietaryTag[]>([]);
  const [availability, setAvailability] = useState<ItemAvailability>('available');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const nameId = useId();
  const priceId = useId();
  const descId = useId();
  const photoInputId = useId();

  useEffect(() => {
    if (!open) return;
    if (item) {
      const nameField = getItemField(item, 'name', activeLanguage, primaryLanguage);
      const descField = getItemField(item, 'description', activeLanguage, primaryLanguage);
      setName(isSecondaryLang && !nameField.isTranslated ? '' : nameField.value);
      setDescription(isSecondaryLang && !descField.isTranslated ? '' : descField.value);
      setPrice(item.price);
      setImageUrl(item.imageUrl ?? '');
      setDietaryType(item.dietaryType);
      setTags(item.tags ?? []);
      setAvailability(item.availability);
    } else {
      setName('');
      setPrice('');
      setDescription('');
      setImageUrl('');
      setDietaryType('veg');
      setTags([]);
      setAvailability('available');
    }
    setUploadError(null);
  }, [open, item, activeLanguage, primaryLanguage, isSecondaryLang]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadError(null);
      const dataUrl = await readAndCompressImage(file, 720);
      setImageUrl(dataUrl);
    } catch {
      setUploadError('Could not process the uploaded image.');
    } finally {
      e.target.value = '';
    }
  };

  const toggleTag = (tag: DietaryTag) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSecondaryLang && (!name.trim() || !price.trim())) return;

    onSave({
      name: name.trim(),
      price: price.trim(),
      description: description.trim(),
      imageUrl: imageUrl || undefined,
      dietaryType,
      tags,
      availability,
    });
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Menu Item' : 'Add Menu Item'}
      subtitle={
        isSecondaryLang
          ? `Translating into ${activeLangLabel} · ${categoryName}`
          : `Category: ${categoryName}`
      }
      maxWidth="500px"
    >
      <form className="modal-form" onSubmit={handleSubmit}>
        <div className="form-grid-name-price">
          <div className="form-field">
            <label htmlFor={nameId} className="form-label">
              Item Name {!isSecondaryLang && <span className="req">*</span>}
            </label>
            {isSecondaryLang && item && (
              <span className="form-ref">
                {primaryLangLabel}: {item.name}
              </span>
            )}
            <input
              id={nameId}
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                isSecondaryLang && item ? item.name : 'e.g. Black Truffle Tagliatelle'
              }
              required={!isSecondaryLang}
              autoFocus
            />
          </div>

          {!isSecondaryLang && (
            <div className="form-field">
              <label htmlFor={priceId} className="form-label">
                Price ({currency}) <span className="req">*</span>
              </label>
              <input
                id={priceId}
                type="text"
                className="form-input"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="18.50"
                required
              />
            </div>
          )}
        </div>

        <div className="form-field">
          <label htmlFor={descId} className="form-label">
            Description
          </label>
          {isSecondaryLang && item?.description && (
            <span className="form-ref">
              {primaryLangLabel}: {item.description}
            </span>
          )}
          <textarea
            id={descId}
            rows={2}
            className="form-textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Key ingredients, preparation style, or allergens"
          />
        </div>

        {!isSecondaryLang && (
          <>
            <div className="form-field">
              <div className="form-label">Food Photograph</div>
              <div className="inline-media-picker">
                <div className="inline-media-picker__thumb inline-media-picker__thumb--square">
                  {imageUrl ? (
                    <img src={imageUrl} alt="Dish photograph preview" />
                  ) : (
                    <ImagePlus size={20} aria-hidden="true" />
                  )}
                </div>
                <div className="inline-media-picker__btns">
                  <label htmlFor={photoInputId} className="btn-secondary btn-xs">
                    <Upload size={13} aria-hidden="true" />
                    <span>{imageUrl ? 'Change Photo' : 'Upload Photo'}</span>
                  </label>
                  <input
                    id={photoInputId}
                    type="file"
                    accept="image/*"
                    className="visually-hidden"
                    onChange={handleImageUpload}
                  />
                  {imageUrl && (
                    <button
                      type="button"
                      className="btn-ghost btn-xs"
                      onClick={() => setImageUrl('')}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
              {uploadError && <p className="form-error">{uploadError}</p>}
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <div className="form-label">Dietary Classification</div>
                <div className="pill-radio-group">
                  {DIETARY_TYPES.map((dt) => (
                    <button
                      key={dt.value}
                      type="button"
                      className={`pill-radio-btn ${
                        dietaryType === dt.value ? 'is-selected' : ''
                      }`}
                      aria-pressed={dietaryType === dt.value}
                      onClick={() => setDietaryType(dt.value)}
                    >
                      <span
                        className={`diet-dot diet-dot--${dt.value}`}
                        aria-hidden="true"
                      />
                      <span>{dt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field">
                <div className="form-label">Availability</div>
                <div className="pill-radio-group">
                  {AVAILABILITY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`pill-radio-btn ${
                        availability === opt.value ? 'is-selected' : ''
                      }`}
                      aria-pressed={availability === opt.value}
                      onClick={() => setAvailability(opt.value)}
                    >
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="form-field">
              <div className="form-label">Dietary & Highlight Tags</div>
              <div className="tag-picker">
                {(Object.keys(DIETARY_TAG_LABELS) as DietaryTag[]).map((tag) => {
                  const active = tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      className={`tag-chip-btn ${active ? 'is-selected' : ''}`}
                      aria-pressed={active}
                      onClick={() => toggleTag(tag)}
                    >
                      {DIETARY_TAG_LABELS[tag]}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {isEditing ? 'Save Item' : 'Save Item'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
};
