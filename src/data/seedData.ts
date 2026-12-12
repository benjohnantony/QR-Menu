import type { EditorState } from '../types/menu';
import { COLOR_PRESETS } from './presets';

function svgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export const SEED_ART = {
  osteriaCover: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3E2118"/>
          <stop offset="55%" stop-color="#6F2F21"/>
          <stop offset="100%" stop-color="#B0653B"/>
        </linearGradient>
      </defs>
      <rect width="800" height="320" fill="url(#bg)"/>
      <circle cx="670" cy="70" r="140" fill="#E6B88A" opacity="0.14"/>
      <circle cx="130" cy="270" r="110" fill="#F5EFE6" opacity="0.08"/>
      <path d="M0 245 Q200 205 420 245 T800 230 L800 320 L0 320 Z" fill="#23120D" opacity="0.35"/>
      <g opacity="0.22" stroke="#FFFDF9" stroke-width="2" fill="none">
        <circle cx="400" cy="145" r="72"/>
        <circle cx="400" cy="145" r="56" stroke-dasharray="6 6"/>
      </g>
    </svg>
  `),
  osteriaLogo: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="60" fill="#8B3A2B"/>
      <circle cx="60" cy="60" r="50" fill="none" stroke="#F5EFE6" stroke-width="2" opacity="0.7"/>
      <path d="M60 30 C46 42 44 64 60 88 C76 64 74 42 60 30 Z" fill="#E6B88A"/>
      <path d="M60 38 V84" stroke="#8B3A2B" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M48 54 L60 63 L72 54" fill="none" stroke="#8B3A2B" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
  `),
  bruschetta: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F5EBE0"/>
      <ellipse cx="200" cy="165" rx="130" ry="72" fill="#FFFDF9" stroke="#E5D5C3" stroke-width="4"/>
      <ellipse cx="160" cy="160" rx="52" ry="28" transform="rotate(-12 160 160)" fill="#D4A373"/>
      <ellipse cx="240" cy="168" rx="52" ry="28" transform="rotate(10 240 168)" fill="#C68B59"/>
      <circle cx="148" cy="153" r="10" fill="#C93B2B"/>
      <circle cx="172" cy="162" r="9" fill="#D94E34"/>
      <circle cx="228" cy="162" r="10" fill="#C93B2B"/>
      <circle cx="252" cy="171" r="9" fill="#D94E34"/>
      <path d="M158 145 Q166 135 174 148" fill="#3B6E4C"/>
      <path d="M236 153 Q246 144 252 157" fill="#3B6E4C"/>
    </svg>
  `),
  burrata: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#EDF3EE"/>
      <circle cx="200" cy="155" r="98" fill="#FFFFFF" stroke="#D7E3D9" stroke-width="4"/>
      <circle cx="165" cy="142" r="24" fill="#D9483B"/>
      <circle cx="235" cy="138" r="22" fill="#E88D34"/>
      <circle cx="228" cy="184" r="20" fill="#C83E31"/>
      <ellipse cx="198" cy="156" rx="44" ry="38" fill="#FFFBF2" stroke="#EFE6D5" stroke-width="3"/>
      <path d="M170 118 Q185 104 196 122" fill="#2E6B47"/>
      <path d="M148 178 Q162 166 172 184" fill="#2E6B47"/>
    </svg>
  `),
  truffleTagliatelle: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F2ECE4"/>
      <circle cx="200" cy="154" r="102" fill="#FFFDF9" stroke="#DFD3C3" stroke-width="4"/>
      <circle cx="200" cy="154" r="72" fill="#F3C677"/>
      <path d="M142 152 Q200 112 258 152 Q200 192 142 152 Z" fill="none" stroke="#D99B38" stroke-width="6"/>
      <path d="M152 165 Q200 130 248 165" fill="none" stroke="#E5AE52" stroke-width="5"/>
      <circle cx="185" cy="146" r="9" fill="#3B2B23"/>
      <circle cx="212" cy="158" r="11" fill="#2C1E18"/>
      <circle cx="198" cy="168" r="7" fill="#4B372E"/>
    </svg>
  `),
  margherita: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#FAF0E6"/>
      <circle cx="200" cy="152" r="102" fill="#D89A56"/>
      <circle cx="200" cy="152" r="84" fill="#C9412C"/>
      <circle cx="168" cy="130" r="18" fill="#FFFDF7"/>
      <circle cx="228" cy="134" r="19" fill="#FFFDF7"/>
      <circle cx="176" cy="178" r="17" fill="#FFFDF7"/>
      <circle cx="226" cy="176" r="16" fill="#FFFDF7"/>
      <ellipse cx="200" cy="152" rx="14" ry="8" transform="rotate(-25 200 152)" fill="#2F6F44"/>
      <ellipse cx="188" cy="160" rx="12" ry="7" transform="rotate(20 188 160)" fill="#3A8352"/>
    </svg>
  `),
  tiramisu: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#EFE8E1"/>
      <rect x="115" y="102" width="170" height="106" rx="14" fill="#FFFDF9"/>
      <rect x="125" y="112" width="150" height="22" rx="6" fill="#6F4E37"/>
      <rect x="125" y="136" width="150" height="28" rx="4" fill="#F7EAD7"/>
      <rect x="125" y="166" width="150" height="24" rx="6" fill="#543825"/>
      <circle cx="145" cy="122" r="3" fill="#3C2415"/>
      <circle cx="240" cy="122" r="3" fill="#3C2415"/>
    </svg>
  `),
  negroni: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F7EDE6"/>
      <rect x="148" y="88" width="104" height="128" rx="14" fill="#FFFFFF" stroke="#D9C8BC" stroke-width="4"/>
      <rect x="156" y="124" width="88" height="82" rx="8" fill="#C83E2B"/>
      <rect x="172" y="138" width="42" height="42" rx="6" fill="#FFFFFF" opacity="0.35" transform="rotate(12 193 159)"/>
      <circle cx="222" cy="120" r="24" fill="#F28C28" opacity="0.9"/>
    </svg>
  `),
  kansoCover: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320">
      <defs>
        <linearGradient id="kbg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#121519"/>
          <stop offset="60%" stop-color="#222934"/>
          <stop offset="100%" stop-color="#3C2A21"/>
        </linearGradient>
      </defs>
      <rect width="800" height="320" fill="url(#kbg)"/>
      <circle cx="620" cy="150" r="100" fill="#D4A853" opacity="0.18"/>
      <circle cx="620" cy="150" r="68" fill="none" stroke="#D4A853" stroke-width="2" opacity="0.4"/>
      <path d="M80 260 Q280 210 520 265 T800 240 L800 320 L0 320 Z" fill="#0B0D10" opacity="0.5"/>
    </svg>
  `),
  kansoLogo: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="28" fill="#1C2026"/>
      <circle cx="60" cy="60" r="38" fill="none" stroke="#D4A853" stroke-width="4"/>
      <path d="M38 66 Q60 92 82 66 Z" fill="#D4A853"/>
      <line x1="42" y1="42" x2="78" y2="56" stroke="#F3F1EC" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="42" y1="52" x2="80" y2="44" stroke="#F3F1EC" stroke-width="3.5" stroke-linecap="round"/>
    </svg>
  `),
  tonkotsu: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#1D2229"/>
      <circle cx="200" cy="152" r="98" fill="#2A303B" stroke="#D4A853" stroke-width="4"/>
      <circle cx="200" cy="152" r="78" fill="#E8C284"/>
      <circle cx="172" cy="138" r="20" fill="#FFFDF8"/>
      <circle cx="172" cy="138" r="10" fill="#F29F05"/>
      <ellipse cx="226" cy="144" rx="26" ry="18" fill="#A65E38"/>
      <path d="M162 178 Q200 198 238 176" fill="none" stroke="#FFF4D8" stroke-width="6" stroke-linecap="round"/>
      <circle cx="212" cy="170" r="6" fill="#3B8352"/>
    </svg>
  `),
  gyoza: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#222730"/>
      <rect x="92" y="96" width="216" height="114" rx="22" fill="#F3F1EC"/>
      <path d="M126 168 Q152 128 178 168 Z" fill="#E6B87A" stroke="#C58B47" stroke-width="3"/>
      <path d="M174 168 Q200 128 226 168 Z" fill="#E6B87A" stroke="#C58B47" stroke-width="3"/>
      <path d="M222 168 Q248 128 274 168 Z" fill="#E6B87A" stroke="#C58B47" stroke-width="3"/>
    </svg>
  `),
};

