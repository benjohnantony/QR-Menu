import React, { useEffect, useState } from 'react';
import { AlertCircle, Info, X } from 'lucide-react';
import type { FoodItem } from './types/menu';
import { useMenuEditorStore } from './hooks/useMenuEditorStore';
import { TopNav } from './components/TopNav';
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
    updateTypography,
    setPrimaryLanguage,
    addLanguage,
    removeLanguage,
    setActiveLanguage,
    setTemplate,
    updateUserProfile,
    resetDemoData,
  } = useMenuEditorStore();

  const [isDesignPanelOpen, setIsDesignPanelOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= 768;
  });

  const [itemModalState, setItemModalState] = useState<
    { mode: 'create' } | { mode: 'edit'; item: FoodItem } | null
  >(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const { language } = activeEstablishment.design;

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
        onToggleDesignPanel={() => setIsDesignPanelOpen((v) => !v)}
        isDesignPanelOpen={isDesignPanelOpen}
      />

      <div className="studio-workspace">
        <main className="studio-main" aria-label="Menu Editor Workspace">
          <MenuCanvas
            establishment={activeEstablishment}
            onAddItem={() => setItemModalState({ mode: 'create' })}
            onEditItem={(item) => setItemModalState({ mode: 'edit', item })}
            onDeleteItem={(item) =>
              setConfirmState({
                title: 'Delete Food Item',
                message: `Remove "${item.name}" from the menu?`,
                onConfirm: () => deleteItem(item.id),
              })
            }
            onSwitchToPrimaryLanguage={() =>
              setActiveLanguage(language.primaryLanguage)
            }
          />
        </main>

        <DesignPanel
          design={activeEstablishment.design}
          selectedTemplate={activeEstablishment.templateId}
          items={activeEstablishment.items}
          isOpen={isDesignPanelOpen}
          onCloseMobile={() => setIsDesignPanelOpen(false)}
          onUpdateColors={updateColors}
          onApplyColorPreset={applyColorPreset}
          onUpdateTypography={updateTypography}
          onSetPrimaryLanguage={setPrimaryLanguage}
          onAddLanguage={addLanguage}
          onRemoveLanguage={removeLanguage}
          onSetActiveLanguage={setActiveLanguage}
          onSelectTemplate={setTemplate}
        />
      </div>

      <FoodItemModal
        open={itemModalState !== null}
        onClose={() => setItemModalState(null)}
        item={itemModalState?.mode === 'edit' ? itemModalState.item : null}
        currency={activeEstablishment.currency}
        activeLanguage={language.activeLanguage}
        primaryLanguage={language.primaryLanguage}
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
