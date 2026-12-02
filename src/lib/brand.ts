// src/lib/brand.ts
// REA-101: fonte única da identidade "Ponto de encontro". Puro (sem React): é lido pela /marca,
// pelos testes e pelo script scripts/brand/export.mjs. Os HSL de THEME_TOKENS são exatamente os
// de src/app/globals.css (o teste theme-tokens.test.ts confere).

export type ThemeName = 'light' | 'dark';

export interface BrandColor {
  key: 'jade' | 'jade-escuro' | 'jade-vivo' | 'sol' | 'tinta' | 'nevoa' | 'noite' | 'ceu';
  name: string;
  hex: string;
  hsl: string;
  use: string;
}

export const BRAND_COLORS: BrandColor[] = [
  { key: 'jade', name: 'Jade', hex: '#00875A', hsl: '160 100% 26%', use: 'Ação no tema claro: botões com texto branco. Arcos do símbolo em fundo claro.' },
  { key: 'jade-escuro', name: 'Jade escuro', hex: '#00704B', hsl: '160 100% 22%', use: 'Texto e links na cor da marca no tema claro.' },
  { key: 'jade-vivo', name: 'Jade vivo', hex: '#00C27C', hsl: '158 100% 38%', use: 'Ação, texto e links no tema escuro, com texto Tinta. Nunca com texto branco.' },
  { key: 'sol', name: 'Sol', hex: '#FFB800', hsl: '43 100% 50%', use: 'O ponto do símbolo, selos e realces. Nunca é texto no tema claro.' },
  { key: 'tinta', name: 'Tinta', hex: '#0E1A2B', hsl: '215 51% 11%', use: 'Texto no tema claro; texto sobre Jade vivo e sobre Sol.' },
  { key: 'nevoa', name: 'Névoa', hex: '#EEF6F2', hsl: '150 31% 95%', use: 'Superfície suave no tema claro.' },
  { key: 'noite', name: 'Noite', hex: '#0B1220', hsl: '220 49% 8%', use: 'Fundo do tema escuro.' },
  { key: 'ceu', name: 'Céu', hex: '#5AB4E8', hsl: '202 75% 63%', use: 'Só em gráficos e ilustrações.' },
];

export const TOKEN_NAMES = [
  'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground',
  'primary', 'primary-foreground', 'primary-text',
  'secondary', 'secondary-foreground', 'muted', 'muted-foreground', 'accent', 'accent-foreground',
  'highlight', 'highlight-foreground',
  'destructive', 'destructive-foreground', 'border', 'input', 'ring',
  'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5',
  'sidebar-background', 'sidebar-foreground', 'sidebar-primary', 'sidebar-primary-foreground',
  'sidebar-accent', 'sidebar-accent-foreground', 'sidebar-border', 'sidebar-ring',
] as const;
export type TokenName = (typeof TOKEN_NAMES)[number];
export type ThemeTokens = Record<TokenName, string>;

const TINTA = '215 51% 11%';
const WHITE = '0 0% 100%';
const JADE = '160 100% 26%';
const JADE_VIVO = '158 100% 38%';
const SOL = '43 100% 50%';
const NEVOA = '150 31% 95%';
const FG_DARK = '213 35% 95%';
const SURFACE_DARK = '214 45% 15%';

