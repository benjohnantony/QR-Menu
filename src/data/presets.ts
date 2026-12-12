import type {
  ColorPreset,
  DietaryTag,
  LanguageCode,
  TemplateDefinition,
} from '../types/menu';

export const COLOR_PRESETS: ColorPreset[] = [
  {
    id: 'warm-bistro',
    name: 'Warm Bistro',
    colors: {
      primary: '#8B3A2B',
      secondary: '#F5EFE6',
      background: '#FFFDF9',
      text: '#1F1A17',
      accent: '#C97B36',
    },
  },
  {
    id: 'midnight-lounge',
    name: 'Midnight Lounge',
    colors: {
      primary: '#D4A853',
      secondary: '#1C2026',
      background: '#121519',
      text: '#F3F1EC',
      accent: '#E07A5F',
    },
  },
  {
    id: 'botanical-garden',
    name: 'Botanical',
    colors: {
      primary: '#234F3E',
      secondary: '#EEF4F0',
      background: '#FAFDFB',
      text: '#16241D',
      accent: '#7D9B76',
    },
  },
  {
    id: 'saffron-spice',
    name: 'Saffron Spice',
    colors: {
      primary: '#B54708',
      secondary: '#FFF4E5',
      background: '#FFFCF7',
      text: '#261710',
      accent: '#DC6803',
    },
  },
  {
    id: 'nordic-chalk',
    name: 'Nordic Chalk',
    colors: {
      primary: '#1E293B',
      secondary: '#F1F5F9',
      background: '#FFFFFF',
      text: '#0F172A',
      accent: '#0284C7',
    },
  },
  {
    id: 'espresso-gold',
    name: 'Espresso Gold',
    colors: {
      primary: '#4A2C2A',
      secondary: '#F3ECE7',
      background: '#FAF6F2',
      text: '#231615',
      accent: '#B08968',
    },
  },
];

export const FONT_OPTIONS: { label: string; value: string; category: string }[] = [
  { label: 'Playfair Display', value: "'Playfair Display', Georgia, serif", category: 'Serif' },
  { label: 'Cormorant Garamond', value: "'Cormorant Garamond', Georgia, serif", category: 'Serif' },
  { label: 'Lora', value: "'Lora', Georgia, serif", category: 'Serif' },
  { label: 'Plus Jakarta Sans', value: "'Plus Jakarta Sans', system-ui, sans-serif", category: 'Sans' },
  { label: 'DM Sans', value: "'DM Sans', system-ui, sans-serif", category: 'Sans' },
  { label: 'Inter', value: "'Inter', system-ui, sans-serif", category: 'Sans' },
  { label: 'Space Grotesk', value: "'Space Grotesk', system-ui, sans-serif", category: 'Display' },
];

export const TEMPLATES: TemplateDefinition[] = [
  { id: 'classic', name: 'Classic', tagline: 'Timeless bistro layout' },
  { id: 'modern', name: 'Modern', tagline: 'Crisp card grid & pills' },
  { id: 'elegant', name: 'Elegant', tagline: 'Fine dining editorial' },
  { id: 'minimal', name: 'Minimal', tagline: 'Swiss clean typography' },
  { id: 'foodie', name: 'Foodie', tagline: 'Photo-first showcase' },
  { id: 'traditional', name: 'Traditional', tagline: 'Framed heritage menu' },
];

export const LANGUAGES: { code: LanguageCode; label: string; nativeLabel: string; dir?: 'rtl' | 'ltr' }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español' },
  { code: 'fr', label: 'French', nativeLabel: 'Français' },
  { code: 'it', label: 'Italian', nativeLabel: 'Italiano' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', dir: 'rtl' },
];

export const DIETARY_TAG_LABELS: Record<DietaryTag, string> = {
  spicy: 'Spicy',
  'gluten-free': 'Gluten-Free',
  'chefs-special': "Chef's Special",
  popular: 'Popular',
  'dairy-free': 'Dairy-Free',
  'nut-free': 'Nut-Free',
};
