import React, { useEffect, useId, useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import type { FoodFieldKey, FoodItem } from '../../types/menu';
import { readAndCompressImage } from '../../utils/imageUtils';
import { ModalDialog } from '../ModalDialog';

interface FoodItemModalProps {
  open: boolean;
  onClose: () => void;
  item?: FoodItem | null;
  focusField?: FoodFieldKey;
  currency: string;
  onSave: (data: Omit<FoodItem, 'id'>) => void;
}

export const FoodItemModal: React.FC<FoodItemModalProps> = ({
  open,
  onClose,
  item,
  focusField = 'name',
  currency,
  onSave,
}) => {
  const isEditing = Boolean(item);

  const [name, setName] = useState('');
  const [details, setDetails] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const nameId = useId();
  const detailsId = useId();
  const priceId = useId();
  const photoInputId = useId();

  useEffect(() => {
    if (!open) return;
    if (item) {
      setName(item.name);
      setDetails(item.details);
      setPrice(item.price);
      setImageUrl(item.imageUrl ?? '');
    } else {
      setName('');
      setDetails('');
      setPrice('');
      setImageUrl('');
    }
    setUploadError(null);
  }, [open, item]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price.trim()) return;

    onSave({
      name: name.trim(),
      details: details.trim(),
      price: price.trim(),
      imageUrl: imageUrl || undefined,
    });
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Food Item' : 'Add Food Item'}
      maxWidth="480px"
    >
      <form className="modal-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor={nameId} className="form-label">
            Food Name <span className="req">*</span>
          </label>
          <input
            id={nameId}
            type="text"
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Black Truffle Tagliatelle"
            required
            autoFocus={focusField === 'name' || focusField === 'image'}
          />
        </div>

        <div className="form-field">
          <label htmlFor={detailsId} className="form-label">
            Food Details
          </label>
          <textarea
            id={detailsId}
            rows={3}
            className="form-textarea"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Ingredients, preparation style, or serving notes"
            autoFocus={focusField === 'details'}
          />
        </div>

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
            autoFocus={focusField === 'price'}
          />
        </div>

        <div className="form-field">
          <div className="form-label">Image</div>
          <div className="inline-media-picker">
            <div className="inline-media-picker__thumb inline-media-picker__thumb--square">
              {imageUrl ? (
                <img src={imageUrl} alt="Food item preview" />
              ) : (
                <ImagePlus size={20} aria-hidden="true" />
              )}
            </div>
            <div className="inline-media-picker__btns">
              <label htmlFor={photoInputId} className="btn-secondary btn-xs">
                <Upload size={13} aria-hidden="true" />
                <span>{imageUrl ? 'Replace Image' : 'Upload Image'}</span>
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

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            Save
          </button>
        </div>
      </form>
    </ModalDialog>
  );
};