export const INITIAL_EDITOR_STATE: EditorState = {
  activeEstablishmentId: 'est_osteria',
  user: {
    name: 'Elena Rossi',
    email: 'elena@osteriaverde.com',
    role: 'Restaurant Owner',
    avatarInitials: 'ER',
  },
  establishments: [
    {
      id: 'est_osteria',
      templateId: 'classic',
      design: {
        colors: {
          presetId: COLOR_PRESETS[0].id,
          ...COLOR_PRESETS[0].colors,
        },
        typography: {
          headingFont: "'Playfair Display', Georgia, serif",
          bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
          categoryStyle: 'editorial-serif',
          itemTitleSize: 'md',
          itemTitleWeight: '600',
          descriptionSize: 'sm',
          descriptionWeight: '400',
          baseScale: 1,
        },
        language: {
          primaryLanguage: 'en',
          configuredLanguages: ['en', 'it'],
          activeLanguage: 'en',
        },
      },
      restaurant: {
        name: 'Osteria Verde',
        description:
          'Seasonal wood-fired Italian dishes, hand-rolled pasta, and natural wines crafted from local farm harvests.',
        logoUrl: SEED_ART.osteriaLogo,
        coverUrl: SEED_ART.osteriaCover,
        address: '42 Mercer St, West Village',
        phone: '+1 (212) 555-0148',
        email: 'ciao@osteriaverde.com',
        hours: 'Tue–Sun · 11:30 AM – 10:30 PM',
        extraInfo: 'Gluten-free pasta available on request · 18% service for parties of 6+',
        currency: '$',
        translations: {
          it: {
            name: 'Osteria Verde',
            description:
              'Piatti stagionali cotti a legna, pasta fatta a mano e vini naturali da raccolti locali.',
            hours: 'Mar–Dom · 11:30 – 22:30',
            extraInfo: 'Pasta senza glutine disponibile su richiesta',
          },
        },
      },
      categories: [
        {
          id: 'cat_antipasti',
          name: 'Antipasti & Small Plates',
          description: 'Freshly prepared starters meant for sharing at the table.',
          visible: true,
          translations: {
            it: {
              name: 'Antipasti',
              description: 'Piccoli piatti preparati al momento da condividere.',
            },
          },
          items: [
            {
              id: 'item_bruschetta',
              name: 'Heirloom Tomato Bruschetta',
              description:
                'Charred sourdough rubbed with roasted garlic, sweet basil, and aged Modena balsamic.',
              price: '12.50',
              imageUrl: SEED_ART.bruschetta,
              dietaryType: 'vegan',
              tags: ['popular'],
              availability: 'available',
              translations: {
                it: {
                  name: 'Bruschetta al Pomodoro',
                  description:
                    'Pane tostato con aglio arrosto, basilico fresco e aceto balsamico di Modena.',
                },
              },
            },
            {
              id: 'item_burrata',
              name: 'Pugliese Burrata & Figs',
              description:
                'Creamy artisanal burrata with wildflower honey, toasted pistachios, and sea salt focaccia.',
              price: '16.00',
              imageUrl: SEED_ART.burrata,
              dietaryType: 'veg',
              tags: ['chefs-special'],
              availability: 'available',
              translations: {
                it: {
                  name: 'Burrata Pugliese e Fichi',
                  description:
                    'Burrata artigianale con miele millefiori, pistacchi tostati e focaccia.',
                },
              },
            },
          ],
        },
        {
          id: 'cat_mains',
          name: 'Handmade Pasta & Wood-Fired',
          description: 'Bronze-extruded pasta rolled daily and Neapolitan blistered pies.',
          visible: true,
          translations: {
            it: {
              name: 'Primi Piatti e Forno a Legna',
              description: 'Pasta fatta a mano ogni giorno e pizze cotte a legna.',
            },
          },
          items: [
            {
              id: 'item_truffle',
              name: 'Black Truffle Tagliatelle',
              description:
                'Fresh egg ribbons tossed with cultured butter, Parmigiano-Reggiano 24m, and shaved Umbrian truffle.',
              price: '26.00',
              imageUrl: SEED_ART.truffleTagliatelle,
              dietaryType: 'veg',
              tags: ['chefs-special', 'popular'],
              availability: 'available',
              translations: {
                it: {
                  name: 'Tagliatelle al Tartufo Nero',
                  description:
                    'Tagliatelle fresche con burro di malga, Parmigiano 24 mesi e tartufo umbro.',
                },
              },
            },
            {
              id: 'item_margherita',
              name: 'Margherita Verace',
              description:
                'San Marzano DOP tomatoes, fior di latte mozzarella, cold-pressed olive oil, and sweet basil.',
              price: '19.00',
              imageUrl: SEED_ART.margherita,
              dietaryType: 'veg',
              tags: ['popular'],
              availability: 'available',
            },
            {
              id: 'item_ragu',
              name: 'Braised Short Rib Rigatoni',
              description:
                'Slow-simmered Sangiovese beef ragù finished with aged pecorino and rosemary crumbs.',
              price: '28.50',
              dietaryType: 'non-veg',
              tags: [],
              availability: 'available',
            },
          ],
        },
        {
          id: 'cat_dolci',
          name: 'Dolci & Aperitivi',
          description: 'Classic Italian desserts and house-crafted bitters.',
          visible: true,
          translations: {
            it: {
              name: 'Dolci e Aperitivi',
              description: 'Dolci della tradizione italiana e cocktail della casa.',
            },
          },
          items: [
            {
              id: 'item_tiramisu',
              name: 'Espresso Tiramisu',
              description:
                'Savoiardi soaked in single-origin espresso, whipped mascarpone zabaglione, Valrhona cocoa.',
              price: '11.50',
              imageUrl: SEED_ART.tiramisu,
              dietaryType: 'veg',
              tags: ['popular'],
              availability: 'available',
            },
            {
              id: 'item_negroni',
              name: 'Barrel-Aged Negroni',
              description:
                'Botanical gin, sweet vermouth, bitter aperitivo rested 30 days in charred oak.',
              price: '15.00',
              imageUrl: SEED_ART.negroni,
              dietaryType: 'vegan',
              tags: ['gluten-free'],
              availability: 'available',
            },
          ],
        },
      ],
    },
    {
      id: 'est_kanso',
      templateId: 'modern',
      design: {
        colors: {
          presetId: COLOR_PRESETS[1].id,
          ...COLOR_PRESETS[1].colors,
        },
        typography: {
          headingFont: "'Space Grotesk', system-ui, sans-serif",
          bodyFont: "'DM Sans', system-ui, sans-serif",
          categoryStyle: 'uppercase-tracked',
          itemTitleSize: 'md',
          itemTitleWeight: '700',
          descriptionSize: 'sm',
          descriptionWeight: '400',
          baseScale: 1,
        },
        language: {
          primaryLanguage: 'en',
          configuredLanguages: ['en', 'ja'],
          activeLanguage: 'en',
        },
      },
      restaurant: {
        name: 'Kanso Ramen Bar',
        description:
          '18-hour slow-simmered broths, house-alkaline noodles, and charcoal-grilled izakaya small plates.',
        logoUrl: SEED_ART.kansoLogo,
        coverUrl: SEED_ART.kansoCover,
        address: '118 Crosby St, SoHo',
        phone: '+1 (212) 555-0192',
        email: 'hello@kansoramen.com',
        hours: 'Daily · 12:00 PM – 11:30 PM',
        extraInfo: 'Extra ajitama egg or noodle kaedama available anytime',
        currency: '$',
        translations: {
          ja: {
            name: '簡素ラーメンバー',
            description: '18時間じっくり煮込んだスープと自家製麺、炭火焼きの居酒屋小皿料理。',
          },
        },
      },
      categories: [
        {
          id: 'cat_izakaya',
          name: 'Izakaya Starters',
          description: 'Crisp bites from the robata grill and steamer.',
          visible: true,
          items: [
            {
              id: 'item_gyoza',
              name: 'Crispy Pork & Ginger Gyoza',
              description: 'Six pan-seared dumplings with yuzu-soy dipping tare and chili oil.',
              price: '11.00',
              imageUrl: SEED_ART.gyoza,
              dietaryType: 'non-veg',
              tags: ['popular', 'spicy'],
              availability: 'available',
            },
          ],
        },
        {
          id: 'cat_ramen',
          name: 'Signature Bowls',
          description: 'Rich broths paired with wavy Hokkaido-style noodles.',
          visible: true,
          items: [
            {
              id: 'item_tonkotsu',
              name: 'Black Garlic Tonkotsu',
              description:
                'Pork bone broth, torched chashu belly, marinated soft egg, wood ear mushrooms, and mayu oil.',
              price: '21.00',
              imageUrl: SEED_ART.tonkotsu,
              dietaryType: 'non-veg',
              tags: ['chefs-special', 'popular'],
              availability: 'available',
            },
          ],
        },
      ],
    },
  ],
};
