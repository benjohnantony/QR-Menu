import React, { useMemo, useState } from 'react';
import {
  AlignLeft,
  ChevronDown,
  ChevronRight,
  DollarSign,
  Folder,
  Image as ImageIcon,
  Layers as LayersIcon,
  Pencil,
  Plus,
  Type,
  Utensils,
  X,
} from 'lucide-react';
import type { CanvasSelection, FoodFieldKey, FoodItem } from '../types/menu';
import type { LayerNode } from '../types/layers';

interface LayersPanelProps {
  items: FoodItem[];
  selection: CanvasSelection | null;
  isOpen: boolean;
  showMobileClose: boolean;
  onCloseMobile: () => void;
  onSelectLayer: (selection: CanvasSelection) => void;
  onEditItem: (item: FoodItem, focusField?: FoodFieldKey) => void;
  onAddItem: () => void;
}

/**
 * Dynamically transforms menu data into a recursive LayerNode hierarchy.
 * Ready to wrap items in Category groups or prepend Restaurant/Banner sections later.
 */
function buildMenuLayerTree(items: FoodItem[]): LayerNode[] {
  return items.map((item, idx) => {
    const paddedIndex = String(idx + 1).padStart(2, '0');
    return {
      id: item.id,
      label: `Food Item ${paddedIndex}`,
      sublabel: item.name,
      kind: 'item',
      targetItemId: item.id,
      children: [
        {
          id: `${item.id}:name`,
          label: 'Food Name',
          kind: 'property',
          targetItemId: item.id,
          targetField: 'name',
        },
        {
          id: `${item.id}:details`,
          label: 'Food Details',
          kind: 'property',
          targetItemId: item.id,
          targetField: 'details',
        },
        {
          id: `${item.id}:image`,
          label: 'Food Image',
          kind: 'property',
          targetItemId: item.id,
          targetField: 'image',
        },
        {
          id: `${item.id}:price`,
          label: 'Food Price',
          kind: 'property',
          targetItemId: item.id,
          targetField: 'price',
        },
      ],
    };
  });
}

function renderNodeIcon(node: LayerNode) {
  if (node.kind === 'group') {
    return <Folder size={13} className="layer-node__type-icon" aria-hidden="true" />;
  }
  if (node.kind === 'item') {
    return <Utensils size={13} className="layer-node__type-icon" aria-hidden="true" />;
  }
  switch (node.targetField) {
    case 'name':
      return <Type size={12} className="layer-node__type-icon" aria-hidden="true" />;
    case 'details':
      return <AlignLeft size={12} className="layer-node__type-icon" aria-hidden="true" />;
    case 'image':
      return <ImageIcon size={12} className="layer-node__type-icon" aria-hidden="true" />;
    case 'price':
      return <DollarSign size={12} className="layer-node__type-icon" aria-hidden="true" />;
    default:
      return null;
  }
}

interface LayerBranchProps {
  node: LayerNode;
  depth: number;
  collapsedMap: Record<string, boolean>;
  onToggleExpand: (nodeId: string) => void;
  selection: CanvasSelection | null;
  itemsById: Map<string, FoodItem>;
  onSelectLayer: (selection: CanvasSelection) => void;
  onEditItem: (item: FoodItem, focusField?: FoodFieldKey) => void;
}

