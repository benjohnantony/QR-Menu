import type { FoodFieldKey } from './menu';

export type LayerNodeKind = 'group' | 'item' | 'property';

/**
 * Recursive layer tree node designed to support both flat food-item menus
 * and future nested hierarchies (Categories -> Food Items -> Properties,
 * Restaurant Info, Promotional Banners, etc.).
 */
export interface LayerNode {
  id: string;
  label: string;
  sublabel?: string;
  kind: LayerNodeKind;
  targetItemId?: string;
  targetField?: FoodFieldKey;
  children?: LayerNode[];
}