export const THEME_TOKENS: Record<ThemeName, ThemeTokens> = {
  light: {
    background: WHITE, foreground: TINTA,
    card: WHITE, 'card-foreground': TINTA, popover: WHITE, 'popover-foreground': TINTA,
    primary: JADE, 'primary-foreground': WHITE, 'primary-text': '160 100% 22%',
    secondary: NEVOA, 'secondary-foreground': TINTA,
    muted: NEVOA, 'muted-foreground': '212 15% 38%',
    accent: NEVOA, 'accent-foreground': TINTA,
    highlight: SOL, 'highlight-foreground': TINTA,
    // shadcn padrão (0 84.2% 60.2%) dá 3,8:1 com o texto claro e reprova no AA: escurecido.
    destructive: '0 72% 45%', 'destructive-foreground': '210 40% 98%',
    border: '212 24% 91%', input: '212 24% 91%', ring: JADE,
    'chart-1': JADE, 'chart-2': SOL, 'chart-3': '202 75% 63%', 'chart-4': JADE_VIVO, 'chart-5': TINTA,
    'sidebar-background': '150 20% 97%', 'sidebar-foreground': TINTA,
    'sidebar-primary': JADE, 'sidebar-primary-foreground': WHITE,
    'sidebar-accent': NEVOA, 'sidebar-accent-foreground': TINTA,
    'sidebar-border': '212 24% 91%', 'sidebar-ring': JADE,
  },
  dark: {
    background: '220 49% 8%', foreground: FG_DARK,
    card: '219 42% 12%', 'card-foreground': FG_DARK, popover: '219 42% 12%', 'popover-foreground': FG_DARK,
    primary: JADE_VIVO, 'primary-foreground': TINTA, 'primary-text': JADE_VIVO,
    secondary: SURFACE_DARK, 'secondary-foreground': FG_DARK,
    muted: SURFACE_DARK, 'muted-foreground': '214 19% 67%',
    accent: SURFACE_DARK, 'accent-foreground': FG_DARK,
    highlight: SOL, 'highlight-foreground': TINTA,
    destructive: '0 62.8% 30.6%', 'destructive-foreground': '210 40% 98%',
    border: '218 33% 18%', input: '218 33% 18%', ring: JADE_VIVO,
    'chart-1': JADE_VIVO, 'chart-2': SOL, 'chart-3': '202 75% 63%', 'chart-4': NEVOA, 'chart-5': JADE,
    'sidebar-background': '220 45% 10%', 'sidebar-foreground': FG_DARK,
    'sidebar-primary': JADE_VIVO, 'sidebar-primary-foreground': TINTA,
    'sidebar-accent': SURFACE_DARK, 'sidebar-accent-foreground': FG_DARK,
    'sidebar-border': '218 33% 18%', 'sidebar-ring': JADE_VIVO,
  },
};

export interface ContrastPair {
  label: string;
  fg: TokenName;
  bg: TokenName;
  /** 4.5 para texto; 3 para anel de foco, ícones e texto grande. */
  min: 4.5 | 3;
}

// Um token novo só entra junto com o seu par aqui (spec §5.2).
export const CONTRAST_PAIRS: ContrastPair[] = [
  { label: 'texto / fundo', fg: 'foreground', bg: 'background', min: 4.5 },
  { label: 'texto / card', fg: 'card-foreground', bg: 'card', min: 4.5 },
  { label: 'texto / popover', fg: 'popover-foreground', bg: 'popover', min: 4.5 },
  { label: 'secundário / fundo', fg: 'muted-foreground', bg: 'background', min: 4.5 },
  { label: 'secundário / card', fg: 'muted-foreground', bg: 'card', min: 4.5 },
  { label: 'secundário / superfície', fg: 'muted-foreground', bg: 'muted', min: 4.5 },
  { label: 'botão primário', fg: 'primary-foreground', bg: 'primary', min: 4.5 },
  { label: 'botão secundário', fg: 'secondary-foreground', bg: 'secondary', min: 4.5 },
  { label: 'marca / fundo', fg: 'primary-text', bg: 'background', min: 4.5 },
  { label: 'marca / card', fg: 'primary-text', bg: 'card', min: 4.5 },
  { label: 'marca / superfície', fg: 'primary-text', bg: 'muted', min: 4.5 },
  { label: 'selo Sol', fg: 'highlight-foreground', bg: 'highlight', min: 4.5 },
  { label: 'erro', fg: 'destructive-foreground', bg: 'destructive', min: 4.5 },
  { label: 'anel de foco / fundo', fg: 'ring', bg: 'background', min: 3 },
  { label: 'admin: texto / barra lateral', fg: 'sidebar-foreground', bg: 'sidebar-background', min: 4.5 },
  { label: 'admin: botão primário', fg: 'sidebar-primary-foreground', bg: 'sidebar-primary', min: 4.5 },
];