const LayerBranch: React.FC<LayerBranchProps> = ({
  node,
  depth,
  collapsedMap,
  onToggleExpand,
  selection,
  itemsById,
  onSelectLayer,
  onEditItem,
}) => {
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const isExpanded = !collapsedMap[node.id];

  const isSelected =
    Boolean(selection) &&
    Boolean(node.targetItemId) &&
    selection!.itemId === node.targetItemId &&
    (node.kind === 'property'
      ? selection!.field === node.targetField
      : !selection!.field);

  const targetItem = node.targetItemId
    ? itemsById.get(node.targetItemId)
    : undefined;

  return (
    <div className="layer-branch" role="treeitem" aria-expanded={hasChildren ? isExpanded : undefined} aria-selected={isSelected}>
      <div
        className={`layer-row ${isSelected ? 'is-selected' : ''} layer-row--${node.kind}`}
        style={{ paddingInlineStart: `${10 + depth * 16}px` }}
      >
        {hasChildren ? (
          <button
            type="button"
            className="layer-expand-btn"
            aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${node.label}`}
            onClick={() => onToggleExpand(node.id)}
          >
            {isExpanded ? (
              <ChevronDown size={13} aria-hidden="true" />
            ) : (
              <ChevronRight size={13} aria-hidden="true" />
            )}
          </button>
        ) : (
          <span className="layer-expand-spacer" aria-hidden="true" />
        )}

        <button
          type="button"
          className="layer-select-btn"
          onClick={() => {
            if (!node.targetItemId) return;
            onSelectLayer({
              itemId: node.targetItemId,
              field: node.targetField,
            });
          }}
        >
          {renderNodeIcon(node)}
          <span className="layer-select-btn__text">
            <span className="layer-select-btn__label">{node.label}</span>
            {node.sublabel && (
              <span className="layer-select-btn__sublabel">{node.sublabel}</span>
            )}
          </span>
        </button>

        {targetItem && (
          <button
            type="button"
            className="layer-edit-btn"
            aria-label={`Edit ${node.sublabel ?? node.label}`}
            onClick={() => onEditItem(targetItem, node.targetField)}
          >
            <Pencil size={12} aria-hidden="true" />
          </button>
        )}
      </div>

      {hasChildren && isExpanded && (
        <div className="layer-children" role="group">
          {node.children!.map((child) => (
            <LayerBranch
              key={child.id}
              node={child}
              depth={depth + 1}
              collapsedMap={collapsedMap}
              onToggleExpand={onToggleExpand}
              selection={selection}
              itemsById={itemsById}
              onSelectLayer={onSelectLayer}
              onEditItem={onEditItem}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const LayersPanel: React.FC<LayersPanelProps> = ({
  items,
  selection,
  isOpen,
  showMobileClose,
  onCloseMobile,
  onSelectLayer,
  onEditItem,
  onAddItem,
}) => {
  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>({});

  const layerTree = useMemo(() => buildMenuLayerTree(items), [items]);
  const itemsById = useMemo(
    () => new Map(items.map((item) => [item.id, item])),
    [items]
  );

  const selectedItem = selection ? itemsById.get(selection.itemId) : undefined;

  const toggleExpand = (nodeId: string) => {
    setCollapsedMap((prev) => ({
      ...prev,
      [nodeId]: !prev[nodeId],
    }));
  };

  return (
    <>
      {isOpen && (
        <div
          className="panel-backdrop panel-backdrop--layers"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`layers-panel ${isOpen ? 'is-open' : ''}`}
        aria-label="Layers panel"
      >
        <div className="layers-panel__header">
          <div className="layers-panel__title-wrap">
            <LayersIcon size={14} aria-hidden="true" />
            <h2 className="layers-panel__title">LAYERS</h2>
          </div>
          {showMobileClose && (
            <button
              type="button"
              className="icon-btn panel-mobile-close"
              aria-label="Close Layers panel"
              onClick={onCloseMobile}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="layers-panel__scroll" role="tree" aria-label="Menu layers">
          {layerTree.length === 0 ? (
            <div className="layers-empty">No food items yet</div>
          ) : (
            layerTree.map((node) => (
              <LayerBranch
                key={node.id}
                node={node}
                depth={0}
                collapsedMap={collapsedMap}
                onToggleExpand={toggleExpand}
                selection={selection}
                itemsById={itemsById}
                onSelectLayer={onSelectLayer}
                onEditItem={onEditItem}
              />
            ))
          )}
        </div>

        <div className="layers-panel__footer">
          {selectedItem && (
            <button
              type="button"
              className="btn-secondary btn-sm layers-edit-selected-btn"
              onClick={() => onEditItem(selectedItem, selection?.field)}
            >
              <Pencil size={13} aria-hidden="true" />
              <span>Edit Selected</span>
            </button>
          )}
          <button
            type="button"
            className="btn-primary btn-sm layers-add-btn"
            onClick={onAddItem}
          >
            <Plus size={14} aria-hidden="true" />
            <span>Add Food Item</span>
          </button>
        </div>
      </aside>
    </>
  );
};
