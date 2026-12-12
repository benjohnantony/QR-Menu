import React, { useEffect, useId, useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import type { LanguageCode, MenuCategory } from '../../types/menu';
import { getCategoryField, getLanguageMeta } from '../../utils/localization';
import { readAndCompressImage } from '../../utils/imageUtils';
import { ModalDialog } from '../ModalDialog';

interface CategoryModalProps {
  open: boolean;
  onClose: () => void;
  category?: MenuCategory | null;
  activeLanguage: LanguageCode;
  primaryLanguage: LanguageCode;
  onSave: (data: {
    name: string;
    description: string;
    backgroundImageUrl?: string;
    visible: boolean;
  }) => void;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({
  open,
  onClose,
  category,
  activeLanguage,
  primaryLanguage,
  onSave,
}) => {
  const isEditing = Boolean(category);
  const isSecondaryLang = isEditing && activeLanguage !== primaryLanguage;
  const activeLangLabel = getLanguageMeta(activeLanguage).label;
  const primaryLangLabel = getLanguageMeta(primaryLanguage).label;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [backgroundImageUrl, setBackgroundImageUrl] = useState('');
  const [visible, setVisible] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const nameId = useId();
  const descId = useId();
  const bgInputId = useId();
  const visibleId = useId();

  useEffect(() => {
    if (!open) return;
    if (category) {
      const nameField = getCategoryField(category, 'name', activeLanguage, primaryLanguage);
      const descField = getCategoryField(
        category,
        'description',
        activeLanguage,
        primaryLanguage
      );
      setName(isSecondaryLang && !nameField.isTranslated ? '' : nameField.value);
      setDescription(isSecondaryLang && !descField.isTranslated ? '' : descField.value);
      setBackgroundImageUrl(category.backgroundImageUrl ?? '');
      setVisible(category.visible);
    } else {
      setName('');
      setDescription('');
      setBackgroundImageUrl('');
      setVisible(true);
    }
    setUploadError(null);
  }, [open, category, activeLanguage, primaryLanguage, isSecondaryLang]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadError(null);
      const dataUrl = await readAndCompressImage(file, 900);
      setBackgroundImageUrl(dataUrl);
    } catch {
      setUploadError('Failed to process the selected image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSecondaryLang && !name.trim()) return;
    onSave({
      name: name.trim(),
      description: description.trim(),
      backgroundImageUrl: backgroundImageUrl || undefined,
      visible,
    });
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Category' : 'Add Category'}
      subtitle={
        isSecondaryLang
          ? `Translating category into ${activeLangLabel}`
          : 'Organize dishes into clear sections on your menu'
      }
      maxWidth="460px"
    >
      <form className="modal-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor={nameId} className="form-label">
            Category Name {!isSecondaryLang && <span className="req">*</span>}
          </label>
          {isSecondaryLang && category && (
            <span className="form-ref">
              {primaryLangLabel}: {category.name}
            </span>
          )}
          <input
            id={nameId}
            type="text"
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={
              isSecondaryLang && category
                ? category.name
                : 'e.g. Wood-Fired Pizzas, Signature Cocktails'
            }
            required={!isSecondaryLang}
            autoFocus
          />
        </div>

        <div className="form-field">
          <label htmlFor={descId} className="form-label">
            Description
          </label>
          {isSecondaryLang && category?.description && (
            <span className="form-ref">
              {primaryLangLabel}: {category.description}
            </span>
          )}
          <textarea
            id={descId}
            rows={2}
            className="form-textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional note shown beneath the category heading"
          />
        </div>

        {!isSecondaryLang && (
          <>
            <div className="form-field">
              <div className="form-label">Category Banner Image (Optional)</div>
              <div className="inline-media-picker">
                <div className="inline-media-picker__thumb">
                  {backgroundImageUrl ? (
                    <img src={backgroundImageUrl} alt="Category banner preview" />
                  ) : (
                    <ImagePlus size={18} aria-hidden="true" />
                  )}
                </div>
                <div className="inline-media-picker__btns">
                  <label htmlFor={bgInputId} className="btn-secondary btn-xs">
                    <Upload size={13} aria-hidden="true" />
                    <span>{backgroundImageUrl ? 'Change Image' : 'Upload Image'}</span>
                  </label>
                  <input
                    id={bgInputId}
                    type="file"
                    accept="image/*"
                    className="visually-hidden"
                    onChange={handleImageChange}
                  />
                  {backgroundImageUrl && (
                    <button
                      type="button"
                      className="btn-ghost btn-xs"
                      onClick={() => setBackgroundImageUrl('')}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
              {uploadError && <p className="form-error">{uploadError}</p>}
            </div>

            <label htmlFor={visibleId} className="checkbox-row">
              <input
                id={visibleId}
                type="checkbox"
                checked={visible}
                onChange={(e) => setVisible(e.target.checked)}
              />
              <span>Visible on customer QR menu</span>
            </label>
          </>
        )}

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {isEditing ? 'Save Category' : 'Add Category'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
};
