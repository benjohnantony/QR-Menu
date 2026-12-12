import type { ColorPreset, TemplateDefinition } from '../types/menu';

export const COLOR_PRESETS: ColorPreset[] = [
  {
    id: 'warm-bistro',
    name: 'Warm Bistro',
    colors: {
      primary: '#8B3A2B',
      secondary: '#F5EFE6',
      background: '#FFFDF9',
      text1: '#1F1A17',
      text2: '#635850',
    },
  },
  {
    id: 'midnight-lounge',
    name: 'Midnight Lounge',
    colors: {
      primary: '#D4A853',
      secondary: '#1C2026',
      background: '#121519',
      text1: '#F3F1EC',
      text2: '#A9B1BD',
    },
  },
  {
    id: 'botanical-garden',
    name: 'Botanical',
    colors: {
      primary: '#234F3E',
      secondary: '#EEF4F0',
      background: '#FAFDFB',
      text1: '#16241D',
      text2: '#4A6356',
    },
  },
  {
    id: 'saffron-spice',
    name: 'Saffron Spice',
    colors: {
      primary: '#B54708',
      secondary: '#FFF4E5',
      background: '#FFFCF7',
      text1: '#261710',
      text2: '#6E5141',
    },
  },
  {
    id: 'nordic-chalk',
    name: 'Nordic Chalk',
    colors: {
      primary: '#0F172A',
      secondary: '#F1F5F9',
      background: '#FFFFFF',
      text1: '#0F172A',
      text2: '#475569',
    },
  },
  {
    id: 'espresso-gold',
    name: 'Espresso Gold',
    colors: {
      primary: '#4A2C2A',
      secondary: '#F3ECE7',
      background: '#FAF6F2',
      text1: '#231615',
      text2: '#6B5653',
    },
  },
];

export interface FontOption {
  label: string;
  value: string;
  category: string;
  supportedWeights: number[];
}

export const FONT_OPTIONS: FontOption[] = [
  {
    label: 'Inter',
    value: "'Inter', system-ui, sans-serif",
    category: 'Sans',
    supportedWeights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
  },
  {
    label: 'DM Sans',
    value: "'DM Sans', system-ui, sans-serif",
    category: 'Sans',
    supportedWeights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
  },
  {
    label: 'Montserrat',
    value: "'Montserrat', system-ui, sans-serif",
    category: 'Sans',
    supportedWeights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
  },
  {
    label: 'Plus Jakarta Sans',
    value: "'Plus Jakarta Sans', system-ui, sans-serif",
    category: 'Sans',
    supportedWeights: [200, 300, 400, 500, 600, 700, 800],
  },
  {
    label: 'Space Grotesk',
    value: "'Space Grotesk', system-ui, sans-serif",
    category: 'Display',
    supportedWeights: [300, 400, 500, 600, 700],
  },
  {
    label: 'Playfair Display',
    value: "'Playfair Display', Georgia, serif",
    category: 'Serif',
    supportedWeights: [400, 500, 600, 700, 800, 900],
  },
  {
    label: 'Cormorant Garamond',
    value: "'Cormorant Garamond', Georgia, serif",
    category: 'Serif',
    supportedWeights: [300, 400, 500, 600, 700],
  },
  {
    label: 'Lora',
    value: "'Lora', Georgia, serif",
    category: 'Serif',
    supportedWeights: [400, 500, 600, 700],
  },
];

export const WEIGHT_LABELS: Record<number, string> = {
  100: '100 · Thin',
  200: '200 · Extra Light',
  300: '300 · Light',
  400: '400 · Regular',
  500: '500 · Medium',
  600: '600 · Semibold',
  700: '700 · Bold',
  800: '800 · Extra Bold',
  900: '900 · Black',
};

export const FONT_SIZE_PRESETS = [10, 12, 13, 14, 15, 16, 18, 20, 22, 24, 28, 32];

export function getSupportedWeightsForFont(fontValue: string): number[] {
  return (
    FONT_OPTIONS.find((f) => f.value === fontValue)?.supportedWeights ?? [
      400, 500, 600, 700,
    ]
  );
}

export function clampWeightToFont(fontValue: string, weight: number): number {
  const supported = getSupportedWeightsForFont(fontValue);
  if (supported.includes(weight)) return weight;
  return supported.reduce((closest, curr) =>
    Math.abs(curr - weight) < Math.abs(closest - weight) ? curr : closest
  );
}

export const TEMPLATES: TemplateDefinition[] = [
  { id: 'classic', name: 'Classic', tagline: 'Timeless bistro rows' },
  { id: 'modern', name: 'Modern', tagline: 'Crisp cards & price pills' },
  { id: 'elegant', name: 'Elegant', tagline: 'Fine dining editorial' },
  { id: 'minimal', name: 'Minimal', tagline: 'Swiss clean grid' },
  { id: 'foodie', name: 'Foodie', tagline: 'Photo-first showcase' },
  { id: 'traditional', name: 'Traditional', tagline: 'Framed heritage menu' },
];
