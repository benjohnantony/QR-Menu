export type TemplateId =
  | 'classic'
  | 'modern'
  | 'elegant'
  | 'minimal'
  | 'foodie'
  | 'traditional';

export type FoodFieldKey = 'name' | 'details' | 'image' | 'price';

export interface FoodItem {
  id: string;
  name: string;
  details: string;
  price: string;
  imageUrl?: string;
}

export interface ColorDesign {
  presetId: string;
  primary: string;
  secondary: string;
  background: string;
  text1: string;
  text2: string;
}

export interface FontStyleSpec {
  fontFamily: string;
  fontSize: number; // in px
  fontWeight: number; // e.g., 100-900
}

export interface TypographyDesign {
  primary: FontStyleSpec;   // Food names & main headings
  secondary: FontStyleSpec; // Food descriptions & supporting text
  tertiary: FontStyleSpec;  // Food prices
}

export interface MenuDesign {
  colors: ColorDesign;
  typography: TypographyDesign;
}

export interface Establishment {
  id: string;
  name: string;
  currency: string;
  items: FoodItem[];
  design: MenuDesign;
  templateId: TemplateId;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  avatarInitials: string;
}

export interface ColorPreset {
  id: string;
  name: string;
  colors: Omit<ColorDesign, 'presetId'>;
}

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  tagline: string;
}

export interface EditorState {
  establishments: Establishment[];
  activeEstablishmentId: string;
  user: UserProfile;
}

export interface CanvasSelection {
  itemId: string;
  field?: FoodFieldKey;
}
