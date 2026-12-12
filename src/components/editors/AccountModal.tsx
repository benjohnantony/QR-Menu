import React, { useEffect, useId, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { UserProfile } from '../../types/menu';
import { ModalDialog } from '../ModalDialog';

interface AccountModalProps {
  open: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpdateUser: (patch: Partial<UserProfile>) => void;
  onResetDemoData: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  open,
  onClose,
  user,
  onUpdateUser,
  onResetDemoData,
}) => {
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const nameId = useId();
  const roleId = useId();

  useEffect(() => {
    if (!open) return;
    setName(user.name);
    setRole(user.role);
  }, [open, user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const parts = trimmed.split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : trimmed.slice(0, 2).toUpperCase();
    onUpdateUser({ name: trimmed, role: role.trim() || 'Owner', avatarInitials: initials });
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Account Settings"
      subtitle={user.email}
      maxWidth="420px"
    >
      <form className="modal-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor={nameId} className="form-label">
            Display Name
          </label>
          <input
            id={nameId}
            type="text"
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
          />
        </div>

        <div className="form-field">
          <label htmlFor={roleId} className="form-label">
            Role
          </label>
          <input
            id={roleId}
            type="text"
            className="form-input"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
        </div>

        <div className="account-reset-box">
          <div>
            <div className="account-reset-box__title">Sample Workspace Data</div>
            <p className="account-reset-box__desc">
              Restore default sample restaurants, menus, and themes.
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary btn-xs"
            onClick={() => {
              onResetDemoData();
              onClose();
            }}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>Reset</span>
          </button>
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
