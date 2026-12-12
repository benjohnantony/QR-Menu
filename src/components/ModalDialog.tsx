import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}

/**
 * Accessible native <dialog> modal following modern web guidance:
 * - Uses showModal() for native top-layer, inert background, and Esc dismissal
 * - Includes closedby="any" + pointerdown/pointerup fallback for light dismiss
 * - Avoids redundant ARIA roles/focus traps
 */
export const ModalDialog: React.FC<ModalDialogProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = '500px',
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  const isOutsideRect = (e: React.PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) => {
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    pressedOutsideRef.current = isOutsideRect(e, dialog);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      if (pressedOutsideRef.current && isOutsideRect(e, dialog)) {
        dialog.close();
      }
    }
    pressedOutsideRef.current = false;
  };

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      className="editor-dialog"
      aria-labelledby={titleId}
      style={{ '--dialog-max-width': maxWidth } as React.CSSProperties}
      {...({ closedby: 'any' } as Record<string, string>)}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      <div className="editor-dialog__inner">
        <header className="editor-dialog__header">
          <div>
            <h1 id={titleId} className="editor-dialog__title">
              {title}
            </h1>
            {subtitle && <p className="editor-dialog__subtitle">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label={`Close ${title}`}
            onClick={() => dialogRef.current?.close()}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        <div className="editor-dialog__body">{children}</div>
      </div>
    </dialog>
  );
};
