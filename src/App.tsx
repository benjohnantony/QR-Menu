import React, { useEffect, useState } from 'react';
import { AlertCircle, Info, Layers, Pencil, X } from 'lucide-react';
import type { CanvasSelection, FoodFieldKey, FoodItem } from './types/menu';
import { useMenuEditorStore } from './hooks/useMenuEditorStore';
import { TopNav } from './components/TopNav';
import { LayersPanel } from './components/LayersPanel';
import { MenuCanvas } from './components/MenuCanvas';
import { DesignPanel } from './components/DesignPanel';
import { FoodItemModal } from './components/editors/FoodItemModal';
import { ConfirmDialog } from './components/editors/ConfirmDialog';
import { AccountModal } from './components/editors/AccountModal';

export const App: React.FC = () => {
  const {
    establishments,
    activeEstablishment,
    user,
    storageError,
    dismissStorageError,
    selectEstablishment,
    addItem,
    updateItem,
    deleteItem,
    updateColors,
    applyColorPreset,
    updateFontGroup,
    setTemplate,
    updateUserProfile,
    resetDemoData,
  } = useMenuEditorStore();

  const [isMobileOrTablet, setIsMobileOrTablet] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 1024;
  });

  const [isLayersOpen, setIsLayersOpen] = useState<boolean>(false);
  const [isDesignOpen, setIsDesignOpen] = useState<boolean>(false);
  const [selection, setSelection] = useState<CanvasSelection | null>(null);

  const [itemModalState, setItemModalState] = useState<
    | { mode: 'create' }
    | { mode: 'edit'; item: FoodItem; focusField?: FoodFieldKey }
    | null
  >(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const syncBreakpoint = (matches: boolean) => {
      setIsMobileOrTablet(matches);
      if (!matches) {
        setIsLayersOpen(false);
        setIsDesignOpen(false);
      }
    };
    syncBreakpoint(mq.matches);
    const handler = (e: MediaQueryListEvent) => syncBreakpoint(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    setSelection(null);
  }, [activeEstablishment.id]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  return (
    <div className="studio-shell">
      <TopNav
        establishments={establishments}
        activeEstablishment={activeEstablishment}
        user={user}
        onSelectEstablishment={selectEstablishment}
        onAddEstablishmentClick={() =>
          setToastMessage(
            'Establishment onboarding is managed outside the menu editor.'
          )
        }
        onOpenAccountSettings={() => setAccountModalOpen(true)}
        onLogoutClick={() =>
          setToastMessage(
            'Session controls are handled by your workspace authentication.'
          )
        }
      />

      <div className="studio-workspace">
        <LayersPanel
          items={activeEstablishment.items}
          selection={selection}
          isOpen={!isMobileOrTablet || isLayersOpen}
          showMobileClose={isMobileOrTablet}
          onCloseMobile={() => setIsLayersOpen(false)}
          onSelectLayer={(sel) => {
            setSelection(sel);
            if (isMobileOrTablet) {
              setIsLayersOpen(false);
            }
          }}
          onEditItem={(item, focusField) => {
            setItemModalState({ mode: 'edit', item, focusField });
            if (isMobileOrTablet) {
              setIsLayersOpen(false);
            }
          }}
          onAddItem={() => {
            setItemModalState({ mode: 'create' });
            if (isMobileOrTablet) {
              setIsLayersOpen(false);
            }
          }}
        />

        <main className="studio-main" aria-label="Menu Editor Workspace">
          <MenuCanvas
            establishment={activeEstablishment}
            selection={selection}
            onAddItem={() => setItemModalState({ mode: 'create' })}
            onEditItem={(item, focusField) =>
              setItemModalState({ mode: 'edit', item, focusField })
            }
            onDeleteItem={(item) =>
              setConfirmState({
                title: 'Delete Food Item',
                message: `Remove "${item.name}" from the menu?`,
                onConfirm: () => {
                  deleteItem(item.id);
                  setSelection((prev) =>
                    prev?.itemId === item.id ? null : prev
                  );
                },
              })
            }
            onClearSelection={() => setSelection(null)}
          />
        </main>

        <DesignPanel
          design={activeEstablishment.design}
          selectedTemplate={activeEstablishment.templateId}
          isOpen={!isMobileOrTablet || isDesignOpen}
          showMobileClose={isMobileOrTablet}
          onCloseMobile={() => setIsDesignOpen(false)}
          onUpdateColors={updateColors}
          onApplyColorPreset={applyColorPreset}
          onUpdateFontGroup={updateFontGroup}
          onSelectTemplate={setTemplate}
        />
      </div>

      {/* Mobile / Tablet Independent Floating Triggers */}
      {isMobileOrTablet && (
        <div className="mobile-fab-bar" aria-label="Editor Panels">
          <button
            type="button"
            className={`mobile-fab mobile-fab--layers ${
              isLayersOpen ? 'is-active' : ''
            }`}
            aria-label="Open Layers panel"
            aria-expanded={isLayersOpen}
            onClick={() => {
              setIsLayersOpen((v) => !v);
              setIsDesignOpen(false);
            }}
          >
            <Layers size={20} aria-hidden="true" />
          </button>

          <button
            type="button"
            className={`mobile-fab mobile-fab--design ${
              isDesignOpen ? 'is-active' : ''
            }`}
            aria-label="Open Design panel"
            aria-expanded={isDesignOpen}
            onClick={() => {
              setIsDesignOpen((v) => !v);
              setIsLayersOpen(false);
            }}
          >
            <Pencil size={20} aria-hidden="true" />
          </button>
        </div>
      )}

      <FoodItemModal
        open={itemModalState !== null}
        onClose={() => setItemModalState(null)}
        item={itemModalState?.mode === 'edit' ? itemModalState.item : null}
        focusField={
          itemModalState?.mode === 'edit' ? itemModalState.focusField : 'name'
        }
        currency={activeEstablishment.currency}
        onSave={(data) => {
          if (!itemModalState) return;
          if (itemModalState.mode === 'edit') {
            updateItem(itemModalState.item.id, data);
          } else {
            addItem(data);
          }
        }}
      />

      <ConfirmDialog
        open={confirmState !== null}
        title={confirmState?.title ?? 'Confirm'}
        message={confirmState?.message ?? ''}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => confirmState?.onConfirm()}
      />

      <AccountModal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        user={user}
        onUpdateUser={updateUserProfile}
        onResetDemoData={() => {
          resetDemoData();
          setSelection(null);
          setToastMessage('Sample menu items and themes restored.');
        }}
      />

      {(storageError || toastMessage) && (
        <div
          className={`studio-toast ${storageError ? 'is-error' : ''}`}
          role={storageError ? 'alert' : 'status'}
          aria-live={storageError ? 'assertive' : 'polite'}
        >
          {storageError ? (
            <AlertCircle size={16} aria-hidden="true" />
          ) : (
            <Info size={16} aria-hidden="true" />
          )}
          <span>{storageError ?? toastMessage}</span>
          <button
            type="button"
            className="icon-btn icon-btn--xs"
            aria-label="Dismiss notification"
            onClick={() => {
              if (storageError) dismissStorageError();
              else setToastMessage(null);
            }}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
