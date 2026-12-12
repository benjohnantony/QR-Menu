import React, { useEffect, useId, useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import type { LanguageCode, RestaurantInfo } from '../../types/menu';
import { getLanguageMeta, getRestaurantField } from '../../utils/localization';
import { readAndCompressImage } from '../../utils/imageUtils';
import { ModalDialog } from '../ModalDialog';

export type RestaurantFocusSection =
  | 'general'
  | 'media'
  | 'contact'
  | 'extra';

interface RestaurantInfoModalProps {
  open: boolean;
  onClose: () => void;
  restaurant: RestaurantInfo;
  activeLanguage: LanguageCode;
  primaryLanguage: LanguageCode;
  focusSection?: RestaurantFocusSection;
  onSave: (patch: Partial<RestaurantInfo>) => void;
}

export const RestaurantInfoModal: React.FC<RestaurantInfoModalProps> = ({
  open,
  onClose,
  restaurant,
  activeLanguage,
  primaryLanguage,
  focusSection = 'general',
  onSave,
}) => {
  const isSecondaryLang = activeLanguage !== primaryLanguage;
  const activeLangLabel = getLanguageMeta(activeLanguage).label;
  const primaryLangLabel = getLanguageMeta(primaryLanguage).label;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [hours, setHours] = useState('');
  const [extraInfo, setExtraInfo] = useState('');
  const [currency, setCurrency] = useState('$');
  const [logoUrl, setLogoUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const nameId = useId();
  const descId = useId();
  const addressId = useId();
  const phoneId = useId();
  const emailId = useId();
  const hoursId = useId();
  const extraId = useId();
  const currencyId = useId();
  const logoInputId = useId();
  const coverInputId = useId();

  useEffect(() => {
    if (!open) return;
    const nameField = getRestaurantField(restaurant, 'name', activeLanguage, primaryLanguage);
    const descField = getRestaurantField(restaurant, 'description', activeLanguage, primaryLanguage);
    const addrField = getRestaurantField(restaurant, 'address', activeLanguage, primaryLanguage);
    const hoursField = getRestaurantField(restaurant, 'hours', activeLanguage, primaryLanguage);
    const extraField = getRestaurantField(restaurant, 'extraInfo', activeLanguage, primaryLanguage);

    setName(isSecondaryLang && !nameField.isTranslated ? '' : nameField.value);
    setDescription(isSecondaryLang && !descField.isTranslated ? '' : descField.value);
    setAddress(isSecondaryLang && !addrField.isTranslated ? '' : addrField.value);
    setHours(isSecondaryLang && !hoursField.isTranslated ? '' : hoursField.value);
    setExtraInfo(isSecondaryLang && !extraField.isTranslated ? '' : extraField.value);

    setPhone(restaurant.phone);
    setEmail(restaurant.email);
    setCurrency(restaurant.currency || '$');
    setLogoUrl(restaurant.logoUrl);
    setCoverUrl(restaurant.coverUrl);
    setUploadError(null);
  }, [open, restaurant, activeLanguage, primaryLanguage, isSecondaryLang]);

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'logo' | 'cover'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadError(null);
      const dataUrl = await readAndCompressImage(file, target === 'logo' ? 400 : 1100);
      if (target === 'logo') {
        setLogoUrl(dataUrl);
      } else {
        setCoverUrl(dataUrl);
      }
    } catch {
      setUploadError('Could not load the selected image. Please try another file.');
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
      address: address.trim(),
      hours: hours.trim(),
      extraInfo: extraInfo.trim(),
      ...(isSecondaryLang
        ? {}
        : {
            phone: phone.trim(),
            email: email.trim(),
            currency: currency.trim() || '$',
            logoUrl,
            coverUrl,
          }),
    });
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Edit Restaurant Information"
      subtitle={
        isSecondaryLang
          ? `Translating content into ${activeLangLabel} (${primaryLangLabel} shown as reference)`
          : 'Changes update your live QR menu immediately'
      }
      maxWidth="540px"
    >
      <form className="modal-form" onSubmit={handleSubmit}>
        {!isSecondaryLang && (
          <div className="media-upload-grid">
            <div className="media-upload-card">
              <div className="form-label">Restaurant Logo</div>
              <div className="media-preview media-preview--logo">
                {logoUrl ? (
                  <img src={logoUrl} alt="Restaurant logo preview" />
                ) : (
                  <ImagePlus size={22} aria-hidden="true" />
                )}
              </div>
              <div className="media-upload-actions">
                <label htmlFor={logoInputId} className="btn-secondary btn-xs">
                  <Upload size={13} aria-hidden="true" />
                  <span>{logoUrl ? 'Change' : 'Upload'}</span>
                </label>
                <input
                  id={logoInputId}
                  type="file"
                  accept="image/*"
                  className="visually-hidden"
                  onChange={(e) => handleImageUpload(e, 'logo')}
                />
                {logoUrl && (
                  <button
                    type="button"
                    className="btn-ghost btn-xs"
                    onClick={() => setLogoUrl('')}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>

            <div className="media-upload-card">
              <div className="form-label">Cover / Header Image</div>
              <div className="media-preview media-preview--cover">
                {coverUrl ? (
                  <img src={coverUrl} alt="Restaurant cover preview" />
                ) : (
                  <ImagePlus size={22} aria-hidden="true" />
                )}
              </div>
              <div className="media-upload-actions">
                <label htmlFor={coverInputId} className="btn-secondary btn-xs">
                  <Upload size={13} aria-hidden="true" />
                  <span>{coverUrl ? 'Change' : 'Upload'}</span>
                </label>
                <input
                  id={coverInputId}
                  type="file"
                  accept="image/*"
                  className="visually-hidden"
                  onChange={(e) => handleImageUpload(e, 'cover')}
                />
                {coverUrl && (
                  <button
                    type="button"
                    className="btn-ghost btn-xs"
                    onClick={() => setCoverUrl('')}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {uploadError && <p className="form-error">{uploadError}</p>}

        <div className="form-field">
          <label htmlFor={nameId} className="form-label">
            Restaurant Name {!isSecondaryLang && <span className="req">*</span>}
          </label>
          {isSecondaryLang && (
            <span className="form-ref">
              {primaryLangLabel}: {restaurant.name}
            </span>
          )}
          <input
            id={nameId}
            type="text"
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={isSecondaryLang ? restaurant.name : 'e.g. Osteria Verde'}
            required={!isSecondaryLang}
            autoFocus={focusSection === 'general' || focusSection === 'media'}
          />
        </div>

        <div className="form-field">
          <label htmlFor={descId} className="form-label">
            Description
          </label>
          {isSecondaryLang && restaurant.description && (
            <span className="form-ref">
              {primaryLangLabel}: {restaurant.description}
            </span>
          )}
          <textarea
            id={descId}
            rows={2}
            className="form-textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              isSecondaryLang
                ? restaurant.description
                : 'Short story, cuisine style, or dining note'
            }
          />
        </div>

        <div className="form-grid-2">
          <div className="form-field">
            <label htmlFor={addressId} className="form-label">
              Address / Location
            </label>
            <input
              id={addressId}
              type="text"
              className="form-input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={isSecondaryLang ? restaurant.address : '42 Mercer St'}
              autoFocus={focusSection === 'contact'}
            />
          </div>
          <div className="form-field">
            <label htmlFor={hoursId} className="form-label">
              Opening Hours
            </label>
            <input
              id={hoursId}
              type="text"
              className="form-input"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              placeholder={isSecondaryLang ? restaurant.hours : 'Tue–Sun · 11 AM – 10 PM'}
            />
          </div>
        </div>

        {!isSecondaryLang && (
          <div className="form-grid-3">
            <div className="form-field">
              <label htmlFor={phoneId} className="form-label">
                Phone
              </label>
              <input
                id={phoneId}
                type="tel"
                className="form-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (212) 555-0148"
              />
            </div>
            <div className="form-field">
              <label htmlFor={emailId} className="form-label">
                Contact Email
              </label>
              <input
                id={emailId}
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ciao@restaurant.com"
              />
            </div>
            <div className="form-field">
              <label htmlFor={currencyId} className="form-label">
                Currency
              </label>
              <input
                id={currencyId}
                type="text"
                maxLength={4}
                className="form-input"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                placeholder="$"
              />
            </div>
          </div>
        )}

        <div className="form-field">
          <label htmlFor={extraId} className="form-label">
            Additional Information
          </label>
          {isSecondaryLang && restaurant.extraInfo && (
            <span className="form-ref">
              {primaryLangLabel}: {restaurant.extraInfo}
            </span>
          )}
          <input
            id={extraId}
            type="text"
            className="form-input"
            value={extraInfo}
            onChange={(e) => setExtraInfo(e.target.value)}
            placeholder={
              isSecondaryLang
                ? restaurant.extraInfo
                : 'Allergen notice, Wi-Fi info, or service note'
            }
            autoFocus={focusSection === 'extra'}
          />
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            Save Changes
          </button>
        </div>
      </form>
    </ModalDialog>
  );
};
