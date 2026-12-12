import React, { useEffect, useState } from 'react';
import { AlertCircle, Info, X } from 'lucide-react';
import type { MenuCategory, MenuItem } from './types/menu';
import { useMenuEditorStore } from './hooks/useMenuEditorStore';
import { TopNav } from './components/TopNav';
import { MenuCanvas } from './components/MenuCanvas';
import { DesignPanel } from './components/DesignPanel';
import { TemplateStrip } from './components/TemplateStrip';
import {
  RestaurantInfoModal,
  type RestaurantFocusSection,
} from './components/editors/RestaurantInfoModal';
import { CategoryModal } from './components/editors/CategoryModal';
import { MenuItemModal } from './components/editors/MenuItemModal';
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
    updateRestaurant,
    addCategory,
    updateCategory,
    deleteCategory,
    reorderCategories,
    addItem,
    updateItem,
    duplicateItem,
    deleteItem,
    reorderItems,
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

  // Design panel defaults open on desktop/tablet, closed on mobile
  const [isDesignPanelOpen, setIsDesignPanelOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= 768;
  });

  const [restaurantModalSection, setRestaurantModalSection] =
    useState<RestaurantFocusSection | null>(null);
  const [categoryModalState, setCategoryModalState] = useState<
    | { mode: 'create' }
    | { mode: 'edit'; category: MenuCategory }
    | null
  >(null);
  const [itemModalState, setItemModalState] = useState<
    | { mode: 'create'; category: MenuCategory }
    | { mode: 'edit'; category: MenuCategory; item: MenuItem }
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
            onEditRestaurant={(section) => setRestaurantModalSection(section)}
            onQuickUpdateRestaurantName={(name) => updateRestaurant({ name })}
            onQuickUploadRestaurantImage={(field, dataUrl) =>
              updateRestaurant({ [field]: dataUrl })
            }
            onAddCategory={() => setCategoryModalState({ mode: 'create' })}
            onEditCategory={(category) =>
              setCategoryModalState({ mode: 'edit', category })
            }
            onToggleCategoryVisibility={(category) =>
              updateCategory(category.id, { visible: !category.visible })
            }
            onDeleteCategory={(category) =>
              setConfirmState({
                title: 'Delete Category',
                message: `Delete "${category.name}" and its ${category.items.length} menu item(s)? This cannot be undone.`,
                onConfirm: () => deleteCategory(category.id),
              })
            }
            onReorderCategories={reorderCategories}
            onAddItem={(category) =>
              setItemModalState({ mode: 'create', category })
            }
            onEditItem={(category, item) =>
              setItemModalState({ mode: 'edit', category, item })
            }
            onQuickUpdateItemPrice={(categoryId, itemId, price) =>
              updateItem(categoryId, itemId, { price })
            }
            onQuickUploadItemImage={(categoryId, itemId, imageUrl) =>
              updateItem(categoryId, itemId, { imageUrl })
            }
            onDuplicateItem={duplicateItem}
            onDeleteItem={(category, item) =>
              setConfirmState({
                title: 'Delete Menu Item',
                message: `Remove "${item.name}" from ${category.name}?`,
                onConfirm: () => deleteItem(category.id, item.id),
              })
            }
            onReorderItems={reorderItems}
            onSwitchToPrimaryLanguage={() =>
              setActiveLanguage(language.primaryLanguage)
            }
          />

          <TemplateStrip
            selectedTemplate={activeEstablishment.templateId}
            colors={activeEstablishment.design.colors}
            onSelectTemplate={setTemplate}
          />
        </main>

        <DesignPanel
          design={activeEstablishment.design}
          restaurant={activeEstablishment.restaurant}
          categories={activeEstablishment.categories}
          isOpen={isDesignPanelOpen}
          onCloseMobile={() => setIsDesignPanelOpen(false)}
          onUpdateColors={updateColors}
          onApplyColorPreset={applyColorPreset}
          onUpdateTypography={updateTypography}
          onSetPrimaryLanguage={setPrimaryLanguage}
          onAddLanguage={addLanguage}
          onRemoveLanguage={removeLanguage}
          onSetActiveLanguage={setActiveLanguage}
        />
      </div>

      {/* Editor Modals */}
      <RestaurantInfoModal
        open={restaurantModalSection !== null}
        onClose={() => setRestaurantModalSection(null)}
        restaurant={activeEstablishment.restaurant}
        activeLanguage={language.activeLanguage}
        primaryLanguage={language.primaryLanguage}
        focusSection={restaurantModalSection ?? 'general'}
        onSave={(patch) => updateRestaurant(patch)}
      />

      <CategoryModal
        open={categoryModalState !== null}
        onClose={() => setCategoryModalState(null)}
        category={
          categoryModalState?.mode === 'edit' ? categoryModalState.category : null
        }
        activeLanguage={language.activeLanguage}
        primaryLanguage={language.primaryLanguage}
        onSave={(data) => {
          if (categoryModalState?.mode === 'edit') {
            updateCategory(categoryModalState.category.id, data);
          } else {
            addCategory(data);
          }
        }}
      />

      <MenuItemModal
        open={itemModalState !== null}
        onClose={() => setItemModalState(null)}
        item={itemModalState?.mode === 'edit' ? itemModalState.item : null}
        categoryName={itemModalState?.category.name ?? ''}
        currency={activeEstablishment.restaurant.currency}
        activeLanguage={language.activeLanguage}
        primaryLanguage={language.primaryLanguage}
        onSave={(data) => {
          if (!itemModalState) return;
          if (itemModalState.mode === 'edit') {
            updateItem(itemModalState.category.id, itemModalState.item.id, data);
          } else {
            addItem(itemModalState.category.id, data);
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
          setToastMessage('Sample restaurants and menus restored.');
        }}
      />

      {/* Non-intrusive error or info toast */}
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