export function hslToHex(hsl: string): string {
  const m = hsl.trim().match(/^(-?[\d.]+)\s+([\d.]+)%\s+([\d.]+)%$/);
  if (!m) throw new Error(`HSL inválido: ${hsl}`);
  const h = ((Number(m[1]) % 360) + 360) % 360;
  const s = Number(m[2]) / 100;
  const l = Number(m[3]) / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const to = (x: number) => Math.round(x * 255).toString(16).padStart(2, '0');
  return `#${to(f(0))}${to(f(8))}${to(f(4))}`;
}

export function hexToRgb(hex: string): [number, number, number] {
  const m = hex.trim().match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) throw new Error(`HEX inválido: ${hex}`);
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
}

function toHex(color: string): string {
  return color.startsWith('#') ? color.toLowerCase() : hslToHex(color);
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatio(a: string, b: string): number {
  const la = luminance(toHex(a));
  const lb = luminance(toHex(b));
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export function tokenContrast(theme: ThemeName, fg: TokenName, bg: TokenName): number {
  return contrastRatio(THEME_TOKENS[theme][fg], THEME_TOKENS[theme][bg]);
}

export type AssetVariant = 'claro' | 'escuro' | 'mono-tinta' | 'mono-branco';

export interface BrandAsset {
  /** Nome base em public/brand, sem variante nem extensão. */
  id: 'hub-simbolo' | 'hub-logo-horizontal' | 'hub-logo-vertical' | 'hub-icone-app' | 'hub-og-padrao';
  label: string;
  variant: AssetVariant;
  /** Caminhos públicos. svg é null para o OG, que só existe em PNG. */
  svg: string | null;
  png: string[];
}

const PNG_SIZES: Record<BrandAsset['id'], string[]> = {
  'hub-simbolo': ['512', '1024'],
  'hub-logo-horizontal': ['2000'],
  'hub-logo-vertical': ['1200'],
  'hub-icone-app': ['1024'],
  'hub-og-padrao': ['1200x630'],
};

const VARIANTS: Record<BrandAsset['id'], AssetVariant[]> = {
  'hub-simbolo': ['claro', 'escuro', 'mono-tinta', 'mono-branco'],
  'hub-logo-horizontal': ['claro', 'escuro', 'mono-tinta', 'mono-branco'],
  'hub-logo-vertical': ['claro', 'escuro'],
  'hub-icone-app': ['claro', 'escuro'],
  'hub-og-padrao': ['claro', 'escuro'],
};

const LABELS: Record<BrandAsset['id'], string> = {
  'hub-simbolo': 'Símbolo',
  'hub-logo-horizontal': 'Logo horizontal',
  'hub-logo-vertical': 'Logo vertical',
  'hub-icone-app': 'Ícone do app',
  'hub-og-padrao': 'Imagem de compartilhamento',
};

export const BRAND_ASSETS: BrandAsset[] = (Object.keys(VARIANTS) as BrandAsset['id'][]).flatMap((id) =>
  VARIANTS[id].map((variant) => ({
    id,
    label: LABELS[id],
    variant,
    svg: id === 'hub-og-padrao' ? null : `/brand/${variant.startsWith('mono') ? 'mono' : variant}/${id}-${variant}.svg`,
    png: PNG_SIZES[id].map(
      (size) => `/brand/${variant.startsWith('mono') ? 'mono' : variant}/${id}-${variant}-${size}.png`,
    ),
  })),
);

export const BRAND_KIT_PATH = '/brand/hub-community-marca.zip';
