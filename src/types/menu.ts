export type DietaryType = 'veg' | 'non-veg' | 'vegan';

export type DietaryTag =
  | 'spicy'
  | 'gluten-free'
  | 'chefs-special'
  | 'popular'
  | 'dairy-free'
  | 'nut-free';

export type ItemAvailability = 'available' | 'sold-out' | 'hidden';

export type TemplateId =
  | 'classic'
  | 'modern'
  | 'elegant'
  | 'minimal'
  | 'foodie'
  | 'traditional';

export type LanguageCode = 'en' | 'es' | 'fr' | 'it' | 'de' | 'ja' | 'hi' | 'ar';

export interface RestaurantTranslation {
  name?: string;
  description?: string;
  address?: string;
  hours?: string;
  extraInfo?: string;
}

export interface RestaurantInfo {
  name: string;
  description: string;
  logoUrl: string;
  coverUrl: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  extraInfo: string;
  currency: string;
  translations?: Partial<Record<LanguageCode, RestaurantTranslation>>;
}

export interface CategoryTranslation {
  name?: string;
  description?: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  description: string;
  backgroundImageUrl?: string;
  visible: boolean;
  items: MenuItem[];
  translations?: Partial<Record<LanguageCode, CategoryTranslation>>;
}

export interface ItemTranslation {
  name?: string;
  description?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  imageUrl?: string;
  dietaryType: DietaryType;
  tags: DietaryTag[];
  availability: ItemAvailability;
  translations?: Partial<Record<LanguageCode, ItemTranslation>>;
}

export interface ColorDesign {
  presetId: string;
  primary: string;
  secondary: string;
  background: string;
  text: string;
  accent: string;
}

export type CategoryHeadingStyle =
  | 'uppercase-tracked'
  | 'editorial-serif'
  | 'bold-clean'
  | 'underlined';

export interface TypographyDesign {
  headingFont: string;
  bodyFont: string;
  categoryStyle: CategoryHeadingStyle;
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
  restaurant: RestaurantInfo;
  categories: MenuCategory[];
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
