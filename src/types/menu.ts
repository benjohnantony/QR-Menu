export type TemplateId =
  | 'classic'
  | 'modern'
  | 'elegant'
  | 'minimal'
  | 'foodie'
  | 'traditional';

export type LanguageCode = 'en' | 'es' | 'fr' | 'it' | 'de' | 'ja' | 'hi' | 'ar';

export interface FoodItemTranslation {
  name?: string;
  details?: string;
}

export interface FoodItem {
  id: string;
  name: string;
  details: string;
  price: string;
  imageUrl?: string;
  translations?: Partial<Record<LanguageCode, FoodItemTranslation>>;
}

export interface ColorDesign {
  presetId: string;
  primary: string;
  secondary: string;
  background: string;
  text: string;
  accent: string;
}

export type TitleStyle =
  | 'uppercase-tracked'
  | 'editorial-serif'
  | 'bold-clean'
  | 'underlined';

export interface TypographyDesign {
  headingFont: string;
  bodyFont: string;
  categoryStyle: TitleStyle;
  itemTitleSize: 'sm' | 'md' | 'lg';
  itemTitleWeight: '500' | '600' | '700';
  descriptionSize: 'xs' | 'sm' | 'md';
  descriptionWeight: '400' | '500';
  baseScale: number;
}

export interface LanguageDesign {
  primaryLanguage: LanguageCode;
  configuredLanguages: LanguageCode[];
  activeLanguage: LanguageCode;
}

export interface MenuDesign {
  colors: ColorDesign;
  typography: TypographyDesign;
  language: LanguageDesign;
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
