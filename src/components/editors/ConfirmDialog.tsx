import React from 'react';
import { ModalDialog } from '../ModalDialog';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  onCancel,
  onConfirm,
}) => {
  return (
    <ModalDialog open={open} onClose={onCancel} title={title} maxWidth="400px">
      <p className="confirm-message">{message}</p>
      <div className="modal-actions">
        <button
          type="button"
          className="btn-secondary"
          autoFocus
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="button"
          className="btn-danger"
          onClick={() => {
            onConfirm();
            onCancel();
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </ModalDialog>
  );
};
