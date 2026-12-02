# REA-101 Rebranding do Hub Community — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aplicar a identidade "Ponto de encontro" (opção B) nos temas claro e escuro, publicar a página
`/marca` com os assets e o guia, e redesenhar as navegações principais, em 6 etapas.

**Architecture:**
- A fonte de verdade é um módulo puro, `src/lib/brand.ts`, com a paleta, os tokens dos dois temas, os pares de
  contraste e a lista de assets. Ele alimenta os testes, a `/marca` e o script de exportação.
- O tema continua no padrão do shadcn: variáveis HSL em `globals.css` (`:root`/`.light` para o claro e `.dark`
  para o escuro), trocadas pelo `next-themes`.
- Os assets são gerados por `scripts/brand/export.mjs` a partir da geometria em código e commitados em
  `public/brand/`.
- Cada etapa é um PR separado.

**Tech Stack:** Next 16 (App Router) · React 19 · Tailwind 3 + shadcn/ui · next-themes · Vitest + RTL (pnpm) ·
script Node: `opentype.js`, `@resvg/resvg-js`, `@fontsource/sora` e `jszip`.

**Spec:** `docs/superpowers/specs/2026-12-01-rebranding-hub-community-design.md`. Leia a spec antes de cada
etapa: as tabelas das §4.4, §5.1 e §5.2 são citadas aqui pelos valores.

## Global Constraints

- **Branches:** cada etapa sai da `main` atualizada, numa branch `REA-101-etapa-N-<slug>`, e vira um PR.
  **Nenhum merge e nenhum deploy sem autorização do Pedro** (vale a mensagem dele no chat do termhub).
- **Dois temas, sempre:** todo token tem valor no claro e no escuro; todo par de texto e fundo passa no
  WCAG 2.1 AA (4,5:1 para texto, 3:1 para ícones, texto grande e anel de foco) nos dois.
- **Capturas em todo PR:** a etapa só está pronta com as capturas em `docs/screenshots/REA-101/etapa-N/`, nas
  combinações `celular-claro`, `celular-escuro`, `desktop-claro` e `desktop-escuro` (390 px e 1280 px).
- **Cores da marca** (HEX exatos):
  - Jade `#00875A`, Jade escuro `#00704B`, Jade vivo `#00C27C`;
  - Sol `#FFB800`, Tinta `#0E1A2B`, Névoa `#EEF6F2`, Noite `#0B1220`;
  - Céu `#5AB4E8`, só em gráficos.
- **Regras de cor:**
  - Sol nunca é cor de texto no tema claro;
  - Jade vivo nunca leva texto branco;
  - texto na cor da marca usa sempre `text-primary-text`, e nunca `text-primary`;
  - `emerald-*`, `violet-*` e `purple-*` são proibidos em `src/`.
- **Fontes:** Sora (600 e 700) nos títulos e no logotipo; Inter (400, 500 e 600) no texto; nada abaixo de 13 px.
- **Logotipo:** "hub community", tudo em minúsculas, Sora SemiBold, espaçamento −0,03em. No texto corrido o nome
  segue "Hub Community".
- **Slogan:** "A casa open source da sua comunidade".
- **Título da home:** "Encontre sua comunidade. Apareça no próximo encontro."
- **Tom de voz:** fatos primeiro, convite no fim, tratamento por "você". Nenhuma mensagem técnica
  (GraphQL, stack) aparece para quem participa.
- **Animações:** Framer Motion (`motion/react`) com `prefers-reduced-motion` respeitado; seguir a regra do
  CLAUDE.md "onde não animar".
- **Testes:** Vitest em `__tests__/` ao lado do código. Em cada PR, `pnpm test` e `pnpm build` passam.
- **Lições:** antes de depurar, procure em `docs/lessons/`. Ao resolver um erro que não era óbvio, escreva uma
  lição no mesmo PR (formato em `docs/lessons/README.md`).

## Review Focus

- **Contraste calculado a partir do HSL arredondado dos tokens, não do HEX "ideal":** o teste da Task 1.1 usa o
  HSL que vai para o CSS. Um arredondamento que derrube um par abaixo de 4,5 tem de falhar.
- **`globals.css` e `brand.ts` sem divergir:** o teste da Task 1.2 lê o CSS de verdade.
- **Bloco `.light` dentro de página `.dark`** (a `/marca`): as variáveis precisam ser redefinidas no bloco. Isso é
  conferido na Task 2.2 com um teste que renderiza o bloco.
- **Barra fixa de inscrição e barra de navegação no celular:** as duas ficam no mesmo contêiner, com a área segura
  e `pwa-bottom-offset`. Conferir na Task 3.4, no iPhone e no PWA instalado.
- **Arquivo de inscrição de cerca de 1450 linhas:** a Etapa 3 só extrai componentes visuais. Nenhuma mudança na
  máquina de estados nem no pagamento.
- **Assets antigos:** só apagar depois do `grep` no front e no BFF (Task 1.6).

## Mapa de arquivos

| Arquivo | Responsabilidade | Etapa |
|---|---|---|
| `src/lib/brand.ts` | Paleta, tokens dos dois temas, pares de contraste, `contrastRatio`, lista de assets | 1 |
| `src/lib/__tests__/brand.test.ts` | Contraste AA nos dois temas e assets existentes | 1 |
| `src/lib/__tests__/theme-tokens.test.ts` | `globals.css` igual a `brand.ts` | 1 |
| `src/lib/__tests__/color-guard.test.ts` | Proíbe `emerald-`, `violet-`, `purple-` e `text-primary` sem sufixo | 1 |
| `src/app/globals.css` | Tokens em `:root`, `.light` e `.dark` | 1 |
| `tailwind.config.ts` | `primary.text`, `highlight`, `brand.*`, `fontFamily` | 1 |
| `src/app/layout.tsx` | Fontes, `metadata.icons`, `theme-color` dos dois temas | 1 |
| `scripts/brand/geometry.mjs` | Geometria do símbolo (paths preenchidos) | 1 |
| `scripts/brand/export.mjs` | Gera SVG, PNG, ícones, OG e zip | 1 |
| `public/brand/**` | Assets gerados (commitados) | 1 |
| `src/app/icon.svg`, `src/app/apple-icon.png`, `public/icons/*` | Favicon adaptável e ícones do PWA | 1 |
| `src/components/brand/hub-logo.tsx` | Logo em React (`variant` e `tone`) | 1 |
| `src/app/marca/page.tsx` e `src/components/brand/marca/*` | Página `/marca` | 2 |
| `src/lib/event-price.ts` | Resumo de preço e lote do evento | 3 |
| `src/lib/share.ts` | Alvos de compartilhamento com alternativa no desktop | 3 |
| `src/components/event/*` | Topo, resumo, barra fixa, card lateral, compartilhar, mapa | 3 |
| `src/components/signup/step-indicator.tsx` | Indicador "Etapa X de Y" | 3 |
| `src/lib/event-filters.ts` | Filtros de descoberta, de e para a URL | 4 |
| `src/lib/community-filters.ts` | Busca e tags de comunidades | 4 |
| `src/components/site-header.tsx`, `src/components/navigation.tsx` | Navegação global | 4 |
| `src/components/event-card.tsx` | Card de evento novo, compartilhado | 4 |
| `src/lib/community-link.ts` | Rótulo do botão de participar conforme o destino | 5 |
| `src/lib/my-signups.ts` | Agrupa as inscrições do usuário | 6 |
| `src/app/minhas-inscricoes/page.tsx` | Minhas inscrições | 6 |

---

# Etapa 1 — Identidade e tokens

Branch `REA-101-etapa-1-identidade`. Só front.

### Task 1.1: `brand.ts` com paleta, tokens dos dois temas e contraste

**Files:**
- Create: `src/lib/brand.ts`
- Test: `src/lib/__tests__/brand.test.ts`

**Interfaces:**
- Produces:
  - `BRAND_COLORS: BrandColor[]`;
  - `THEME_TOKENS: Record<ThemeName, ThemeTokens>`;
  - `CONTRAST_PAIRS: ContrastPair[]`;
  - `hslToHex(hsl: string): string`;
  - `contrastRatio(a: string, b: string): number`, que aceita HEX (`#rrggbb`) ou HSL do token (`"160 100% 26%"`);
  - `tokenContrast(theme: ThemeName, fg: TokenName, bg: TokenName): number`;
  - `BRAND_ASSETS: BrandAsset[]` e `BRAND_KIT_PATH`.

- [ ] **Step 1: Escrever o teste que falha**

```ts
// src/lib/__tests__/brand.test.ts
import { describe, expect, it } from 'vitest';

import {
  BRAND_COLORS,
  CONTRAST_PAIRS,
  THEME_TOKENS,
  contrastRatio,
  hslToHex,
  tokenContrast,
} from '@/lib/brand';

describe('contrastRatio', () => {
  it('preto no branco é 21', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
  });
  it('é simétrico', () => {
    expect(contrastRatio('#00875A', '#ffffff')).toBeCloseTo(contrastRatio('#ffffff', '#00875A'), 5);
  });
  it('o verde atual #10B981 com branco reprova no AA', () => {
    expect(contrastRatio('#10B981', '#ffffff')).toBeLessThan(4.5);
  });
  it('aceita HSL de token', () => {
    expect(contrastRatio('0 0% 0%', '0 0% 100%')).toBeCloseTo(21, 1);
  });
});

describe('hslToHex', () => {
  it('converte cinza, branco e uma cor', () => {
    expect(hslToHex('0 0% 100%')).toBe('#ffffff');
    expect(hslToHex('0 0% 0%')).toBe('#000000');
    expect(hslToHex('43 100% 50%')).toBe('#ffb700'); // Sol arredondado pelo HSL
  });
});

describe('tokens dos dois temas', () => {
  it('claro e escuro têm exatamente as mesmas chaves', () => {
    expect(Object.keys(THEME_TOKENS.dark).sort()).toEqual(Object.keys(THEME_TOKENS.light).sort());
  });

  for (const theme of ['light', 'dark'] as const) {
    for (const pair of CONTRAST_PAIRS) {
      it(`${theme}: ${pair.label} >= ${pair.min}`, () => {
        expect(tokenContrast(theme, pair.fg, pair.bg)).toBeGreaterThanOrEqual(pair.min);
      });
    }
  }
});

describe('regras de cor', () => {
  it('Sol como texto no branco reprova (regra "Sol nunca é texto no claro")', () => {
    expect(contrastRatio('#FFB800', '#ffffff')).toBeLessThan(4.5);
  });
  it('Jade vivo com texto branco reprova (regra "Jade vivo nunca com branco")', () => {
    expect(contrastRatio('#00C27C', '#ffffff')).toBeLessThan(4.5);
  });
  it('Jade como texto na Névoa reprova, por isso existe o Jade escuro', () => {
    expect(contrastRatio('#00875A', '#EEF6F2')).toBeLessThan(4.5);
    expect(contrastRatio('#00704B', '#EEF6F2')).toBeGreaterThanOrEqual(4.5);
  });
  it('lista as 8 cores da marca com HEX válido', () => {
    expect(BRAND_COLORS).toHaveLength(8);
    for (const c of BRAND_COLORS) expect(c.hex).toMatch(/^#[0-9A-F]{6}$/);
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/lib/__tests__/brand.test.ts`
Expected: FAIL com `Failed to resolve import "@/lib/brand"`.

- [ ] **Step 3: Implementar**

```ts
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
```

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run src/lib/__tests__/brand.test.ts`
Expected: PASS.
- Se algum par reprovar, **mude o token** (escureça ou clareie o L do HSL) e atualize a tabela §5.1 da spec. Não
  baixe o `min`.
- O `hslToHex('43 100% 50%')` esperado (`#ffb700`) é o valor que o arredondamento do HSL produz. Se der outro,
  confira a fórmula, não o teste.

- [ ] **Step 5: Commit**

```bash
git add src/lib/brand.ts src/lib/__tests__/brand.test.ts
git commit -m "feat(marca): paleta, tokens claro/escuro e contraste AA em brand.ts (REA-101)"
```

### Task 1.2: Tokens em `globals.css` e no Tailwind

**Files:**
- Modify: `src/app/globals.css` (blocos `:root` e `.dark` das linhas 5–93; acrescentar `.light`)
- Modify: `tailwind.config.ts` (`theme.extend.colors`, `fontFamily`, `borderRadius`)
- Test: `src/lib/__tests__/theme-tokens.test.ts`

**Interfaces:**
- Consumes: `THEME_TOKENS` e `TOKEN_NAMES` (Task 1.1).
- Produces: as classes `bg-highlight`, `text-highlight-foreground`, `text-primary-text`, `bg-brand-jade` etc., e o
  bloco `.light`, que a Task 2.2 usa.

- [ ] **Step 1: Escrever o teste que falha**

```ts
// src/lib/__tests__/theme-tokens.test.ts
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { THEME_TOKENS, TOKEN_NAMES } from '@/lib/brand';

const css = readFileSync(path.resolve(__dirname, '../../app/globals.css'), 'utf8');

function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`bloco ${selector} não encontrado`);
  const body = css.slice(start, css.indexOf('}', start));
  const vars: Record<string, string> = {};
  for (const m of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) vars[m[1]] = m[2].replace(/\/\*.*?\*\//g, '').trim();
  return vars;
}

describe('globals.css bate com brand.ts', () => {
  const cases = [
    [':root', 'light'],
    ['.light', 'light'],
    ['.dark', 'dark'],
  ] as const;
  for (const [selector, theme] of cases) {
    it(`${selector} tem todos os tokens de ${theme} com o mesmo valor`, () => {
      const vars = block(selector);
      for (const name of TOKEN_NAMES) expect(vars[name], `--${name}`).toBe(THEME_TOKENS[theme][name]);
    });
  }
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/lib/__tests__/theme-tokens.test.ts`
Expected: FAIL. `--primary` é `158 83% 39%`, diferente de `160 100% 26%`, e o bloco `.light` não existe.

- [ ] **Step 3: Implementar**

Em `globals.css`, reescrever o primeiro `@layer base`:
- os valores de cada token vêm, um a um, de `THEME_TOKENS.light` em `:root` e de `THEME_TOKENS.dark` em `.dark`;
- `--radius: 0.75rem;` e `--admin-header-height` continuam em `:root`;
- o novo bloco `.light` recebe uma cópia exata das variáveis do `:root`, menos `--radius` e
  `--admin-header-height`.

Formato, uma linha por token e um comentário com o nome:

```css
@layer base {
  :root {
    --background: 0 0% 100%; /* branco */
    --foreground: 215 51% 11%; /* Tinta #0E1A2B */
    --primary: 160 100% 26%; /* Jade #00875A — fundo de botão */
    --primary-foreground: 0 0% 100%;
    --primary-text: 160 100% 22%; /* Jade escuro #00704B — texto/link da marca */
    --highlight: 43 100% 50%; /* Sol #FFB800 — nunca texto no claro */
    --highlight-foreground: 215 51% 11%;
    /* …demais tokens de THEME_TOKENS.light, na ordem de TOKEN_NAMES… */
    --radius: 0.75rem;
    --admin-header-height: 3.5rem;
  }
  /* REA-101: bloco claro dentro de página escura (a /marca mostra os dois temas lado a lado). */
  .light {
    /* cópia exata das variáveis de cor do :root */
  }
  .dark {
    --background: 220 49% 8%; /* Noite #0B1220 */
    --foreground: 213 35% 95%;
    --primary: 158 100% 38%; /* Jade vivo #00C27C — com texto Tinta */
    --primary-foreground: 215 51% 11%;
    --primary-text: 158 100% 38%;
    /* …demais tokens de THEME_TOKENS.dark… */
  }
}
```

(Os comentários "…demais tokens…" acima mostram só o formato. No arquivo, escreva **todos** os 35 tokens de
`TOKEN_NAMES`. O teste falha se faltar algum.)

Em `tailwind.config.ts`, dentro de `theme.extend`:

```ts
colors: {
  // …existentes…
  primary: {
    DEFAULT: 'hsl(var(--primary))',
    foreground: 'hsl(var(--primary-foreground))',
    text: 'hsl(var(--primary-text))',
  },
  highlight: {
    DEFAULT: 'hsl(var(--highlight))',
    foreground: 'hsl(var(--highlight-foreground))',
  },
  // Só para ilustração/arte, onde a cor não é papel de tema (spec §5.3).
  brand: {
    jade: '#00875A',
    'jade-escuro': '#00704B',
    'jade-vivo': '#00C27C',
    sol: '#FFB800',
    tinta: '#0E1A2B',
    nevoa: '#EEF6F2',
    noite: '#0B1220',
    ceu: '#5AB4E8',
  },
},
fontFamily: {
  sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
  display: ['var(--font-display)', 'var(--font-sans)', 'system-ui', 'sans-serif'],
},
```

Os `borderRadius` continuam derivados de `--radius`.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run src/lib/__tests__/theme-tokens.test.ts src/lib/__tests__/brand.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/globals.css tailwind.config.ts src/lib/__tests__/theme-tokens.test.ts
git commit -m "feat(marca): tokens claro/escuro, bloco .light e cores da marca no Tailwind (REA-101)"
```

### Task 1.3: Fontes Sora e Inter, `theme-color` e metadados

**Files:**
- Create: `src/app/site-metadata.ts` (exporta `metadata` e `viewport`; o `layout.tsx` reexporta os dois, para
  testar sem carregar Firebase e os providers)
- Modify: `src/app/layout.tsx:2,24-50`
- Test: `src/app/__tests__/site-metadata.test.ts`

**Interfaces:**
- Produces: as variáveis CSS `--font-sans` e `--font-display` no `<html>`; `export const viewport` com
  `themeColor` para os dois temas.

- [ ] **Step 1: Escrever o teste que falha**

```ts
// src/app/__tests__/site-metadata.test.ts
import { describe, expect, it } from 'vitest';

import * as mod from '@/app/site-metadata';

describe('metadados do site', () => {

  it('theme-color nos dois temas', () => {
    expect(mod.viewport.themeColor).toEqual([
      { media: '(prefers-color-scheme: light)', color: '#ffffff' },
      { media: '(prefers-color-scheme: dark)', color: '#0B1220' },
    ]);
  });

  it('não aponta mais para o logo antigo', () => {
    expect(JSON.stringify(mod.metadata.icons ?? {})).not.toContain('logo-square');
    expect(mod.metadata.description).toBe('A casa open source da sua comunidade');
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/app/__tests__/site-metadata.test.ts`
Expected: FAIL com `Failed to resolve import "@/app/site-metadata"`.

- [ ] **Step 3: Implementar**

```tsx
// src/app/site-metadata.ts
import type { Metadata, Viewport } from 'next';
 = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0B1220' },
  ],
};

export const metadata: Metadata = {
  title: 'Hub Community',
  description: 'A casa open source da sua comunidade',
  keywords: 'tecnologia, comunidades, eventos, programação, desenvolvimento',
  manifest: '/manifest.json',
  // icon.svg e apple-icon.png em src/app/ são achados pelo Next (Task 1.4); nada de icons aqui.
  openGraph: { images: ['/brand/escuro/hub-og-padrao-escuro-1200x630.png'] },
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'Hub Community' },
  other: { 'mobile-web-app-capable': 'yes' },
};

// src/app/layout.tsx (trechos)
import { Inter, Sora } from 'next/font/google';
export { metadata, viewport } from '@/app/site-metadata';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const sora = Sora({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-display', display: 'swap' });

// No JSX: tirar o <meta name="theme-color" content="#7c3aed" /> do <head>, e no <html>:
// <html lang="pt-BR" suppressHydrationWarning className={`${inter.variable} ${sora.variable}`}>
// <body className="font-sans">
```

`ThemeProvider` continua com `defaultTheme="dark"` e `enableSystem`.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run src/app/__tests__/site-metadata.test.ts && pnpm build`
Expected: PASS. O build confirma que o Next aceita o `metadata` e o `viewport` reexportados pelo layout.

- [ ] **Step 5: Commit**

```bash
git add src/app/layout.tsx src/app/site-metadata.ts src/app/__tests__/site-metadata.test.ts
git commit -m "feat(marca): Sora + Inter e theme-color nos dois temas (REA-101)"
```

### Task 1.4: Geometria do símbolo e script de exportação dos assets

**Files:**
- Create: `scripts/brand/geometry.mjs`, `scripts/brand/export.mjs`
- Create (gerados): `public/brand/{claro,escuro,mono}/*`, `public/brand/hub-community-marca.zip`,
  `public/icons/icon-{192,512}.png`, `public/icons/icon-maskable-{192,512}.png`, `src/app/apple-icon.png`
- Create: `src/app/icon.svg` (gerado)
- Modify: `package.json`: script `"brand:export": "node scripts/brand/export.mjs"` e as devDependencies
  `opentype.js@1.3.4`, `@resvg/resvg-js@2.6.2` e `@fontsource/sora@5.1.0`
- Test: `src/lib/__tests__/brand-assets.test.ts`

**Interfaces:**
- Consumes: `BRAND_ASSETS` e `BRAND_COLORS` de `src/lib/brand.ts`. O script importa o `.ts` por um espelho: ele
  lê as cores de `scripts/brand/colors.json`, que o próprio script valida contra `brand.ts` pelo teste abaixo.
  Assim o Node não precisa de transpilação.
- Produces: os arquivos listados em `BRAND_ASSETS`; `SYMBOL_PATHS` (em `geometry.mjs`), que a Task 1.5 copia para
  o componente.

- [ ] **Step 1: Escrever o teste que falha**

```ts
// src/lib/__tests__/brand-assets.test.ts
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { BRAND_ASSETS, BRAND_COLORS, BRAND_KIT_PATH } from '@/lib/brand';

const pub = (p: string) => path.resolve(__dirname, '../../../public', p.replace(/^\//, ''));

describe('assets da marca', () => {
  it('todo arquivo listado existe', () => {
    for (const a of BRAND_ASSETS) {
      if (a.svg) expect(existsSync(pub(a.svg)), a.svg).toBe(true);
      for (const png of a.png) expect(existsSync(pub(png)), png).toBe(true);
    }
    expect(existsSync(pub(BRAND_KIT_PATH))).toBe(true);
  });

  it('existem versões claro e escuro de toda peça colorida', () => {
    const ids = new Set(BRAND_ASSETS.map((a) => a.id));
    for (const id of ids) {
      const variants = BRAND_ASSETS.filter((a) => a.id === id).map((a) => a.variant);
      expect(variants).toContain('claro');
      expect(variants).toContain('escuro');
    }
  });

  it('SVGs só têm paths preenchidos (sem stroke nem <text>)', () => {
    for (const a of BRAND_ASSETS) {
      if (!a.svg) continue;
      const svg = readFileSync(pub(a.svg), 'utf8');
      expect(svg, a.svg).not.toMatch(/stroke=|<text/);
    }
  });

  it('colors.json do script é igual ao brand.ts', () => {
    const json = JSON.parse(readFileSync(path.resolve(__dirname, '../../../scripts/brand/colors.json'), 'utf8'));
    expect(json).toEqual(Object.fromEntries(BRAND_COLORS.map((c) => [c.key, c.hex])));
  });

  it('manifest aponta para PNGs reais', () => {
    const manifest = JSON.parse(readFileSync(pub('/manifest.json'), 'utf8'));
    for (const icon of manifest.icons) {
      const buf = readFileSync(pub(icon.src));
      expect(buf.subarray(1, 4).toString(), icon.src).toBe('PNG');
    }
    expect(manifest.theme_color).toBe('#0B1220');
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/lib/__tests__/brand-assets.test.ts`
Expected: FAIL. `public/brand/...` não existe.

- [ ] **Step 3: Escrever a geometria**

```js
// scripts/brand/geometry.mjs
// REA-101: símbolo "Ponto de encontro" (spec §4.2) como paths PREENCHIDOS, sem stroke.
// viewBox 0 0 84 84, centro (42,42), raio 28, espessura 11, ponto r 9.
// Ajuste óptico permitido só nestes números, conferindo lado a lado com o conceito aprovado
// (https://claude.ai/artifact/Ds9EyCf2km2FV8AC2C4kme).
export const SYMBOL_GEOMETRY = {
  cx: 42, cy: 42, r: 28, w: 11, dot: 9,
  // ângulos em graus no sistema do SVG (0° = direita, 90° = baixo)
  left: { from: 250, to: 125 }, // arco esquerdo, de cima para baixo, passando por 180°
  tail: { dx: -9, dy: 12, base: 9 }, // cauda do balão no fim do arco esquerdo
};

const rad = (d) => (d * Math.PI) / 180;
const pt = (cx, cy, r, d) => [cx + r * Math.cos(rad(d)), cy + r * Math.sin(rad(d))];
const f = (n) => Number(n.toFixed(2));

/** Faixa de arco com pontas arredondadas, desenhada no sentido anti-horário de `from` até `to`. */
export function arcBand({ cx, cy, r, w }, from, to) {
  const ro = r + w / 2;
  const ri = r - w / 2;
  const sweep = (from - to + 360) % 360;
  const large = sweep > 180 ? 1 : 0;
  const [ox1, oy1] = pt(cx, cy, ro, from);
  const [ox2, oy2] = pt(cx, cy, ro, to);
  const [ix2, iy2] = pt(cx, cy, ri, to);
  const [ix1, iy1] = pt(cx, cy, ri, from);
  const cap = w / 2;
  return [
    `M${f(ox1)} ${f(oy1)}`,
    `A${f(ro)} ${f(ro)} 0 ${large} 0 ${f(ox2)} ${f(oy2)}`,
    `A${f(cap)} ${f(cap)} 0 0 0 ${f(ix2)} ${f(iy2)}`,
    `A${f(ri)} ${f(ri)} 0 ${large} 1 ${f(ix1)} ${f(iy1)}`,
    `A${f(cap)} ${f(cap)} 0 0 0 ${f(ox1)} ${f(oy1)}`,
    'Z',
  ].join(' ');
}

/** Cauda: triângulo com o lado de base sobre o fim do arco, ponta para fora e para baixo. */
export function tail({ cx, cy, r, w }, at, { dx, dy, base }) {
  const [px, py] = pt(cx, cy, r, at);
  const [ax, ay] = pt(cx, cy, r + w / 2, at - base);
  const [bx, by] = pt(cx, cy, r - w / 2, at - base);
  return `M${f(ax)} ${f(ay)} L${f(px + dx)} ${f(py + dy)} L${f(bx)} ${f(by)} Z`;
}

export function symbolPaths(g = SYMBOL_GEOMETRY) {
  // Arco direito = arco esquerdo girado 180° em torno do centro: ângulos + 180 e cauda espelhada.
  const left = arcBand(g, g.left.from, g.left.to) + ' ' + tail(g, g.left.to, g.tail);
  const right =
    arcBand(g, g.left.from + 180, g.left.to + 180) +
    ' ' +
    tail(g, g.left.to + 180, { ...g.tail, dx: -g.tail.dx, dy: -g.tail.dy });
  return { arcs: [left, right], dot: { cx: g.cx, cy: g.cy, r: g.dot } };
}
```

- [ ] **Step 4: Escrever o exportador**

```js
// scripts/brand/export.mjs
// Uso: pnpm brand:export — regrava public/brand, ícones do app e o kit .zip (REA-101, spec §6).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { Resvg } from '@resvg/resvg-js';
import JSZip from 'jszip';
import opentype from 'opentype.js';

import { symbolPaths } from './geometry.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const C = JSON.parse(readFileSync(path.join(root, 'scripts/brand/colors.json'), 'utf8'));
const soraBuf = readFileSync(require.resolve('@fontsource/sora/files/sora-latin-600-normal.woff'));
// Buffer do Node pode ser uma fatia de um ArrayBuffer maior: recorte antes de passar ao opentype.
const sora = opentype.parse(soraBuf.buffer.slice(soraBuf.byteOffset, soraBuf.byteOffset + soraBuf.byteLength));

const TONES = {
  claro: { arcs: C['jade'], dot: C['sol'], text: C['tinta'] },
  escuro: { arcs: C['jade-vivo'], dot: C['sol'], text: '#FFFFFF' },
  'mono-tinta': { arcs: C['tinta'], dot: C['tinta'], text: C['tinta'] },
  'mono-branco': { arcs: '#FFFFFF', dot: '#FFFFFF', text: '#FFFFFF' },
};

const sym = symbolPaths();
const symbolG = (t) =>
  sym.arcs.map((d) => `<path fill="${t.arcs}" d="${d}"/>`).join('') +
  `<circle fill="${t.dot}" cx="${sym.dot.cx}" cy="${sym.dot.cy}" r="${sym.dot.r}"/>`;

function wordmark(fill, size = 36) {
  const p = sora.getPath('hub community', 0, 0, size, { letterSpacing: -0.03 });
  const bb = p.getBoundingBox();
  return { d: p.toPathData(2), width: bb.x2 - bb.x1, x1: bb.x1, y1: bb.y1, height: bb.y2 - bb.y1, fill };
}

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;

function horizontal(t) {
  const wm = wordmark(t.text);
  const gap = 84 / 4; // ¼ da altura do símbolo (spec §4.3)
  const w = 84 + gap + wm.width;
  const y = 42 - wm.height / 2 - wm.y1;
  return svg(f2(w), 84, `${symbolG(t)}<path fill="${t.text}" transform="translate(${f2(84 + gap - wm.x1)} ${f2(y)})" d="${wm.d}"/>`);
}

function vertical(t) {
  const wm = wordmark(t.text);
  const w = Math.max(84, wm.width);
  const sx = (w - 84) / 2;
  return svg(f2(w), f2(84 + 21 + wm.height), `<g transform="translate(${f2(sx)} 0)">${symbolG(t)}</g><path fill="${t.text}" transform="translate(${f2((w - wm.width) / 2 - wm.x1)} ${f2(84 + 21 - wm.y1)})" d="${wm.d}"/>`);
}

function appIcon(variant, { maskable = false } = {}) {
  const bg = variant === 'escuro' ? C['noite'] : C['jade'];
  const t = variant === 'escuro' ? TONES.escuro : { arcs: '#FFFFFF', dot: C['sol'] };
  const scale = maskable ? 0.6 : 0.72; // maskable: símbolo ≤ 60% do lado (zona segura)
  const off = (84 - 84 * scale) / 2;
  const radius = maskable ? 0 : 84 * 0.225;
  return svg(84, 84, `<rect width="84" height="84" rx="${f2(radius)}" fill="${bg}"/><g transform="translate(${f2(off)} ${f2(off)}) scale(${scale})">${symbolG(t)}</g>`);
}

function og(variant) {
  const bg = variant === 'escuro' ? C['noite'] : '#FFFFFF';
  const t = variant === 'escuro' ? TONES.escuro : TONES.claro;
  const logo = horizontal(t).replace(/^<svg[^>]*>|<\/svg>$/g, '');
  return svg(1200, 630, `<rect width="1200" height="630" fill="${bg}"/><g transform="translate(180 255) scale(2.4)">${logo}</g>`);
}

// favicon adaptável: arcos trocam com o tema do sistema; o Sol não muda (spec §6).
const favicon = svg(84, 84, `<style>.a{fill:${C['jade']}}@media (prefers-color-scheme: dark){.a{fill:${C['jade-vivo']}}}</style>${sym.arcs.map((d) => `<path class="a" d="${d}"/>`).join('')}<circle fill="${C['sol']}" cx="42" cy="42" r="9"/>`);

const f2 = (n) => Number(Number(n).toFixed(2));
const png = (svgText, width) => new Resvg(svgText, { fitTo: { mode: 'width', value: width } }).render().asPng();
const out = (rel, data) => {
  const file = path.join(root, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, data);
  return rel;
};

const zip = new JSZip();
const put = (rel, data) => {
  out(rel, data);
  if (rel.startsWith('public/brand/')) zip.file(rel.replace('public/brand/', ''), data);
};
const dir = (v) => (v.startsWith('mono') ? 'mono' : v);

for (const v of ['claro', 'escuro', 'mono-tinta', 'mono-branco']) {
  const s = svg(84, 84, symbolG(TONES[v]));
  put(`public/brand/${dir(v)}/hub-simbolo-${v}.svg`, s);
  for (const w of [512, 1024]) put(`public/brand/${dir(v)}/hub-simbolo-${v}-${w}.png`, png(s, w));
  const h = horizontal(TONES[v]);
  put(`public/brand/${dir(v)}/hub-logo-horizontal-${v}.svg`, h);
  put(`public/brand/${dir(v)}/hub-logo-horizontal-${v}-2000.png`, png(h, 2000));
}
for (const v of ['claro', 'escuro']) {
  const vt = vertical(TONES[v]);
  put(`public/brand/${v}/hub-logo-vertical-${v}.svg`, vt);
  put(`public/brand/${v}/hub-logo-vertical-${v}-1200.png`, png(vt, 1200));
  const ic = appIcon(v);
  put(`public/brand/${v}/hub-icone-app-${v}.svg`, ic);
  put(`public/brand/${v}/hub-icone-app-${v}-1024.png`, png(ic, 1024));
  put(`public/brand/${v}/hub-og-padrao-${v}-1200x630.png`, png(og(v), 1200));
}

out('src/app/icon.svg', favicon);
out('src/app/apple-icon.png', png(appIcon('claro'), 180));
for (const w of [192, 512]) {
  out(`public/icons/icon-${w}.png`, png(appIcon('claro'), w));
  out(`public/icons/icon-maskable-${w}.png`, png(appIcon('claro', { maskable: true }), w));
}

zip.file('hub-cores.json', JSON.stringify(C, null, 2));
zip.file('hub-cores.css', readFileSync(path.join(root, 'src/app/globals.css'), 'utf8').match(/:root \{[\s\S]*?\n {2}\}|\.dark \{[\s\S]*?\n {2}\}/g).join('\n\n'));
zip.file('LEIA-ME.txt', readFileSync(path.join(root, 'scripts/brand/LEIA-ME.txt'), 'utf8'));
zip.file('OFL-Sora.txt', readFileSync(require.resolve('@fontsource/sora/LICENSE'), 'utf8'));
out('public/brand/hub-community-marca.zip', await zip.generateAsync({ type: 'nodebuffer' }));
console.log('assets da marca gerados');
```

Junto com o exportador:
- Criar `scripts/brand/colors.json` com as 8 cores de `BRAND_COLORS` (`{"jade":"#00875A", …}`).
- Criar `scripts/brand/LEIA-ME.txt`, com o resumo do guia em texto puro: as regras de uso, a área de proteção,
  o tamanho mínimo, as combinações de cor e o link para `https://hubcommunity.io/marca`.
- Atualizar `public/manifest.json`:
  - `theme_color` e `background_color` passam a ser `"#0B1220"`;
  - `icons` passa a ter quatro entradas: `/icons/icon-192.png` e `/icons/icon-512.png` com `purpose: "any"`, e
    `/icons/icon-maskable-192.png` e `/icons/icon-maskable-512.png` com `purpose: "maskable"`, todas
    `type: "image/png"`.

- [ ] **Step 5: Instalar, gerar e conferir**

Run: `pnpm add -D opentype.js@1.3.4 @resvg/resvg-js@2.6.2 @fontsource/sora@5.1.0 && pnpm brand:export`
Expected: "assets da marca gerados" e os arquivos em `public/brand/{claro,escuro,mono}`.

Depois, abrir cada PNG (com o Read de imagem, ou no navegador) e comparar com o conceito do artifact:
- símbolo, horizontal e vertical: claro sobre branco e escuro sobre Noite;
- ícone: o quadrado Jade e o quadrado Noite.

Se o desenho estiver desequilibrado, ajuste só `SYMBOL_GEOMETRY` e gere de novo.

- [ ] **Step 6: Rodar o teste**

Run: `pnpm vitest run src/lib/__tests__/brand-assets.test.ts`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add scripts/brand package.json pnpm-lock.yaml public/brand public/icons public/manifest.json src/app/icon.svg src/app/apple-icon.png src/lib/__tests__/brand-assets.test.ts
git commit -m "feat(marca): geometria do símbolo, exportador e assets claro/escuro/mono (REA-101)"
```

### Task 1.5: Componente `HubLogo`

**Files:**
- Create: `src/components/brand/hub-logo.tsx`, `src/components/brand/symbol-paths.ts`
- Test: `src/components/brand/__tests__/hub-logo.test.tsx`

**Interfaces:**
- Consumes: os paths de `symbolPaths()`. Copie a saída do exportador para `symbol-paths.ts` como constantes. O
  exportador ganha, no fim, a linha `out('src/components/brand/symbol-paths.ts', …)`, que gera esse arquivo; assim
  as duas cópias nunca divergem.
- Produces:
  `export function HubLogo(props: { variant?: 'horizontal' | 'symbol' | 'vertical'; tone?: 'auto' | 'light' | 'dark' | 'mono'; className?: string; title?: string })`.
  Também gera `WORDMARK_PATH` em `symbol-paths.ts`, com o texto já em contorno.

- [ ] **Step 1: Escrever o teste que falha**

```tsx
// src/components/brand/__tests__/hub-logo.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { HubLogo } from '@/components/brand/hub-logo';

describe('HubLogo', () => {
  it('tem nome acessível', () => {
    render(<HubLogo />);
    expect(screen.getByRole('img', { name: 'Hub Community' })).toBeInTheDocument();
  });

  it('auto segue o tema por classes (arcos fill-primary, ponto Sol, texto currentColor)', () => {
    const { container } = render(<HubLogo variant="horizontal" />);
    expect(container.querySelectorAll('path.fill-primary')).toHaveLength(2);
    expect(container.querySelector('circle')?.getAttribute('fill')).toBe('#FFB800');
    expect(container.querySelector('path[data-wordmark]')?.getAttribute('fill')).toBe('currentColor');
  });

  it.each([
    ['light', '#00875A', '#0E1A2B'],
    ['dark', '#00C27C', '#FFFFFF'],
    ['mono', 'currentColor', 'currentColor'],
  ] as const)('tom %s fixa as cores', (tone, arcs, text) => {
    const { container } = render(<HubLogo variant="horizontal" tone={tone} />);
    container.querySelectorAll('path[data-arc]').forEach((p) => expect(p.getAttribute('fill')).toBe(arcs));
    expect(container.querySelector('path[data-wordmark]')?.getAttribute('fill')).toBe(text);
  });

  it('symbol não desenha o texto', () => {
    const { container } = render(<HubLogo variant="symbol" />);
    expect(container.querySelector('path[data-wordmark]')).toBeNull();
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/components/brand/__tests__/hub-logo.test.tsx`
Expected: FAIL com `Failed to resolve import`.

- [ ] **Step 3: Implementar**

```tsx
// src/components/brand/hub-logo.tsx
import { cn } from '@/lib/utils';

import { SYMBOL_ARCS, SYMBOL_DOT, WORDMARK_PATH, WORDMARK_BOX } from './symbol-paths';

type Variant = 'horizontal' | 'symbol' | 'vertical';
type Tone = 'auto' | 'light' | 'dark' | 'mono';

const FIXED: Record<Exclude<Tone, 'auto'>, { arcs: string; dot: string; text: string }> = {
  light: { arcs: '#00875A', dot: '#FFB800', text: '#0E1A2B' },
  dark: { arcs: '#00C27C', dot: '#FFB800', text: '#FFFFFF' },
  mono: { arcs: 'currentColor', dot: 'currentColor', text: 'currentColor' },
};

export function HubLogo({
  variant = 'horizontal',
  tone = 'auto',
  className,
  title = 'Hub Community',
}: {
  variant?: Variant;
  tone?: Tone;
  className?: string;
  title?: string;
}) {
  const c = tone === 'auto' ? null : FIXED[tone];
  const symbol = (
    <>
      {SYMBOL_ARCS.map((d) => (
        <path key={d} data-arc d={d} fill={c ? c.arcs : undefined} className={c ? undefined : 'fill-primary'} />
      ))}
      <circle cx={SYMBOL_DOT.cx} cy={SYMBOL_DOT.cy} r={SYMBOL_DOT.r} fill={c ? c.dot : '#FFB800'} />
    </>
  );
  const text = c ? c.text : 'currentColor';

  if (variant === 'symbol') {
    return (
      <svg role="img" aria-label={title} viewBox="0 0 84 84" className={cn('h-8 w-auto', className)}>
        {symbol}
      </svg>
    );
  }
  if (variant === 'vertical') {
    const w = Math.max(84, WORDMARK_BOX.width);
    return (
      <svg role="img" aria-label={title} viewBox={`0 0 ${w} ${84 + 21 + WORDMARK_BOX.height}`} className={cn('h-24 w-auto', className)}>
        <g transform={`translate(${(w - 84) / 2} 0)`}>{symbol}</g>
        <path data-wordmark d={WORDMARK_PATH} fill={text} transform={`translate(${(w - WORDMARK_BOX.width) / 2 - WORDMARK_BOX.x1} ${105 - WORDMARK_BOX.y1})`} />
      </svg>
    );
  }
  const w = 84 + 21 + WORDMARK_BOX.width;
  return (
    <svg role="img" aria-label={title} viewBox={`0 0 ${w} 84`} className={cn('h-8 w-auto', className)}>
      {symbol}
      <path data-wordmark d={WORDMARK_PATH} fill={text} transform={`translate(${105 - WORDMARK_BOX.x1} ${42 - WORDMARK_BOX.height / 2 - WORDMARK_BOX.y1})`} />
    </svg>
  );
}
```

No `export.mjs`, depois dos assets, gerar o `symbol-paths.ts`:

```js
const wm = wordmark('currentColor');
out('src/components/brand/symbol-paths.ts', `// Gerado por scripts/brand/export.mjs — não edite à mão (REA-101).
export const SYMBOL_ARCS = ${JSON.stringify(sym.arcs)} as const;
export const SYMBOL_DOT = ${JSON.stringify(sym.dot)} as const;
export const WORDMARK_PATH = ${JSON.stringify(wm.d)};
export const WORDMARK_BOX = ${JSON.stringify({ x1: f2(wm.x1), y1: f2(wm.y1), width: f2(wm.width), height: f2(wm.height) })} as const;
`);
```

A classe `fill-primary` funciona porque `primary` é uma cor do Tailwind: `fill-*` usa a paleta.

- [ ] **Step 4: Gerar de novo e rodar**

Run: `pnpm brand:export && pnpm vitest run src/components/brand/__tests__/hub-logo.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/brand scripts/brand/export.mjs
git commit -m "feat(marca): componente HubLogo com tons auto/claro/escuro/mono (REA-101)"
```

### Task 1.6: Trocar o logo nas telas e remover os assets antigos

**Files:**
- Modify: `src/components/navigation.tsx:50-60` (o `<Image src="/images/logo-horizontal-raw.png">`)
- Modify: `src/components/footer.tsx`, `src/components/auth-modal.tsx`, e qualquer arquivo que o `grep` abaixo
  encontrar
- Delete: `public/images/logo-horizontal-raw.png`, `public/images/logo-square.png`, `public/placeholder-logo.*`,
  `public/icon-192x192.png`, `public/icon-512x512.png`, `public/apple-touch-icon.png`, **só se** o grep do passo 1
  der vazio nos dois repositórios
- Test: `src/components/__tests__/navigation-logo.test.tsx`

**Interfaces:**
- Consumes: `HubLogo` (Task 1.5).

- [ ] **Step 1: Procurar os usos**

Run:

```bash
grep -rn "logo-horizontal-raw\|logo-square\|placeholder-logo\|icon-192x192\|icon-512x512\|apple-touch-icon" src public ../hub-community-bff/src
```

Expected: só ocorrências no front. Se o BFF usar algum arquivo, por exemplo nos e-mails, **mantenha esse arquivo**
e registre o caso no corpo do PR, para o card do BFF tratar.

- [ ] **Step 2: Escrever o teste que falha**

```tsx
// src/components/__tests__/navigation-logo.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ usePathname: () => '/', useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/hooks/use-auth', () => ({ useAuth: () => ({ user: null, isAuthenticated: false, logout: vi.fn() }) }));

import { Navigation } from '@/components/navigation';

describe('Navigation', () => {
  it('usa o HubLogo vetorial, não o PNG antigo', () => {
    const { container } = render(<Navigation />);
    expect(screen.getAllByRole('img', { name: 'Hub Community' }).length).toBeGreaterThan(0);
    expect(container.innerHTML).not.toContain('logo-horizontal-raw');
  });
});
```

(Se `Navigation` depender de outros contextos, como `useLoginPrompt`, siga o padrão de mocks dos testes
existentes em `src/components/__tests__/`.)

- [ ] **Step 3: Rodar e ver falhar**

Run: `pnpm vitest run src/components/__tests__/navigation-logo.test.tsx`
Expected: FAIL, porque o HTML contém `logo-horizontal-raw`.

- [ ] **Step 4: Implementar**

- Trocar o `<Image …logo-horizontal-raw.png…>` por `<HubLogo className="h-7" />`.
- No rodapé, usar `<HubLogo className="h-8 text-foreground" />`.
- No modal de login, usar `<HubLogo variant="symbol" className="h-10" />`.
- Apagar os arquivos antigos que o passo 1 liberou.

- [ ] **Step 5: Rodar e ver passar; build**

Run: `pnpm vitest run src/components/__tests__/navigation-logo.test.tsx && pnpm build`
Expected: PASS, e o build sem `Module not found` de imagem.

- [ ] **Step 6: Commit**

```bash
git add -A src/components public
git commit -m "feat(marca): HubLogo na navegação, rodapé e login; remove logos PNG antigos (REA-101)"
```

### Task 1.7: Migrar as cores fixas para tokens

**Files:**
- Modify: os 29 arquivos de `grep -rlE "(emerald|violet|purple)-[0-9]" src`, mais as ocorrências de
  `green-[0-9]` que sejam marca
- Test: `src/lib/__tests__/color-guard.test.ts`

- [ ] **Step 1: Escrever o teste que falha**

```ts
// src/lib/__tests__/color-guard.test.ts
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = path.resolve(__dirname, '../..');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) return name === '__tests__' ? [] : files(p);
    return /\.(tsx?|css)$/.test(name) ? [p] : [];
  });
}

describe('guarda de cores (REA-101)', () => {
  const all = files(SRC);

  it('sem emerald-, violet- ou purple- em src/', () => {
    const offenders = all.filter((f) => /\b(emerald|violet|purple)-\d{2,3}\b/.test(readFileSync(f, 'utf8')));
    expect(offenders.map((f) => path.relative(SRC, f))).toEqual([]);
  });

  it('texto da marca usa text-primary-text, nunca text-primary sozinho', () => {
    const offenders = all.filter((f) => /\btext-primary(?![-\w])/.test(readFileSync(f, 'utf8')));
    expect(offenders.map((f) => path.relative(SRC, f))).toEqual([]);
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/lib/__tests__/color-guard.test.ts`
Expected: FAIL, com a lista dos arquivos.

- [ ] **Step 3: Migrar, arquivo por arquivo**

| De | Para |
|---|---|
| `bg-emerald-500/600`, `bg-green-500/600` (marca) | `bg-primary` + `text-primary-foreground` |
| `text-emerald-*`, `text-green-*` (marca), `text-primary`, `text-primary/NN` (inclusive em `src/components/ui/`, como a variante `link` do `button.tsx`) | `text-primary-text` |
| `border-emerald-*` | `border-primary` |
| `bg-emerald-50/100`, `bg-emerald-500/10` | `bg-secondary` ou `bg-primary/10` |
| `violet-*`, `purple-*` (o roxo da marca antiga) | `bg-secondary`/`text-foreground`. Destaque: `bg-highlight text-highlight-foreground` |
| gradientes `from-emerald… to-violet…` | cor sólida `bg-primary`, ou `bg-brand-noite` com ilustração |
| verde/vermelho de **estado** (pago, erro, presença) | ficam como `text-green-700 dark:text-green-400` com o comentário `// estado, não marca (REA-101)` |

Abra cada tela que você mexeu no navegador, nos dois temas (`pnpm dev`, seletor de tema no perfil).

- [ ] **Step 4: Rodar tudo**

Run: `pnpm vitest run && pnpm build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A src
git commit -m "refactor(marca): cores fixas viram tokens; guarda contra emerald/violet/purple (REA-101)"
```

### Task 1.8: Textos da marca (título da home, rodapé, erros)

**Files:**
- Modify: `src/app/page.tsx` (o título "A plataforma para comunidades. Onde interesses se tornam conexões.")
- Modify: `src/components/footer.tsx` (links `/help` e `/contact`)
- Modify: `src/components/events-section.tsx`, `ongoing-events-section.tsx`, `past-events-section.tsx`,
  `community-grid.tsx` (mensagem "Não foi possível conectar ao servidor GraphQL…" e `<details>` com o erro)
- Create: `src/components/load-error.tsx`
- Test: `src/components/__tests__/load-error.test.tsx`, `src/components/__tests__/footer.test.tsx`

**Interfaces:**
- Produces: `export function LoadError({ what, onRetry }: { what: string; onRetry?: () => void })`.

- [ ] **Step 1: Escrever os testes que falham**

```tsx
// src/components/__tests__/load-error.test.tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { LoadError } from '@/components/load-error';

describe('LoadError', () => {
  it('fala com quem participa e oferece tentar de novo', () => {
    const retry = vi.fn();
    render(<LoadError what="os eventos" onRetry={retry} />);
    expect(screen.getByText('Não conseguimos carregar os eventos agora. Tente de novo em instantes.')).toBeInTheDocument();
    expect(screen.queryByText(/GraphQL/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(retry).toHaveBeenCalled();
  });
});
```

```tsx
// src/components/__tests__/footer.test.tsx
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Footer } from '@/components/footer';

describe('Footer', () => {
  it('não aponta para rotas inexistentes', () => {
    const { container } = render(<Footer />);
    const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(hrefs).not.toContain('/help');
    expect(hrefs).not.toContain('/contact');
    expect(hrefs.some((h) => h?.startsWith('mailto:'))).toBe(true);
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/components/__tests__/load-error.test.tsx src/components/__tests__/footer.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implementar**

```tsx
// src/components/load-error.tsx
'use client';

import { Button } from '@/components/ui/button';

export function LoadError({ what, onRetry }: { what: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-border bg-card p-6 text-center">
      <p className="text-muted-foreground">Não conseguimos carregar {what} agora. Tente de novo em instantes.</p>
      {onRetry && (
        <Button variant="outline" className="mt-4 rounded-full" onClick={onRetry}>
          Tentar de novo
        </Button>
      )}
    </div>
  );
}
```

Nas quatro seções, trocar o bloco de erro por `<LoadError what="os eventos" onRetry={() => refetch()} />`, com o
`refetch` vindo do `useQuery`. Nas comunidades, usar `what="as comunidades"`. O erro técnico vai para
`console.error`.

No rodapé:
- tirar `/help` e `/contact`;
- pôr "Fale com a gente", com `mailto:` para o e-mail de contato que já aparece em `src/app/about/page.tsx` (use o
  mesmo valor, não invente outro), e o texto do e-mail visível ao lado.

O link "Marca" só entra na Task 2.3, junto com a rota.

Na home, trocar o título por "Encontre sua comunidade. Apareça no próximo encontro." (com `font-display`). O
subtítulo é o slogan "A casa open source da sua comunidade".

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run && pnpm build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A src
git commit -m "feat(marca): novo título da home, rodapé sem links quebrados e erros no tom de voz (REA-101)"
```

### Task 1.9: Capturas nos dois temas e PR da Etapa 1

- [ ] **Step 1:** Rode `pnpm dev`. Capture home, `/events`, `/communities`, um evento, a inscrição, o perfil e o
  admin (um painel), nas combinações celular-claro, celular-escuro, desktop-claro e desktop-escuro. Salve em
  `docs/screenshots/REA-101/etapa-1/<tela>-<combinação>.png`. Faça também capturas de "antes" das mesmas telas a
  partir da `main`.
- [ ] **Step 2:** Rode a verificação de contraste no navegador: o Lighthouse, aba Accessibility, nos dois temas,
  na home e num evento. Nenhum item "Background and foreground colors do not have a sufficient contrast ratio".
- [ ] **Step 3:** `pnpm test && pnpm build`, com o resultado colado no PR.
- [ ] **Step 4:** Commit das capturas, push e abertura do PR `feat(marca): Etapa 1 — identidade e tokens
  (REA-101)` com as capturas, apontando para a spec. **Sem merge.**

---

# Etapa 2 — Página `/marca`

Branch `REA-101-etapa-2-pagina-marca`, a partir da `main` depois do merge da Etapa 1 (ou empilhada na Etapa 1, se
o Pedro preferir revisar junto).

### Task 2.1: Seções de logo e cores

**Files:**
- Create: `src/components/brand/marca/logo-section.tsx`, `src/components/brand/marca/colors-section.tsx`,
  `src/components/brand/marca/copy-value.tsx`
- Test: `src/components/brand/marca/__tests__/sections.test.tsx`

**Interfaces:**
- Consumes: `BRAND_ASSETS`, `BRAND_COLORS`, `THEME_TOKENS`, `CONTRAST_PAIRS`, `tokenContrast` e `hslToHex`
  (Task 1.1); `HubLogo`.
- Produces: `LogoSection()`, `ColorsSection()` e `CopyValue({ value }: { value: string })`.

- [ ] **Step 1: Escrever o teste que falha**

```tsx
// src/components/brand/marca/__tests__/sections.test.tsx
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ColorsSection } from '@/components/brand/marca/colors-section';
import { LogoSection } from '@/components/brand/marca/logo-section';
import { BRAND_ASSETS, BRAND_COLORS, CONTRAST_PAIRS } from '@/lib/brand';

describe('LogoSection', () => {
  it('mostra claro e escuro de cada peça, com download de SVG e PNG', () => {
    render(<LogoSection />);
    for (const id of ['hub-logo-horizontal', 'hub-logo-vertical', 'hub-simbolo', 'hub-icone-app']) {
      const card = screen.getByTestId(`logo-${id}`);
      expect(within(card).getByTestId('half-claro')).toHaveClass('light');
      expect(within(card).getByTestId('half-escuro')).toHaveClass('dark');
    }
    const links = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
    for (const a of BRAND_ASSETS.filter((x) => x.id !== 'hub-og-padrao')) {
      expect(links).toContain(a.svg);
      expect(links).toContain(a.png[a.png.length - 1]);
    }
    screen.getAllByRole('link').forEach((a) => expect(a).toHaveAttribute('download'));
  });
});

describe('ColorsSection', () => {
  it('lista as cores e copia o HEX', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<ColorsSection />);
    for (const c of BRAND_COLORS) expect(screen.getByText(c.name)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Copiar #00875A' }));
    expect(writeText).toHaveBeenCalledWith('#00875A');
  });

  it('tabela de tokens tem colunas Claro e Escuro, e o contraste aparece nos dois temas', () => {
    render(<ColorsSection />);
    expect(screen.getByRole('columnheader', { name: 'Claro' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Escuro' })).toBeInTheDocument();
    expect(screen.getAllByTestId('contrast-row')).toHaveLength(CONTRAST_PAIRS.length);
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/components/brand/marca/__tests__/sections.test.tsx`
Expected: FAIL com `Failed to resolve import`.

- [ ] **Step 3: Implementar**

```tsx
// src/components/brand/marca/copy-value.tsx
'use client';

import { Copy } from 'lucide-react';
import { toast } from 'sonner';

export function CopyValue({ value }: { value: string }) {
  return (
    <button
      type="button"
      aria-label={`Copiar ${value}`}
      className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-mono text-sm hover:bg-secondary"
      onClick={() => {
        navigator.clipboard
          ?.writeText(value)
          .then(() => toast.success(`${value} copiado`))
          .catch(() => toast.error('Não deu para copiar. Selecione e copie à mão.'));
      }}
    >
      {value}
      <Copy className="h-3.5 w-3.5" aria-hidden />
    </button>
  );
}
```

```tsx
// src/components/brand/marca/logo-section.tsx
import { HubLogo } from '@/components/brand/hub-logo';
import { BRAND_ASSETS, type BrandAsset } from '@/lib/brand';
import { cn } from '@/lib/utils';

const PIECES = [
  { id: 'hub-logo-horizontal', label: 'Logo horizontal', variant: 'horizontal' },
  { id: 'hub-logo-vertical', label: 'Logo vertical', variant: 'vertical' },
  { id: 'hub-simbolo', label: 'Símbolo', variant: 'symbol' },
  { id: 'hub-icone-app', label: 'Ícone do app', variant: 'symbol' },
] as const;

function Downloads({ asset }: { asset: BrandAsset }) {
  const png = asset.png[asset.png.length - 1];
  return (
    <div className="flex gap-2">
      {asset.svg && (
        <a href={asset.svg} download className="rounded-full border border-border px-3 py-1 text-sm font-medium">
          SVG
        </a>
      )}
      <a href={png} download className="rounded-full border border-border px-3 py-1 text-sm font-medium">
        PNG
      </a>
    </div>
  );
}

export function LogoSection() {
  return (
    <section id="logo" aria-labelledby="logo-title" className="space-y-6">
      <h2 id="logo-title" className="font-display text-3xl font-bold tracking-tight">Logo</h2>
      <div className="grid gap-6 md:grid-cols-2">
        {PIECES.map((piece) => {
          const find = (v: 'claro' | 'escuro') => BRAND_ASSETS.find((a) => a.id === piece.id && a.variant === v)!;
          return (
            <article key={piece.id} data-testid={`logo-${piece.id}`} className="overflow-hidden rounded-2xl border border-border">
              <h3 className="px-4 pt-4 font-semibold">{piece.label}</h3>
              <div className="mt-3 grid grid-cols-2">
                {(['claro', 'escuro'] as const).map((v) => (
                  <div
                    key={v}
                    data-testid={`half-${v}`}
                    className={cn(v === 'claro' ? 'light' : 'dark', 'flex flex-col items-center gap-4 bg-background p-6 text-foreground')}
                  >
                    {piece.id === 'hub-icone-app' ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={find(v).svg!} alt={`Ícone do app, versão ${v}`} className="h-20 w-20" />
                    ) : (
                      <HubLogo variant={piece.variant} tone={v === 'claro' ? 'light' : 'dark'} className="h-12" />
                    )}
                    <span className="text-sm text-muted-foreground">Para fundo {v}</span>
                    <Downloads asset={find(v)} />
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </div>
      <p className="text-sm text-muted-foreground">
        Versões de uma cor (Tinta ou branco) para impressão, carimbo e bordado:{' '}
        {BRAND_ASSETS.filter((a) => a.variant.startsWith('mono')).map((a) => (
          <a key={a.svg} href={a.svg!} download className="mr-3 text-primary-text underline">
            {a.label} {a.variant.replace('mono-', '')}
          </a>
        ))}
      </p>
    </section>
  );
}
```

> O teste exige o atributo `download` em **todos** os links da seção. Os links mono acima já têm `download`.

```tsx
// src/components/brand/marca/colors-section.tsx
import { CopyValue } from '@/components/brand/marca/copy-value';
import { BRAND_COLORS, CONTRAST_PAIRS, THEME_TOKENS, TOKEN_NAMES, hslToHex, tokenContrast } from '@/lib/brand';

const grade = (r: number) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA grande' : 'reprova');

export function ColorsSection() {
  return (
    <section id="cores" aria-labelledby="cores-title" className="space-y-8">
      <h2 id="cores-title" className="font-display text-3xl font-bold tracking-tight">Cores</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {BRAND_COLORS.map((c) => (
          <li key={c.key} className="overflow-hidden rounded-2xl border border-border">
            <div className="h-24" style={{ background: c.hex }} />
            <div className="space-y-1 p-4">
              <p className="font-semibold">{c.name}</p>
              <CopyValue value={c.hex} />
              <CopyValue value={`hsl(${c.hsl})`} />
              <p className="text-sm text-muted-foreground">{c.use}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="rounded-2xl bg-secondary p-4 text-sm">
        <strong>Regras:</strong> Sol nunca é cor de texto no tema claro. Jade vivo nunca leva texto branco. Texto na
        cor da marca usa Jade escuro no claro e Jade vivo no escuro.
      </div>

      <h3 className="font-display text-xl font-semibold">Tokens nos dois temas</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th scope="col" className="text-left">Token</th>
              <th scope="col" className="text-left">Claro</th>
              <th scope="col" className="text-left">Escuro</th>
            </tr>
          </thead>
          <tbody>
            {TOKEN_NAMES.filter((t) => !t.startsWith('sidebar') && !t.startsWith('chart')).map((t) => (
              <tr key={t} className="border-t border-border">
                <td className="py-2 font-mono">--{t}</td>
                {(['light', 'dark'] as const).map((theme) => (
                  <td key={theme} className="py-2">
                    <span className="mr-2 inline-block h-4 w-4 rounded border border-border align-middle" style={{ background: `hsl(${THEME_TOKENS[theme][t]})` }} />
                    <span className="font-mono">{hslToHex(THEME_TOKENS[theme][t])}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="font-display text-xl font-semibold">Contraste (WCAG AA)</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th scope="col" className="text-left">Par</th>
              <th scope="col" className="text-left">Claro</th>
              <th scope="col" className="text-left">Escuro</th>
            </tr>
          </thead>
          <tbody>
            {CONTRAST_PAIRS.map((p) => (
              <tr key={p.label} data-testid="contrast-row" className="border-t border-border">
                <td className="py-2">{p.label}</td>
                {(['light', 'dark'] as const).map((theme) => {
                  const r = tokenContrast(theme, p.fg, p.bg);
                  return (
                    <td key={theme} className="py-2 tabular-nums">
                      {r.toFixed(1).replace('.', ',')}:1 · {grade(r)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
```

> Os `style={{ background }}` das amostras são a exceção ao "evite estilos inline": o valor é a própria cor
> exibida. Deixe o comentário `// amostra de cor: valor dinâmico (REA-101)` acima de cada um.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run src/components/brand/marca/__tests__/sections.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/brand/marca
git commit -m "feat(marca): seções de logo (claro/escuro + downloads) e cores com tokens e contraste (REA-101)"
```

### Task 2.2: Demais seções e a página `/marca`

**Files:**
- Create: `src/components/brand/marca/{hero,clearspace,usage,typography,voice,applications,citation}-section.tsx`
- Create: `src/app/marca/page.tsx`
- Test: `src/app/marca/__tests__/page.test.tsx`

**Interfaces:**
- Consumes: Task 2.1; `HubLogo`; `BRAND_KIT_PATH`; `Button`, `Badge`; os componentes reais da Etapa 3 (barra
  de inscrição, card de evento), **quando já existirem**. Na Etapa 2, a seção de aplicações usa o `Button`, o
  `Badge` (selos) e um card montado com `Card` do shadcn. Quando a Etapa 3 e a Etapa 4 entrarem, ela passa a
  importar `EventCard` e `SignupBar` (tarefa explícita na Task 4.3).

- [ ] **Step 1: Escrever o teste que falha**

```tsx
// src/app/marca/__tests__/page.test.tsx
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import MarcaPage, { metadata } from '@/app/marca/page';

describe('/marca', () => {
  it('tem as 9 seções na ordem da spec', () => {
    render(<MarcaPage />);
    const ids = [...document.querySelectorAll('main section')].map((s) => s.id);
    expect(ids).toEqual(['topo', 'logo', 'protecao', 'usos', 'cores', 'tipografia', 'tom', 'aplicacoes', 'citar']);
  });

  it('baixa o kit completo', () => {
    render(<MarcaPage />);
    const link = screen.getByRole('link', { name: 'Baixar kit completo (.zip)' });
    expect(link).toHaveAttribute('href', '/brand/hub-community-marca.zip');
    expect(link).toHaveAttribute('download');
  });

  it('aplicações aparecem nos dois temas, lado a lado', () => {
    render(<MarcaPage />);
    const apps = document.getElementById('aplicacoes')!;
    expect(apps.querySelector('.light')).not.toBeNull();
    expect(apps.querySelector('.dark')).not.toBeNull();
    expect(within(apps).getAllByRole('button', { name: 'Quero ir' })).toHaveLength(2);
  });

  it('tem metadados próprios', () => {
    expect(metadata.title).toBe('Marca Hub Community');
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/app/marca/__tests__/page.test.tsx`
Expected: FAIL com `Failed to resolve import "@/app/marca/page"`.

- [ ] **Step 3: Implementar a página**

```tsx
// src/app/marca/page.tsx
import type { Metadata } from 'next';

import { ApplicationsSection } from '@/components/brand/marca/applications-section';
import { CitationSection } from '@/components/brand/marca/citation-section';
import { ClearspaceSection } from '@/components/brand/marca/clearspace-section';
import { ColorsSection } from '@/components/brand/marca/colors-section';
import { HeroSection } from '@/components/brand/marca/hero-section';
import { LogoSection } from '@/components/brand/marca/logo-section';
import { TypographySection } from '@/components/brand/marca/typography-section';
import { UsageSection } from '@/components/brand/marca/usage-section';
import { VoiceSection } from '@/components/brand/marca/voice-section';

export const metadata: Metadata = {
  title: 'Marca Hub Community',
  description: 'Logo, cores, tipografia e regras para falar do Hub Community nos seus eventos, posts e materiais.',
  openGraph: { images: ['/brand/escuro/hub-og-padrao-escuro-1200x630.png'] },
};

export default function MarcaPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-20 px-4 py-12 md:px-8">
      <HeroSection />
      <LogoSection />
      <ClearspaceSection />
      <UsageSection />
      <ColorsSection />
      <TypographySection />
      <VoiceSection />
      <ApplicationsSection />
      <CitationSection />
    </main>
  );
}
```

O que cada seção contém (o texto vem da spec; copie-o, não reescreva):
- **`hero-section.tsx`** (`id="topo"`):
  - `<HubLogo variant="symbol" className="h-20" />` e um `h1` "Marca Hub Community" com `font-display`;
  - a frase "Assets e regras para falar do Hub nos seus eventos, posts e materiais";
  - um `<a href={BRAND_KIT_PATH} download>` com o estilo do botão primário (`buttonVariants()`) e o texto
    "Baixar kit completo (.zip)".
- **`clearspace-section.tsx`** (`id="protecao"`): um SVG com o logo horizontal e a área de proteção tracejada,
  igual ao diâmetro do ponto × 2, cotada; e o texto do tamanho mínimo (§4.3). Esse desenho é ilustração, não
  logo, e pode usar `stroke`.
- **`usage-section.tsx`** (`id="usos"`): uma grade de "Faça" (fundo claro, fundo escuro, mono) e "Não faça"
  (esticado com `scaleX(1.4)`, girado 15°, ponto de outra cor, sombra, roxo antigo e sobre foto sem contraste).
  Cada "Não faça" tem um selo vermelho "Não faça".
- **`typography-section.tsx`** (`id="tipografia"`): Sora 700 a 40 px ("Encontre sua comunidade") e a escala
  (40, 28, 18, 16, 14, 13); Inter num parágrafo de 16 px; links para
  `https://fonts.google.com/specimen/Sora` e `https://fonts.google.com/specimen/Inter`; a licença SIL OFL.
- **`voice-section.tsx`** (`id="tom"`): os princípios e a tabela "Faça / Evite" da spec §4.6, com as 4 linhas.
- **`applications-section.tsx`** (`id="aplicacoes"`): `grid md:grid-cols-2`, com dois blocos iguais, um com
  `className="light bg-background text-foreground"` e outro com `className="dark bg-background text-foreground"`.
  Cada bloco tem:
  - os títulos "Tema claro" e "Tema escuro";
  - o botão primário "Quero ir" (`rounded-full`);
  - o botão secundário "Ver comunidade";
  - os selos "Gratuito" (`bg-highlight text-highlight-foreground`), "Online", "Presencial" e "Últimas vagas";
  - um card de evento de exemplo: bloco de data "13 DEZ", título, "por Reactivando" e "Sábado · 9h · Anápolis".
- **`citation-section.tsx`** (`id="citar"`):
  - o nome escrito "Hub Community" no texto;
  - o logotipo em minúsculas;
  - "Feito com Hub Community" é opcional;
  - o contato, com o mesmo e-mail do rodapé (Task 1.8), visível como texto.

Todas as seções usam `<section id="…" aria-labelledby="…">` e um `h2` em `font-display`. Use o `FadeIn` existente
só no topo.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run src/app/marca/__tests__/page.test.tsx`
Expected: PASS.

- [ ] **Step 5: Conferir no navegador**

Rode `pnpm dev` e abra `/marca` com o tema do site claro e depois escuro. Nos dois casos:
- as metades claro e escuro dos cards de logo e os dois blocos de aplicações continuam corretos, sem herdar o
  tema de fora;
- os links de download baixam os arquivos.

- [ ] **Step 6: Commit**

```bash
git add src/app/marca src/components/brand/marca
git commit -m "feat(marca): página pública /marca com guia e assets nos dois temas (REA-101)"
```

### Task 2.3: Links para `/marca`, capturas e PR

**Files:**
- Modify: `src/components/footer.tsx` (link "Marca"); `src/app/about/page.tsx` (no fim, o link "Usar a marca do
  Hub" para `/marca`)
- Modify: `src/components/__tests__/footer.test.tsx` (acrescenta `expect(hrefs).toContain('/marca')`)

- [ ] **Step 1:** Acrescente `expect(hrefs).toContain('/marca')` ao teste do rodapé e rode
  `pnpm vitest run src/components/__tests__/footer.test.tsx`. Expected: FAIL.
- [ ] **Step 2:** Adicione os dois links e rode de novo. Expected: PASS.
- [ ] **Step 3:** Capture a `/marca` inteira em `docs/screenshots/REA-101/etapa-2/`, nas 4 combinações. Rode
  `pnpm test && pnpm build`.
- [ ] **Step 4:** Commit, push e PR `feat(marca): Etapa 2 — página pública /marca (REA-101)`. **Sem merge.**

---

# Etapa 3 — Página do evento e inscrição

Branch `REA-101-etapa-3-evento`. Antes de começar, abra o card do BFF "campo público `signups_count`" (spec §8). A
etapa funciona sem ele: o bloco "Quem vai" só aparece quando o campo vier.

### Task 3.1: Resumo de preço e lote

**Files:**
- Create: `src/lib/event-price.ts`
- Test: `src/lib/__tests__/event-price.test.ts`

**Interfaces:**
- Consumes: `Product`, `Batch` (`src/lib/types.ts`); `formatCents` (`src/lib/money.ts`).
- Produces: `type PriceSummary = { kind: 'free' } | { kind: 'paid'; fromCents: number; batchNumber: number } | { kind: 'closed' } | null`
  e `eventPriceSummary(products: Product[] | undefined, now: Date): PriceSummary`, mais
  `priceLabel(s: PriceSummary): string | null`.

- [ ] **Step 1: Escrever o teste que falha**

```ts
// src/lib/__tests__/event-price.test.ts
import { describe, expect, it } from 'vitest';

import { eventPriceSummary, priceLabel } from '@/lib/event-price';
import type { Product } from '@/lib/types';

const now = new Date('2026-12-05T12:00:00Z');
const batch = (o: Partial<Product['batches'][number]> = {}) => ({
  batch_number: 1, value: 0, valid_from: '2026-11-01T00:00:00Z', valid_until: '2026-12-31T00:00:00Z',
  enabled: true, half_price_eligible: false, ...o,
});
const product = (batches: Product['batches'], o: Partial<Product> = {}): Product => ({ enabled: true, name: 'Ingresso', batches, ...o });

describe('eventPriceSummary', () => {
  it('sem produtos: null (o evento não vende pelo Hub)', () => {
    expect(eventPriceSummary(undefined, now)).toBeNull();
    expect(eventPriceSummary([], now)).toBeNull();
  });
  it('lote válido de valor 0: gratuito', () => {
    expect(eventPriceSummary([product([batch()])], now)).toEqual({ kind: 'free' });
  });
  it('pago: menor valor entre os lotes válidos agora', () => {
    const s = eventPriceSummary(
      [product([batch({ batch_number: 2, value: 5000 })]), product([batch({ batch_number: 1, value: 3000 })])],
      now,
    );
    expect(s).toEqual({ kind: 'paid', fromCents: 3000, batchNumber: 1 });
  });
  it('ignora lote fora da validade, desabilitado e produto desabilitado', () => {
    const s = eventPriceSummary(
      [
        product([batch({ value: 1000, valid_until: '2026-12-01T00:00:00Z' })]),
        product([batch({ value: 1500, enabled: false })]),
        product([batch({ value: 500 })], { enabled: false }),
        product([batch({ value: 4000, batch_number: 3 })]),
      ],
      now,
    );
    expect(s).toEqual({ kind: 'paid', fromCents: 4000, batchNumber: 3 });
  });
  it('tem produtos mas nenhum lote válido agora: closed', () => {
    expect(eventPriceSummary([product([batch({ valid_until: '2026-12-01T00:00:00Z' })])], now)).toEqual({ kind: 'closed' });
  });
});

describe('priceLabel', () => {
  it('textos no tom de voz', () => {
    expect(priceLabel({ kind: 'free' })).toBe('Gratuito');
    expect(priceLabel({ kind: 'paid', fromCents: 3000, batchNumber: 1 })).toMatch(/^A partir de R\$\s?30,00 · 1º lote$/);
    expect(priceLabel({ kind: 'closed' })).toBe('Inscrições encerradas');
    expect(priceLabel(null)).toBeNull();
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/lib/__tests__/event-price.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar**

```ts
// src/lib/event-price.ts
// REA-101 §8 Etapa 3: o que a página do evento mostra de preço antes de entrar na inscrição.
import { formatCents } from '@/lib/money';
import type { Product } from '@/lib/types';

export type PriceSummary =
  | { kind: 'free' }
  | { kind: 'paid'; fromCents: number; batchNumber: number }
  | { kind: 'closed' }
  | null;

export function eventPriceSummary(products: Product[] | undefined, now: Date): PriceSummary {
  if (!products || products.length === 0) return null;
  const t = now.getTime();
  const open = products
    .filter((p) => p.enabled)
    .flatMap((p) => p.batches || [])
    .filter((b) => b.enabled && new Date(b.valid_from).getTime() <= t && t < new Date(b.valid_until).getTime());
  if (open.length === 0) return { kind: 'closed' };
  const cheapest = open.reduce((min, b) => (b.value < min.value ? b : min));
  return cheapest.value === 0 ? { kind: 'free' } : { kind: 'paid', fromCents: cheapest.value, batchNumber: cheapest.batch_number };
}

export function priceLabel(s: PriceSummary): string | null {
  if (!s) return null;
  if (s.kind === 'free') return 'Gratuito';
  if (s.kind === 'closed') return 'Inscrições encerradas';
  return `A partir de ${formatCents(s.fromCents)} · ${s.batchNumber}º lote`;
}
```

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run src/lib/__tests__/event-price.test.ts`
Expected: PASS. Se o `formatCents` usar espaço não separável, o regex `\s?` já cobre.

- [ ] **Step 5: Commit**

```bash
git add src/lib/event-price.ts src/lib/__tests__/event-price.test.ts
git commit -m "feat(evento): resumo de preço e lote para a página do evento (REA-101)"
```

### Task 3.2: Compartilhar com alternativa no desktop

**Files:**
- Create: `src/lib/share.ts`, `src/components/share-menu.tsx`
- Modify: `src/components/event-details.tsx:430-450` e `src/components/community-details.tsx:200-215`
  (os `navigator.share`)
- Test: `src/lib/__tests__/share.test.ts`, `src/components/__tests__/share-menu.test.tsx`

**Interfaces:**
- Produces:
  - `shareTargets(url: string, title: string): { whatsapp: string; linkedin: string }`;
  - `<ShareMenu url title label="Compartilhar" />`.

- [ ] **Step 1: Escrever os testes que falham**

```ts
// src/lib/__tests__/share.test.ts
import { describe, expect, it } from 'vitest';

import { shareTargets } from '@/lib/share';

describe('shareTargets', () => {
  it('monta WhatsApp e LinkedIn com a URL codificada', () => {
    const t = shareTargets('https://hubcommunity.io/events/a b', 'Meu evento');
    expect(t.whatsapp).toBe('https://wa.me/?text=Meu%20evento%20https%3A%2F%2Fhubcommunity.io%2Fevents%2Fa%20b');
    expect(t.linkedin).toBe('https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fhubcommunity.io%2Fevents%2Fa%20b');
  });
});
```

```tsx
// src/components/__tests__/share-menu.test.tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ShareMenu } from '@/components/share-menu';

afterEach(() => {
  // @ts-expect-error limpar o mock
  delete navigator.share;
});

describe('ShareMenu', () => {
  it('usa navigator.share quando existe', () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share });
    render(<ShareMenu url="https://x.io/e" title="E" />);
    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }));
    expect(share).toHaveBeenCalledWith({ title: 'E', url: 'https://x.io/e' });
  });

  it('sem navigator.share, abre o menu com copiar, WhatsApp e LinkedIn', async () => {
    render(<ShareMenu url="https://x.io/e" title="E" />);
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Compartilhar' }));
    expect(await screen.findByRole('menuitem', { name: 'Copiar link' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'WhatsApp' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'LinkedIn' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/lib/__tests__/share.test.ts src/components/__tests__/share-menu.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implementar**

```ts
// src/lib/share.ts
export function shareTargets(url: string, title: string) {
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  };
}
```

```tsx
// src/components/share-menu.tsx
'use client';

import { Share2 } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { shareTargets } from '@/lib/share';

export function ShareMenu({ url, title, label = 'Compartilhar' }: { url: string; title: string; label?: string }) {
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const t = shareTargets(url, title);

  if (canNativeShare) {
    return (
      <Button variant="outline" className="rounded-full" onClick={() => navigator.share({ title, url }).catch(() => {})}>
        <Share2 className="mr-2 h-4 w-4" aria-hidden />
        {label}
      </Button>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="rounded-full">
          <Share2 className="mr-2 h-4 w-4" aria-hidden />
          {label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem
          onSelect={() =>
            navigator.clipboard
              ?.writeText(url)
              .then(() => toast.success('Link copiado'))
              .catch(() => toast.error('Não deu para copiar. Selecione o endereço na barra e copie.'))
          }
        >
          Copiar link
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={t.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={t.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

Na página do evento e na da comunidade, troque os dois blocos de `navigator.share` por
`<ShareMenu url={pageUrl} title={event.title} />`. O `pageUrl` é a URL canônica com o slug, que as duas páginas já
calculam para o share.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run src/lib/__tests__/share.test.ts src/components/__tests__/share-menu.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/share.ts src/components/share-menu.tsx src/components/event-details.tsx src/components/community-details.tsx src/lib/__tests__/share.test.ts src/components/__tests__/share-menu.test.tsx
git commit -m "feat(evento): compartilhar com copiar/WhatsApp/LinkedIn quando não há Web Share (REA-101)"
```

### Task 3.3: Novo topo do evento, "Organizado por", "Quem vai" e mapa sob clique

**Files:**
- Create: `src/components/event/event-hero.tsx`, `src/components/event/hosted-by.tsx`,
  `src/components/event/going-count.tsx`, `src/components/event/map-on-demand.tsx`,
  `src/components/event/date-block.tsx`
- Modify: `src/components/event-details.tsx` (o topo, a faixa de informações e a seção "Localização")
- Modify: `src/lib/queries.ts` (`GET_EVENT_BY_SLUG_OR_ID`: acrescentar `signups_count` **só depois** de o campo
  existir no BFF; até lá, o componente lê `event.signups_count ?? null`)
- Modify: `src/lib/types.ts` (`Event.signups_count?: number | null`)
- Test: `src/components/event/__tests__/event-top.test.tsx`

**Interfaces:**
- Consumes: `eventPriceSummary` e `priceLabel` (Task 3.1); `ShareMenu` (Task 3.2).
- Produces:
  - `DateBlock({ start }: { start: string })`, que mostra o dia, o mês abreviado e o dia da semana em
    `America/Sao_Paulo`;
  - `HostedBy({ communities })`;
  - `GoingCount({ count }: { count: number | null | undefined })`, que só renderiza com `count >= 10`;
  - `MapOnDemand({ location })`.

- [ ] **Step 1: Escrever o teste que falha**

```tsx
// src/components/event/__tests__/event-top.test.tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DateBlock } from '@/components/event/date-block';
import { GoingCount } from '@/components/event/going-count';
import { HostedBy } from '@/components/event/hosted-by';
import { MapOnDemand } from '@/components/event/map-on-demand';

describe('DateBlock', () => {
  it('mostra dia, mês e dia da semana no fuso de São Paulo', () => {
    render(<DateBlock start="2026-12-13T12:00:00Z" />);
    expect(screen.getByText('13')).toBeInTheDocument();
    expect(screen.getByText(/dez/i)).toBeInTheDocument();
    expect(screen.getByText(/sáb/i)).toBeInTheDocument();
  });
});

describe('GoingCount', () => {
  it('esconde abaixo de 10 e quando não há dado', () => {
    const { container, rerender } = render(<GoingCount count={9} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<GoingCount count={null} />);
    expect(container).toBeEmptyDOMElement();
  });
  it('mostra "N vão" a partir de 10', () => {
    render(<GoingCount count={42} />);
    expect(screen.getByText('42 vão')).toBeInTheDocument();
  });
});

describe('HostedBy', () => {
  it('lista as comunidades com link', () => {
    render(<HostedBy communities={[{ id: '1', slug: 'reactivando', title: 'Reactivando' } as never]} />);
    expect(screen.getByText('Organizado por')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Reactivando/ })).toHaveAttribute('href', '/communities/reactivando');
  });
});

describe('MapOnDemand', () => {
  it('só carrega o iframe depois do clique', () => {
    render(<MapOnDemand location={{ title: 'Auditório', full_address: 'Rua 1, Anápolis', google_maps_url: 'https://maps.google.com/?q=x' }} />);
    expect(document.querySelector('iframe')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Ver no mapa' }));
    const iframe = document.querySelector('iframe')!;
    expect(iframe.getAttribute('src')).toContain('output=embed');
    expect(iframe.getAttribute('loading')).toBe('lazy');
    expect(screen.getByRole('link', { name: 'Abrir no Google Maps' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/components/event/__tests__/event-top.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implementar**

```tsx
// src/components/event/date-block.tsx
const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', ...opts });

export function DateBlock({ start, className }: { start: string; className?: string }) {
  const d = new Date(start);
  const month = fmt({ month: 'short' }).format(d).replace('.', '');
  const weekday = fmt({ weekday: 'short' }).format(d).replace('.', '');
  const day = fmt({ day: 'numeric' }).format(d);
  return (
    <div className={`inline-flex flex-col items-center rounded-xl bg-background px-3 py-2 text-foreground shadow-sm ${className ?? ''}`}>
      <span className="text-xs font-semibold uppercase">{month}</span>
      <span className="font-display text-2xl font-bold leading-none">{day}</span>
      <span className="text-xs uppercase text-muted-foreground">{weekday}</span>
    </div>
  );
}
```

```tsx
// src/components/event/going-count.tsx
// REA-101: prova social só quando o número ajuda (≥ 10) e só com o campo público do BFF.
export function GoingCount({ count }: { count: number | null | undefined }) {
  if (count == null || count < 10) return null;
  return <p className="text-sm"><span className="font-semibold">{count} vão</span></p>;
}
```

```tsx
// src/components/event/hosted-by.tsx
import Link from 'next/link';

export function HostedBy({ communities }: { communities: { id: string; title: string; slug?: string }[] }) {
  if (!communities?.length) return null;
  return (
    <div className="rounded-2xl bg-secondary p-3">
      <p className="text-xs text-muted-foreground">Organizado por</p>
      <ul className="mt-1 space-y-1">
        {communities.map((c) => (
          <li key={c.id}>
            <Link href={`/communities/${c.slug ?? c.id}`} className="font-semibold text-secondary-foreground hover:underline">
              {c.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

```tsx
// src/components/event/map-on-demand.tsx
'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import type { EventLocation } from '@/lib/types';

// O iframe do Google Maps grava cookies: só carrega depois do clique (consentimento, REA-101 §8).
export function MapOnDemand({ location }: { location: EventLocation }) {
  const [open, setOpen] = useState(false);
  const q = encodeURIComponent(location.full_address || location.title || '');
  return (
    <div className="space-y-3">
      {open ? (
        <iframe
          title={`Mapa de ${location.title ?? 'local do evento'}`}
          src={`https://maps.google.com/maps?q=${q}&output=embed`}
          loading="lazy"
          className="h-64 w-full rounded-2xl border border-border"
        />
      ) : (
        <Button variant="outline" className="rounded-full" onClick={() => setOpen(true)}>
          Ver no mapa
        </Button>
      )}
      {location.google_maps_url && (
        <a href={location.google_maps_url} target="_blank" rel="noopener noreferrer" className="block text-sm text-primary-text underline">
          Abrir no Google Maps
        </a>
      )}
    </div>
  );
}
```

`event-hero.tsx` junta as peças na ordem da spec §8 (Etapa 3):
1. a capa (o `Image` atual, sem o título por cima), com o `DateBlock` no canto inferior esquerdo;
2. o título em `font-display text-3xl font-bold`;
3. o selo de formato (Online, Presencial ou Híbrido, a partir de `is_online` e `location`);
4. a data completa e o local;
5. o `HostedBy`;
6. a linha de preço (`priceLabel`), o `GoingCount` e o botão primário que já existe ("Participar do Evento" passa
   a ser "Quero ir"; inscrito: "Ver minha inscrição");
7. o `ShareMenu`.

Em `event-details.tsx`:
- o topo atual (a imagem com o título por cima e a faixa de informações) é trocado por `<EventHero event={event} …/>`;
- a seção "Localização" passa a usar o `MapOnDemand`;
- o resto da página continua igual.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run src/components/event/__tests__/event-top.test.tsx && pnpm vitest run`
Expected: PASS, sem regressão nos testes do evento.

- [ ] **Step 5: Commit**

```bash
git add src/components/event src/components/event-details.tsx src/lib/types.ts
git commit -m "feat(evento): novo topo com data, organizado por, preço, quem vai e mapa sob clique (REA-101)"
```

### Task 3.4: Barra fixa no celular, card lateral no desktop e botão repetido

**Files:**
- Create: `src/components/event/signup-bar.tsx`
- Modify: `src/components/event-details.tsx` (layout de duas colunas a partir de `lg`, botão depois da descrição);
  `src/components/navigation.tsx` (contêiner inferior compartilhado)
- Test: `src/components/event/__tests__/signup-bar.test.tsx`

**Interfaces:**
- Consumes: `priceLabel` e `PriceSummary` (Task 3.1).
- Produces:
  `SignupBar({ summary, slotsLeft, href, signedUp, ended, variant }: { summary: PriceSummary; slotsLeft?: number | null; href: string; signedUp: boolean; ended: boolean; variant: 'mobile' | 'aside' })`,
  que não renderiza nada quando `ended` é verdadeiro.

- [ ] **Step 1: Escrever o teste que falha**

```tsx
// src/components/event/__tests__/signup-bar.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SignupBar } from '@/components/event/signup-bar';

const base = { summary: { kind: 'free' } as const, href: '/events/x/signup', signedUp: false, ended: false };

describe('SignupBar', () => {
  it('mostra preço, vagas e "Quero ir"', () => {
    render(<SignupBar {...base} slotsLeft={18} variant="mobile" />);
    expect(screen.getByText('Gratuito')).toBeInTheDocument();
    expect(screen.getByText('18 vagas')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Quero ir' })).toHaveAttribute('href', '/events/x/signup');
  });
  it('inscrito vê "Ver minha inscrição"', () => {
    render(<SignupBar {...base} signedUp variant="mobile" />);
    expect(screen.getByRole('link', { name: 'Ver minha inscrição' })).toBeInTheDocument();
  });
  it('some quando o evento acabou', () => {
    const { container } = render(<SignupBar {...base} ended variant="mobile" />);
    expect(container).toBeEmptyDOMElement();
  });
  it('versão celular é fixa e só aparece abaixo de lg; a lateral é sticky e só aparece em lg', () => {
    const { container, rerender } = render(<SignupBar {...base} variant="mobile" />);
    expect(container.firstChild).toHaveClass('lg:hidden');
    rerender(<SignupBar {...base} variant="aside" />);
    expect(container.firstChild).toHaveClass('hidden', 'lg:block', 'sticky');
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/components/event/__tests__/signup-bar.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implementar**

```tsx
// src/components/event/signup-bar.tsx
import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { priceLabel, type PriceSummary } from '@/lib/event-price';
import { cn } from '@/lib/utils';

export function SignupBar({
  summary, slotsLeft, href, signedUp, ended, variant,
}: {
  summary: PriceSummary; slotsLeft?: number | null; href: string; signedUp: boolean; ended: boolean; variant: 'mobile' | 'aside';
}) {
  if (ended) return null;
  const label = signedUp ? 'Ver minha inscrição' : 'Quero ir';
  const content = (
    <>
      <div className="min-w-0 text-sm leading-tight">
        <p className="font-display text-base font-semibold">{priceLabel(summary) ?? 'Inscrições abertas'}</p>
        {slotsLeft != null && <p className="text-muted-foreground">{slotsLeft} vagas</p>}
      </div>
      <Link href={href} className={cn(buttonVariants(), 'ml-auto h-11 rounded-full px-6')}>
        {label}
      </Link>
    </>
  );
  if (variant === 'aside') {
    return <aside className="sticky top-24 hidden space-y-4 rounded-2xl border border-border bg-card p-5 lg:block">{content}</aside>;
  }
  return <div className="flex items-center gap-3 border-t border-border bg-background px-4 py-3 lg:hidden">{content}</div>;
}
```

**Integração com a barra de navegação no celular** (a parte delicada):
- Em `navigation.tsx`, a barra inferior passa a ficar dentro de um contêiner fixo
  `fixed inset-x-0 bottom-0 safe-area-bottom pwa-bottom-offset` com um slot acima dela.
- O slot é preenchido por um portal: `createPortal(<SignupBar variant="mobile" … />, document.getElementById('bottom-slot'))`,
  chamado pela página do evento.
- Assim, as duas barras ficam empilhadas, nunca sobrepostas.
- O `body` ganha `pb-40` só nas páginas que usam o slot, para o conteúdo final não ficar escondido.
- Teste no iPhone (Safari) e com o PWA instalado.

**Desktop:** em `event-details.tsx`, a área de conteúdo vira `lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8`,
com o `<SignupBar variant="aside">` na coluna da direita. Depois de "Sobre o Evento", repita o botão primário.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run src/components/event/__tests__/signup-bar.test.tsx && pnpm vitest run`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/event src/components/event-details.tsx src/components/navigation.tsx
git commit -m "feat(evento): barra de inscrição fixa no celular e card lateral no desktop (REA-101)"
```

### Task 3.5: Indicador de etapas na inscrição e "Mais eventos da comunidade"

**Files:**
- Create: `src/components/signup/step-indicator.tsx`, `src/components/event/more-from-community.tsx`
- Modify: `src/app/events/[id]/signup/page.tsx`: **só** inserir `<StepIndicator>` no topo de cada etapa e trocar
  textos pelo tom de voz. Não mexer em estado, efeitos nem chamadas.
- Modify: `src/components/event-details.tsx` (no fim, `<MoreFromCommunity>`)
- Test: `src/components/signup/__tests__/step-indicator.test.tsx`

**Interfaces:**
- Produces:
  - `StepIndicator({ step, paid }: { step: 'select' | 'confirm' | 'payment' | 'success'; paid: boolean })`,
    que mostra "Etapa X de Y";
  - `MoreFromCommunity({ communitySlug, excludeId })`, que usa `GET_EVENTS` com o filtro de comunidade e mostra
    até 3 próximos eventos.

- [ ] **Step 1: Escrever o teste que falha**

```tsx
// src/components/signup/__tests__/step-indicator.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StepIndicator } from '@/components/signup/step-indicator';

describe('StepIndicator', () => {
  it.each([
    ['select', false, 'Etapa 1 de 3'],
    ['confirm', false, 'Etapa 2 de 3'],
    ['success', false, 'Etapa 3 de 3'],
    ['select', true, 'Etapa 1 de 4'],
    ['payment', true, 'Etapa 3 de 4'],
    ['success', true, 'Etapa 4 de 4'],
  ] as const)('%s (pago=%s) → %s', (step, paid, text) => {
    render(<StepIndicator step={step} paid={paid} />);
    expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', text);
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/components/signup/__tests__/step-indicator.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implementar**

```tsx
// src/components/signup/step-indicator.tsx
const ORDER = { free: ['select', 'confirm', 'success'], paid: ['select', 'confirm', 'payment', 'success'] } as const;

export function StepIndicator({ step, paid }: { step: 'select' | 'confirm' | 'payment' | 'success'; paid: boolean }) {
  const steps = paid ? ORDER.paid : ORDER.free;
  const index = Math.max(0, (steps as readonly string[]).indexOf(step));
  const text = `Etapa ${index + 1} de ${steps.length}`;
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">{text}</p>
      <div role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={index + 1} aria-valuetext={text} className="flex gap-1">
        {steps.map((s, i) => (
          <span key={s} className={`h-1.5 flex-1 rounded-full ${i <= index ? 'bg-primary' : 'bg-muted'}`} />
        ))}
      </div>
    </div>
  );
}
```

Na página de inscrição:
- o estado `processing` mostra o indicador da etapa anterior;
- `paid` é verdadeiro quando o produto escolhido tem valor maior que 0, que é a mesma condição que decide hoje
  entre "Confirmar Inscrição" e "Continuar para pagamento".

O `MoreFromCommunity` usa `useQuery(GET_EVENTS, { variables: { filters: { communities: { slug: { eq: communitySlug } } } } })`.
Antes de usar, confira no schema do BFF que esse filtro de comunidade existe:
- se existir, filtre no cliente por `start_date` no futuro e por `id !== excludeId`, pegue os 3 primeiros e use o
  card da Etapa 4, ou o card atual se a Etapa 4 ainda não entrou;
- se o filtro não existir, use a lista `community.events` da query de comunidade.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run`
Expected: PASS, incluindo os testes que já existiam da inscrição.

- [ ] **Step 5: Capturas, PR**

- Capture o evento gratuito, o evento pago e a inscrição (as 3 ou 4 etapas e o sucesso) em
  `docs/screenshots/REA-101/etapa-3/`, nas 4 combinações.
- Rode `pnpm test && pnpm build`.
- Commit, push e PR `feat(evento): Etapa 3 — página do evento e inscrição (REA-101)`. **Sem merge.**

---

# Etapa 4 — Home, descoberta e navegação global

Branch `REA-101-etapa-4-descoberta`.

### Task 4.1: Filtros de eventos na URL

**Files:**
- Create: `src/lib/event-filters.ts`
- Modify: `src/lib/queries.ts` (`GET_EVENTS`: acrescentar `is_online` e `products { enabled name batches { batch_number value enabled valid_from valid_until half_price_eligible } }`)
- Test: `src/lib/__tests__/event-filters.test.ts`

**Interfaces:**
- Consumes: `eventPriceSummary` (Task 3.1).
- Produces:
  - `interface EventFilters { q: string; cidade: string; quando: 'todos' | 'hoje' | 'semana' | 'mes'; formato: 'todos' | 'online' | 'presencial'; preco: 'todos' | 'gratuito' }`;
  - `DEFAULT_FILTERS`;
  - `parseEventFilters(params: URLSearchParams): EventFilters`;
  - `serializeEventFilters(f: EventFilters): string`;
  - `applyEventFilters(events: Event[], f: EventFilters, now: Date): Event[]`;
  - `eventCities(events: Event[]): string[]`.

- [ ] **Step 1: Escrever o teste que falha**

```ts
// src/lib/__tests__/event-filters.test.ts
import { describe, expect, it } from 'vitest';

import { DEFAULT_FILTERS, applyEventFilters, eventCities, parseEventFilters, serializeEventFilters } from '@/lib/event-filters';
import type { Event } from '@/lib/types';

const now = new Date('2026-12-07T12:00:00Z'); // segunda-feira
const ev = (o: Partial<Event>): Event =>
  ({ id: o.title ?? 'x', title: 'x', start_date: '2026-12-08T22:00:00Z', end_date: '2026-12-09T01:00:00Z', communities: [], talks: [], ...o }) as Event;
const free = [{ enabled: true, name: 'Ingresso', batches: [{ batch_number: 1, value: 0, enabled: true, half_price_eligible: false, valid_from: '2026-11-01T00:00:00Z', valid_until: '2026-12-31T00:00:00Z' }] }];
const paid = [{ ...free[0], batches: [{ ...free[0].batches[0], value: 3000 }] }];

const events = [
  ev({ title: 'React Goiânia', location: { city: 'Goiânia' }, products: free, communities: [{ id: '1', title: 'GoJS' } as never] }),
  ev({ title: 'Live Python', is_online: true, products: paid }),
  ev({ title: 'DevOps Anápolis', location: { city: 'Anápolis' }, start_date: '2026-12-30T22:00:00Z', end_date: '2026-12-30T23:00:00Z' }),
];

describe('parse/serialize', () => {
  it('URL vazia dá os padrões e os padrões não vão para a URL', () => {
    expect(parseEventFilters(new URLSearchParams(''))).toEqual(DEFAULT_FILTERS);
    expect(serializeEventFilters(DEFAULT_FILTERS)).toBe('');
  });
  it('ida e volta', () => {
    const f = { ...DEFAULT_FILTERS, q: 'react', cidade: 'Goiânia', quando: 'semana', formato: 'presencial', preco: 'gratuito' } as const;
    expect(parseEventFilters(new URLSearchParams(serializeEventFilters(f)))).toEqual(f);
  });
  it('valores inválidos caem no padrão', () => {
    expect(parseEventFilters(new URLSearchParams('quando=ontem&formato=x&preco=caro'))).toEqual(DEFAULT_FILTERS);
  });
});

describe('applyEventFilters', () => {
  const titles = (f: Partial<typeof DEFAULT_FILTERS>) => applyEventFilters(events, { ...DEFAULT_FILTERS, ...f }, now).map((e) => e.title);

  it('busca no título e no nome da comunidade, sem acento e sem caixa', () => {
    expect(titles({ q: 'gojs' })).toEqual(['React Goiânia']);
    expect(titles({ q: 'anapolis' })).toEqual(['DevOps Anápolis']);
  });
  it('cidade e formato', () => {
    expect(titles({ cidade: 'Goiânia' })).toEqual(['React Goiânia']);
    expect(titles({ formato: 'online' })).toEqual(['Live Python']);
    expect(titles({ formato: 'presencial' })).toEqual(['React Goiânia', 'DevOps Anápolis']);
  });
  it('quando: semana = começa nos próximos 7 dias ou está acontecendo', () => {
    expect(titles({ quando: 'semana' })).toEqual(['React Goiânia', 'Live Python']);
    expect(titles({ quando: 'mes' })).toEqual(['React Goiânia', 'Live Python', 'DevOps Anápolis']);
  });
  it('gratuito exclui pago e quem não tem produto no Hub', () => {
    expect(titles({ preco: 'gratuito' })).toEqual(['React Goiânia']);
  });
});

describe('eventCities', () => {
  it('únicas, em ordem pt-BR, sem vazias', () => {
    expect(eventCities(events)).toEqual(['Anápolis', 'Goiânia']);
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/lib/__tests__/event-filters.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar**

```ts
// src/lib/event-filters.ts
// REA-101 Etapa 4: filtros de descoberta guardados na URL (?q=&cidade=&quando=&formato=&preco=).
import { eventPriceSummary } from '@/lib/event-price';
import type { Event } from '@/lib/types';

export interface EventFilters {
  q: string;
  cidade: string;
  quando: 'todos' | 'hoje' | 'semana' | 'mes';
  formato: 'todos' | 'online' | 'presencial';
  preco: 'todos' | 'gratuito';
}

export const DEFAULT_FILTERS: EventFilters = { q: '', cidade: '', quando: 'todos', formato: 'todos', preco: 'todos' };

const pick = <T extends string>(v: string | null, allowed: readonly T[], fallback: T): T =>
  allowed.includes(v as T) ? (v as T) : fallback;

export function parseEventFilters(params: URLSearchParams): EventFilters {
  return {
    q: params.get('q')?.trim() ?? '',
    cidade: params.get('cidade')?.trim() ?? '',
    quando: pick(params.get('quando'), ['todos', 'hoje', 'semana', 'mes'] as const, 'todos'),
    formato: pick(params.get('formato'), ['todos', 'online', 'presencial'] as const, 'todos'),
    preco: pick(params.get('preco'), ['todos', 'gratuito'] as const, 'todos'),
  };
}

export function serializeEventFilters(f: EventFilters): string {
  const p = new URLSearchParams();
  (Object.keys(DEFAULT_FILTERS) as (keyof EventFilters)[]).forEach((k) => {
    if (f[k] && f[k] !== DEFAULT_FILTERS[k]) p.set(k, f[k]);
  });
  return p.toString();
}

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const DAY = 86_400_000;

function inWindow(e: Event, quando: EventFilters['quando'], now: Date): boolean {
  if (quando === 'todos') return true;
  const start = new Date(e.start_date).getTime();
  const end = new Date(e.end_date).getTime();
  const t = now.getTime();
  if (start <= t && t <= end) return true; // acontecendo agora
  const limit = quando === 'hoje' ? DAY : quando === 'semana' ? 7 * DAY : 31 * DAY;
  return start >= t && start < t + limit;
}

export function applyEventFilters(events: Event[], f: EventFilters, now: Date): Event[] {
  const q = norm(f.q);
  return events.filter((e) => {
    if (q) {
      const hay = norm([e.title, e.location?.city, ...e.communities.map((c) => c.title)].filter(Boolean).join(' '));
      if (!hay.includes(q)) return false;
    }
    if (f.cidade && e.location?.city !== f.cidade) return false;
    if (f.formato === 'online' && !e.is_online) return false;
    if (f.formato === 'presencial' && e.is_online) return false;
    if (f.preco === 'gratuito' && eventPriceSummary(e.products, now)?.kind !== 'free') return false;
    return inWindow(e, f.quando, now);
  });
}

export function eventCities(events: Event[]): string[] {
  const set = new Set(events.map((e) => e.location?.city?.trim()).filter((c): c is string => !!c));
  return [...set].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}
```

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run src/lib/__tests__/event-filters.test.ts`
Expected: PASS.

- [ ] **Step 5: Conferir o BFF e fazer o commit**

Depois de acrescentar `is_online` e `products` em `GET_EVENTS`, rode `pnpm dev` com o BFF de produção e abra a
home. A query precisa responder sem erro.
- Se `products` não vier na lista, **não** mostre o atalho "Gratuitos" e registre o caso no PR, para um card
  do BFF.
- O teste continua valendo para quando o campo vier.

```bash
git add src/lib/event-filters.ts src/lib/__tests__/event-filters.test.ts src/lib/queries.ts
git commit -m "feat(descoberta): filtros de eventos na URL — busca, cidade, quando, formato, gratuito (REA-101)"
```

### Task 4.2: Corrigir o filtro de comunidades

**Files:**
- Create: `src/lib/community-filters.ts`
- Modify: `src/components/community-grid.tsx:22-29` (tira o `{ title: { contains: 'over' } }`)
- Test: `src/lib/__tests__/community-filters.test.ts`

**Interfaces:**
- Produces: `filterCommunities(list: Community[], q: string, tags: string[]): Community[]`. As tags comparam por
  `tag.value`, que é o valor que `toggleTag` recebe em `src/app/communities/page.tsx:33`.

- [ ] **Step 1: Escrever o teste que falha**

```ts
// src/lib/__tests__/community-filters.test.ts
import { describe, expect, it } from 'vitest';

import { filterCommunities } from '@/lib/community-filters';
import type { Community } from '@/lib/types';

const c = (title: string, tags: string[], short = ''): Community =>
  ({ id: title, title, short_description: short, full_description: '', members_quantity: 0, organizers: [], events: [], tags: tags.map((v, i) => ({ id: String(i), value: v })) }) as Community;

const list = [c('Reactivando', ['react', 'frontend'], 'Comunidade de React em Goiás'), c('Python Anápolis', ['python']), c('DevOps GO', ['devops', 'cloud'])];

describe('filterCommunities', () => {
  it('sem filtro devolve tudo', () => {
    expect(filterCommunities(list, '', [])).toHaveLength(3);
  });
  it('busca no título e na descrição curta, sem acento', () => {
    expect(filterCommunities(list, 'anapolis', []).map((x) => x.title)).toEqual(['Python Anápolis']);
    expect(filterCommunities(list, 'goias', []).map((x) => x.title)).toEqual(['Reactivando']);
  });
  it('tags: a comunidade precisa ter todas as selecionadas', () => {
    expect(filterCommunities(list, '', ['devops']).map((x) => x.title)).toEqual(['DevOps GO']);
    expect(filterCommunities(list, '', ['devops', 'react'])).toEqual([]);
  });
  it('descrição em blocos (rich text) não quebra', () => {
    const rich = { ...c('Rich', []), short_description: [{ type: 'paragraph', children: [{ type: 'text', text: 'Flutter' }] }] } as never;
    expect(filterCommunities([rich], 'flutter', [])).toHaveLength(1);
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/lib/__tests__/community-filters.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar**

```ts
// src/lib/community-filters.ts
// REA-101: a busca e as tags de /communities não filtravam nada (filtro fixo 'over'); agora filtram no cliente.
import type { Community } from '@/lib/types';

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

function plain(value: unknown): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(plain).join(' ');
  if (value && typeof value === 'object') {
    const v = value as { text?: string; children?: unknown };
    return [v.text ?? '', plain(v.children)].join(' ');
  }
  return '';
}

export function filterCommunities(list: Community[], q: string, tags: string[]): Community[] {
  const query = norm(q.trim());
  return list.filter((c) => {
    if (query && !norm(`${c.title} ${plain(c.short_description)}`).includes(query)) return false;
    const values = new Set((c.tags || []).map((t) => t.value));
    return tags.every((t) => values.has(t));
  });
}
```

Em `community-grid.tsx`:
- a query passa a usar `variables: {}` (a lista inteira);
- `communities` vira `filterCommunities(data?.communities?.data || [], debouncedSearchTerm, selectedTags)`;
- `selectedTags` vem de `useFilters()`.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run src/lib/__tests__/community-filters.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/community-filters.ts src/lib/__tests__/community-filters.test.ts src/components/community-grid.tsx
git commit -m "fix(comunidades): busca e tags passam a filtrar (tira o filtro fixo 'over') (REA-101)"
```

### Task 4.3: Card de evento novo

**Files:**
- Create: `src/components/event-card.tsx`
- Modify: `src/components/events-section.tsx`, `ongoing-events-section.tsx`, `past-events-section.tsx`,
  `community-details.tsx` (o `EventCardGrid`) e `src/components/brand/marca/applications-section.tsx` (passa a
  usar o card real)
- Test: `src/components/__tests__/event-card.test.tsx`

**Interfaces:**
- Consumes: `DateBlock` (Task 3.3); `eventPriceSummary` (Task 3.1).
- Produces: `EventCard({ event, now = new Date() }: { event: Event; now?: Date })`.

- [ ] **Step 1: Escrever o teste que falha**

```tsx
// src/components/__tests__/event-card.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { EventCard } from '@/components/event-card';
import type { Event } from '@/lib/types';

const base = {
  id: '1', slug: 'react-go', title: 'React Goiânia', start_date: '2026-12-13T12:00:00Z', end_date: '2026-12-13T15:00:00Z',
  communities: [{ id: 'c', title: 'GoJS' }], talks: [], location: { city: 'Goiânia' },
} as unknown as Event;

describe('EventCard', () => {
  it('título, data, cidade, comunidade e link pelo slug', () => {
    render(<EventCard event={base} now={new Date('2026-12-01T00:00:00Z')} />);
    expect(screen.getByRole('link', { name: /React Goiânia/ })).toHaveAttribute('href', '/events/react-go');
    expect(screen.getByText('13')).toBeInTheDocument();
    expect(screen.getByText(/Goiânia/)).toBeInTheDocument();
    expect(screen.getByText('por GoJS')).toBeInTheDocument();
    expect(screen.getByText('Presencial')).toBeInTheDocument();
  });
  it('selos Online e Gratuito', () => {
    const free = [{ enabled: true, name: 'I', batches: [{ batch_number: 1, value: 0, enabled: true, half_price_eligible: false, valid_from: '2026-11-01T00:00:00Z', valid_until: '2026-12-31T00:00:00Z' }] }];
    render(<EventCard event={{ ...base, is_online: true, products: free } as Event} now={new Date('2026-12-01T00:00:00Z')} />);
    expect(screen.getByText('Online')).toBeInTheDocument();
    expect(screen.getByText('Gratuito')).toHaveClass('bg-highlight');
  });
  it('"N vão" só com o campo e a partir de 10', () => {
    render(<EventCard event={{ ...base, signups_count: 12 } as Event} />);
    expect(screen.getByText('12 vão')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/components/__tests__/event-card.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implementar**

```tsx
// src/components/event-card.tsx
import Image from 'next/image';
import Link from 'next/link';

import { DateBlock } from '@/components/event/date-block';
import { GoingCount } from '@/components/event/going-count';
import { eventPriceSummary } from '@/lib/event-price';
import type { Event } from '@/lib/types';

const time = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit' });

export function EventCard({ event, now = new Date() }: { event: Event; now?: Date }) {
  const price = eventPriceSummary(event.products, now);
  const href = `/events/${event.slug ?? event.documentId ?? event.id}`;
  return (
    <Link href={href} className="group block overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/40">
      <div className="relative aspect-[4/3] bg-muted">
        {event.images?.[0] && <Image src={event.images[0]} alt="" fill className="object-cover" sizes="(min-width: 1024px) 33vw, 100vw" />}
        <DateBlock start={event.start_date} className="absolute bottom-3 left-3" />
      </div>
      <div className="space-y-2 p-4">
        <div className="flex flex-wrap gap-1.5 text-xs font-medium">
          <span className="rounded-full bg-secondary px-2 py-0.5 text-secondary-foreground">{event.is_online ? 'Online' : 'Presencial'}</span>
          {price?.kind === 'free' && <span className="rounded-full bg-highlight px-2 py-0.5 text-highlight-foreground">Gratuito</span>}
        </div>
        <h3 className="font-display text-lg font-semibold leading-snug">{event.title}</h3>
        <p className="text-sm text-muted-foreground">
          {time.format(new Date(event.start_date))}
          {event.location?.city ? ` · ${event.location.city}` : ''}
        </p>
        {event.communities?.[0] && <p className="text-sm">por {event.communities[0].title}</p>}
        <GoingCount count={event.signups_count} />
      </div>
    </Link>
  );
}
```

> O teste busca o link por nome (`/React Goiânia/`). Como o card inteiro é um link, o nome acessível inclui todo
> o texto do card, e o regex cobre isso.

As três seções de eventos e o `EventCardGrid` da comunidade passam a renderizar `<EventCard>`.

Na `applications-section.tsx` da `/marca`, o card de exemplo vira um `<EventCard event={EXAMPLE_EVENT} />`. O
`EXAMPLE_EVENT` é uma constante no mesmo arquivo, com o comentário `// exemplo fictício`. O botão e a barra de
exemplo viram `<SignupBar variant="aside" …/>`, que traz o "Quero ir". Rode `pnpm vitest run src/app/marca` e
ajuste o teste da `/marca`, que conta 2 botões "Quero ir": agora são 2 **links** com esse nome.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/event-card.tsx src/components/__tests__/event-card.test.tsx src/components/*events-section.tsx src/components/community-details.tsx src/components/brand/marca src/app/marca
git commit -m "feat(descoberta): card de evento novo com data, formato, gratuito e quem vai (REA-101)"
```

### Task 4.4: Home e `/events` com busca, cidade e atalhos

**Files:**
- Create: `src/components/discovery/discovery-bar.tsx`, `src/hooks/use-event-filters.ts`
- Modify: `src/app/page.tsx` (topo e ordem das seções), `src/app/events/page.tsx`
- Delete: `src/components/hero-section.tsx`, `src/components/search-and-filters.tsx`,
  `src/components/event-registration-form.tsx` (confirme com o `grep` que não há imports)
- Test: `src/components/discovery/__tests__/discovery-bar.test.tsx`

**Interfaces:**
- Consumes: `parseEventFilters`, `serializeEventFilters`, `applyEventFilters`, `eventCities` e `DEFAULT_FILTERS`
  (Task 4.1); `EventCard` (Task 4.3).
- Produces:
  - `useEventFilters(): [EventFilters, (patch: Partial<EventFilters>) => void]`, que lê e escreve a URL com
    `useSearchParams` e `router.replace(?…, { scroll: false })`;
  - `DiscoveryBar({ cities, value, onChange })`.

- [ ] **Step 1: Escrever o teste que falha**

```tsx
// src/components/discovery/__tests__/discovery-bar.test.tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DiscoveryBar } from '@/components/discovery/discovery-bar';
import { DEFAULT_FILTERS } from '@/lib/event-filters';

describe('DiscoveryBar', () => {
  it('atalhos alternam e chamam onChange com o patch', () => {
    const onChange = vi.fn();
    render(<DiscoveryBar cities={['Anápolis', 'Goiânia']} value={DEFAULT_FILTERS} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Esta semana' }));
    expect(onChange).toHaveBeenCalledWith({ quando: 'semana' });
    fireEvent.click(screen.getByRole('button', { name: 'Gratuitos' }));
    expect(onChange).toHaveBeenCalledWith({ preco: 'gratuito' });
  });
  it('atalho ativo fica marcado e desliga no segundo clique', () => {
    const onChange = vi.fn();
    render(<DiscoveryBar cities={[]} value={{ ...DEFAULT_FILTERS, formato: 'online' }} onChange={onChange} />);
    const online = screen.getByRole('button', { name: 'Online' });
    expect(online).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(online);
    expect(onChange).toHaveBeenCalledWith({ formato: 'todos' });
  });
  it('busca tem rótulo acessível', () => {
    render(<DiscoveryBar cities={[]} value={DEFAULT_FILTERS} onChange={vi.fn()} />);
    expect(screen.getByRole('searchbox', { name: 'Buscar eventos, comunidades ou cidades' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/components/discovery/__tests__/discovery-bar.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implementar**

```tsx
// src/components/discovery/discovery-bar.tsx
'use client';

import { Search } from 'lucide-react';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { EventFilters } from '@/lib/event-filters';
import { cn } from '@/lib/utils';

const CHIPS: { label: string; key: keyof EventFilters; on: string; off: string }[] = [
  { label: 'Esta semana', key: 'quando', on: 'semana', off: 'todos' },
  { label: 'Gratuitos', key: 'preco', on: 'gratuito', off: 'todos' },
  { label: 'Online', key: 'formato', on: 'online', off: 'todos' },
  { label: 'Presencial', key: 'formato', on: 'presencial', off: 'todos' },
];

export function DiscoveryBar({
  cities, value, onChange,
}: {
  cities: string[]; value: EventFilters; onChange: (patch: Partial<EventFilters>) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Buscar eventos, comunidades ou cidades</span>
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            aria-label="Buscar eventos, comunidades ou cidades"
            value={value.q}
            onChange={(e) => onChange({ q: e.target.value })}
            placeholder="Buscar eventos, comunidades ou cidades"
            className="h-12 w-full rounded-full border border-input bg-background pl-11 pr-4 text-base"
          />
        </label>
        <Select value={value.cidade || 'todas'} onValueChange={(v) => onChange({ cidade: v === 'todas' ? '' : v })}>
          <SelectTrigger className="h-12 rounded-full sm:w-56" aria-label="Cidade">
            <SelectValue placeholder="Todas as cidades" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas as cidades</SelectItem>
            {cities.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-wrap gap-2">
        {CHIPS.map((chip) => {
          const active = value[chip.key] === chip.on;
          return (
            <button
              key={chip.label}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ [chip.key]: active ? chip.off : chip.on } as Partial<EventFilters>)}
              className={cn(
                'h-9 rounded-full border px-4 text-sm font-medium',
                active ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:bg-secondary',
              )}
            >
              {chip.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
```

```ts
// src/hooks/use-event-filters.ts
'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';

import { type EventFilters, parseEventFilters, serializeEventFilters } from '@/lib/event-filters';

export function useEventFilters(): [EventFilters, (patch: Partial<EventFilters>) => void] {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const filters = useMemo(() => parseEventFilters(new URLSearchParams(params.toString())), [params]);
  const update = useCallback(
    (patch: Partial<EventFilters>) => {
      const qs = serializeEventFilters({ ...filters, ...patch });
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [filters, pathname, router],
  );
  return [filters, update];
}
```

> `useSearchParams` exige um `<Suspense>` em volta, no App Router. Envolva o conteúdo filtrado da home e de
> `/events` num `<Suspense fallback={<EventsSectionSkeleton />}>`. Os skeletons já existem.

**Na home** (`src/app/page.tsx`):
- **Topo:** o título da Task 1.8, o slogan e o `DiscoveryBar`.
- **Com filtro ativo** (`serializeEventFilters(f) !== ''`): uma grade de `EventCard` com o resultado de
  `applyEventFilters` e o contador "N eventos". Sem resultado, mostre o vazio no tom de voz: "Não achamos eventos
  {em <cidade>} {esta semana}. Veja os online.", com um botão que aplica `formato: 'online'`.
- **Sem filtro, nesta ordem:**
  1. "Acontecendo agora";
  2. "Próximos eventos", dividido em "Esta semana" e "Mais adiante";
  3. "Comunidades em destaque" (as 6 primeiras, com "Ver todas" → `/communities`);
  4. "Eventos passados" (6, com "Ver todos" → `/events#passados`).
- **Busca antiga:** o `searchTerm` global do `FilterContext` deixa de ser usado na home. Ele continua em
  `/communities`.

**Em `/events`:**
- o mesmo `DiscoveryBar`;
- a grade com "Carregar mais" de 12 em 12 (`useState(12)`);
- os passados embaixo, com `id="passados"`.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run && pnpm build`
Expected: PASS, sem erro de `useSearchParams should be wrapped in a suspense boundary`.

- [ ] **Step 5: Commit**

```bash
git add -A src
git commit -m "feat(descoberta): home e /events com busca, cidade e atalhos na URL; remove componentes mortos (REA-101)"
```

### Task 4.5: Navegação global

**Files:**
- Create: `src/components/site-header.tsx`
- Modify: `src/components/navigation.tsx` (barra inferior: só celular, com rótulos), `src/app/layout.tsx`
  (`<SiteHeader />` dentro do `PublicOnly`)
- Test: `src/components/__tests__/navigation-labels.test.tsx`

**Interfaces:**
- Consumes: `HubLogo`; `useAuth`; o `AuthModal` existente para "Entrar".
- Produces: `SiteHeader()`, que no desktop (≥ `lg`) mostra o logo, a busca (um link para `/events`, com o foco na
  busca), os links Eventos, Comunidades e Sobre, e "Entrar" ou o avatar com Perfil, Inscrições (Etapa 6), as
  opções de admin e Sair.

- [ ] **Step 1: Escrever o teste que falha**

```tsx
// src/components/__tests__/navigation-labels.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ usePathname: () => '/', useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/hooks/use-auth', () => ({ useAuth: () => ({ user: null, isAuthenticated: false, logout: vi.fn() }) }));

import { Navigation } from '@/components/navigation';
import { SiteHeader } from '@/components/site-header';

describe('navegação', () => {
  it('barra inferior: só no celular e com rótulos visíveis', () => {
    const { container } = render(<Navigation />);
    expect(container.querySelector('nav')).toHaveClass('lg:hidden');
    for (const label of ['Início', 'Eventos', 'Comunidades', 'Entrar']) {
      expect(screen.getByText(label)).toBeVisible();
    }
  });
  it('cabeçalho: só no desktop, com logo e links', () => {
    const { container } = render(<SiteHeader />);
    expect(container.querySelector('header')).toHaveClass('hidden', 'lg:block');
    expect(screen.getByRole('img', { name: 'Hub Community' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Eventos' })).toHaveAttribute('href', '/events');
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/components/__tests__/navigation-labels.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implementar**

`site-header.tsx`:
- `<header className="sticky top-0 z-40 hidden border-b border-border bg-background/90 backdrop-blur lg:block">`
  com o `HubLogo` como link para `/`;
- um botão de busca, que é um link para `/events` com o ícone `Search` e o texto "Buscar";
- os links "Eventos", "Comunidades" e "Sobre";
- à direita, "Entrar", que abre o `AuthModal` como a navegação faz hoje, ou o `DropdownMenu` do avatar;
- **o menu do avatar é o mesmo de hoje:** extraia-o de `navigation.tsx` para `src/components/user-menu.tsx` e use
  nos dois lugares.

`navigation.tsx`:
- a barra fica `lg:hidden`;
- cada item ganha um rótulo `text-[11px]` abaixo do ícone. **Exceção** à regra de 13 px: é o rótulo da tab bar,
  com ícone. Deixe um comentário no código;
- itens: Início, Eventos, Comunidades, Inscrições (logado, na Etapa 6) e Perfil ou Entrar;
- o ponto vermelho de telefone faltando continua.

`globals.css`: o `pb-24` do `body` passa a ser `pb-24 lg:pb-0`.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run && pnpm build`
Expected: PASS.

- [ ] **Step 5: Capturas, PR**

- Capture a home (com e sem filtro), `/events`, `/communities` (buscando) e a navegação logada e deslogada em
  `docs/screenshots/REA-101/etapa-4/`, nas 4 combinações.
- Rode `pnpm test && pnpm build`.
- PR `feat(descoberta): Etapa 4 — home, descoberta e navegação global (REA-101)`. **Sem merge.**

---

# Etapa 5 — Página da comunidade

Branch `REA-101-etapa-5-comunidade`.

### Task 5.1: Rótulo honesto do botão de participar

**Files:**
- Create: `src/lib/community-link.ts`
- Test: `src/lib/__tests__/community-link.test.ts`

**Interfaces:**
- Produces: `joinLabel(url: string | undefined): string | null`.

- [ ] **Step 1: Escrever o teste que falha**

```ts
// src/lib/__tests__/community-link.test.ts
import { describe, expect, it } from 'vitest';

import { joinLabel } from '@/lib/community-link';

describe('joinLabel', () => {
  it.each([
    ['https://chat.whatsapp.com/abc', 'Entrar no grupo do WhatsApp'],
    ['https://wa.me/5562999999999', 'Entrar no grupo do WhatsApp'],
    ['https://t.me/grupo', 'Entrar no grupo do Telegram'],
    ['https://discord.gg/xyz', 'Entrar no Discord'],
    ['https://reactivando.io', 'Acessar a comunidade'],
  ])('%s → %s', (url, label) => {
    expect(joinLabel(url)).toBe(label);
  });
  it('sem link: null (o botão some)', () => {
    expect(joinLabel(undefined)).toBeNull();
    expect(joinLabel('')).toBeNull();
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/lib/__tests__/community-link.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar**

```ts
// src/lib/community-link.ts
// REA-101: "Participar da comunidade" só abria um link externo; o botão diz para onde leva.
export function joinLabel(url: string | undefined): string | null {
  if (!url) return null;
  let host = '';
  try {
    host = new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'Acessar a comunidade';
  }
  if (host === 'chat.whatsapp.com' || host === 'wa.me' || host.endsWith('whatsapp.com')) return 'Entrar no grupo do WhatsApp';
  if (host === 't.me' || host.endsWith('telegram.org') || host.endsWith('telegram.me')) return 'Entrar no grupo do Telegram';
  if (host === 'discord.gg' || host.endsWith('discord.com')) return 'Entrar no Discord';
  return 'Acessar a comunidade';
}
```

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run src/lib/__tests__/community-link.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/community-link.ts src/lib/__tests__/community-link.test.ts
git commit -m "feat(comunidade): botão de participar diz para onde leva (REA-101)"
```

### Task 5.2: Reorganizar a página da comunidade

**Files:**
- Create: `src/components/community/next-event-highlight.tsx`
- Modify: `src/components/community-details.tsx` (ordem das seções, topo, botão)
- Test: `src/components/community/__tests__/community-page.test.tsx`

**Interfaces:**
- Consumes: `joinLabel` (Task 5.1); `EventCard` (Task 4.3); `SignupBar` (Task 3.4); `ShareMenu` (Task 3.2).
- Produces: `NextEventHighlight({ event })`, com o card grande e o botão "Quero ir".

- [ ] **Step 1: Escrever o teste que falha**

O teste renderiza `CommunityDetails` com um `MockedProvider` do Apollo, seguindo o padrão dos testes que já
existem em `src/components/__tests__/`. A comunidade de teste tem 2 eventos futuros, 1 passado e o link
`https://chat.whatsapp.com/x`.

```tsx
// src/components/community/__tests__/community-page.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { NextEventHighlight } from '@/components/community/next-event-highlight';
import type { Event } from '@/lib/types';

const ev = { id: '1', slug: 'a', title: 'Próximo encontro', start_date: '2099-01-10T12:00:00Z', end_date: '2099-01-10T15:00:00Z', communities: [], talks: [] } as unknown as Event;

describe('NextEventHighlight', () => {
  it('destaca o próximo evento com botão de inscrição', () => {
    render(<NextEventHighlight event={ev} />);
    expect(screen.getByText('Próximo encontro')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Quero ir' })).toHaveAttribute('href', '/events/a/signup');
  });
});
```

Num segundo arquivo, `community-details-order.test.tsx`, com o `MockedProvider`, confira:
- a ordem dos títulos `h2`: "Próximo evento", "Próximos eventos", "Sobre", "Eventos realizados";
- que o botão se chama "Entrar no grupo do WhatsApp".

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/components/community`
Expected: FAIL.

- [ ] **Step 3: Implementar**

`next-event-highlight.tsx`:
- um `article` com a capa grande (`aspect-[16/9]`), o `DateBlock`, o título em `font-display text-2xl`, a data e
  o local;
- um link "Quero ir" (`buttonVariants()` + `rounded-full`) para `/events/<slug>/signup`.

`community-details.tsx`:
- **Topo:** a capa, o nome em `font-display`, a cidade (a cidade do próximo evento presencial, se houver), "N
  membros · M eventos", os organizadores com avatar, o botão com `joinLabel(links[0]?.url)` (mantém o pedido de
  login antes de abrir, como hoje) e o `ShareMenu`.
- **Seções, nesta ordem:**
  1. Próximo evento (`NextEventHighlight`);
  2. Próximos eventos (os demais, com `EventCard`);
  3. Sobre (descrição e redes);
  4. Eventos realizados.
- **Eventos realizados:** `EventCard` e, quando as palestras do evento tiverem `slides_url` ou `video_url`, os
  links "Slides" e "Gravação".
  - Antes de usar esses campos, confira se eles existem em `Talk` (`src/lib/types.ts`). Se não existirem, a
    linha fica de fora e o caso vai para o PR como dependência.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run && pnpm build`
Expected: PASS.

- [ ] **Step 5: Capturas, PR**

- Capture uma comunidade com e sem próximo evento em `docs/screenshots/REA-101/etapa-5/`, nas 4 combinações.
- Rode `pnpm test && pnpm build`.
- PR `feat(comunidade): Etapa 5 — página da comunidade (REA-101)`. **Sem merge.**

---

# Etapa 6 — Perfil e "Minhas inscrições"

Branch `REA-101-etapa-6-inscricoes`. **Depende do card do BFF `mySignups`**, que precisa trazer o `code` da
inscrição e o código do certificado. Antes de começar, confirme no BFF que a query existe. Sem ela, faça só a
Task 6.1 e a Task 6.2 com a rota marcada "Em breve", fora da navegação.

### Task 6.1: Agrupar as inscrições do usuário

**Files:**
- Create: `src/lib/my-signups.ts`
- Modify: `src/lib/queries.ts` (`MY_SIGNUPS`: acrescentar `code`, `certificate_code` e `event { images is_online location { city } }`,
  conforme o schema que o BFF entregar)
- Test: `src/lib/__tests__/my-signups.test.ts`

**Interfaces:**
- Produces:
  - `interface MySignup { id: string; code?: string | null; product_name?: string | null; payment_status?: string | null; holds_place?: boolean | null; certificate_code?: string | null; event: { id: string; slug?: string | null; title: string; start_date: string; end_date: string; images?: string[] | null } }`;
  - `groupMySignups(list: MySignup[], now: Date): { upcoming: MySignup[]; past: MySignup[]; pending: MySignup[] }`.

- [ ] **Step 1: Escrever o teste que falha**

```ts
// src/lib/__tests__/my-signups.test.ts
import { describe, expect, it } from 'vitest';

import { groupMySignups, type MySignup } from '@/lib/my-signups';

const now = new Date('2026-12-07T12:00:00Z');
const s = (id: string, start: string, end: string, o: Partial<MySignup> = {}): MySignup => ({
  id, payment_status: null, holds_place: true, event: { id: `e${id}`, title: `Evento ${id}`, start_date: start, end_date: end }, ...o,
});

describe('groupMySignups', () => {
  const list = [
    s('futuro-tarde', '2026-12-20T12:00:00Z', '2026-12-20T15:00:00Z'),
    s('futuro-cedo', '2026-12-10T12:00:00Z', '2026-12-10T15:00:00Z'),
    s('agora', '2026-12-07T10:00:00Z', '2026-12-07T18:00:00Z'),
    s('passado', '2026-11-01T12:00:00Z', '2026-11-01T15:00:00Z'),
    s('pix', '2026-12-15T12:00:00Z', '2026-12-15T15:00:00Z', { payment_status: 'PENDING', holds_place: false }),
  ];
  const g = groupMySignups(list, now);

  it('próximas: acontecendo agora e futuras, da mais próxima para a mais distante', () => {
    expect(g.upcoming.map((x) => x.id)).toEqual(['agora', 'futuro-cedo', 'futuro-tarde']);
  });
  it('passadas: da mais recente para a mais antiga', () => {
    expect(g.past.map((x) => x.id)).toEqual(['passado']);
  });
  it('pagamento pendente sai das próximas e vai para pendentes', () => {
    expect(g.pending.map((x) => x.id)).toEqual(['pix']);
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/lib/__tests__/my-signups.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar**

```ts
// src/lib/my-signups.ts
// REA-101 Etapa 6: o perfil mostrava a agenda salva, não as inscrições.
export interface MySignup {
  id: string;
  code?: string | null;
  product_name?: string | null;
  payment_status?: string | null;
  holds_place?: boolean | null;
  certificate_code?: string | null;
  event: { id: string; slug?: string | null; title: string; start_date: string; end_date: string; images?: string[] | null };
}

const PENDING = new Set(['PENDING', 'WAITING_PAYMENT', 'pending']);

export function groupMySignups(list: MySignup[], now: Date) {
  const t = now.getTime();
  const start = (x: MySignup) => new Date(x.event.start_date).getTime();
  const end = (x: MySignup) => new Date(x.event.end_date).getTime();
  const pending = list.filter((x) => PENDING.has(String(x.payment_status)) && x.holds_place === false && end(x) >= t);
  const rest = list.filter((x) => !pending.includes(x));
  return {
    upcoming: rest.filter((x) => end(x) >= t).sort((a, b) => start(a) - start(b)),
    past: rest.filter((x) => end(x) < t).sort((a, b) => start(b) - start(a)),
    pending: pending.sort((a, b) => start(a) - start(b)),
  };
}
```

O conjunto `PENDING` precisa conter os nomes **reais** do `payment_status`. Confira em
`src/lib/payment-status.ts`, que já existe, e use as constantes de lá em vez dos literais acima.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run src/lib/__tests__/my-signups.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/my-signups.ts src/lib/__tests__/my-signups.test.ts src/lib/queries.ts
git commit -m "feat(inscricoes): agrupa minhas inscrições em próximas, passadas e pendentes (REA-101)"
```

### Task 6.2: Página `/minhas-inscricoes` e atalhos

**Files:**
- Create: `src/app/minhas-inscricoes/page.tsx`, `src/components/my-signups/signup-row.tsx`
- Modify: `src/app/profile/page.tsx` ("Meus Eventos" vira "Agenda salva" e o atalho "Minhas inscrições (N)" fica
  no topo); `src/components/navigation.tsx` e `src/components/user-menu.tsx` (item "Inscrições")
- Test: `src/components/my-signups/__tests__/signup-row.test.tsx`

**Interfaces:**
- Consumes: `groupMySignups` e `MySignup` (Task 6.1); `MY_SIGNUPS`; o `SignupTicketQr` existente
  (`src/components/signup-ticket-qr.tsx`); o `AddToCalendarButton` existente.
- Produces: `SignupRow({ signup, past }: { signup: MySignup; past: boolean })`.

- [ ] **Step 1: Escrever o teste que falha**

```tsx
// src/components/my-signups/__tests__/signup-row.test.tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SignupRow } from '@/components/my-signups/signup-row';
import type { MySignup } from '@/lib/my-signups';

const signup: MySignup = {
  id: '1', code: 'ABC123', product_name: 'Ingresso', payment_status: 'CONFIRMED', holds_place: true, certificate_code: null,
  event: { id: 'e', slug: 'react-go', title: 'React Goiânia', start_date: '2099-01-10T12:00:00Z', end_date: '2099-01-10T15:00:00Z' },
};

describe('SignupRow', () => {
  it('próxima: QR, agenda e arte; sem certificado', () => {
    render(<SignupRow signup={signup} past={false} />);
    expect(screen.getByRole('link', { name: 'React Goiânia' })).toHaveAttribute('href', '/events/react-go');
    fireEvent.click(screen.getByRole('button', { name: 'Ver QR' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Gerar arte' })).toHaveAttribute('href', '/events/react-go/arte');
    expect(screen.queryByRole('link', { name: 'Certificado' })).toBeNull();
  });
  it('passada com certificado: link do certificado, sem QR', () => {
    render(<SignupRow signup={{ ...signup, certificate_code: 'CERT9' }} past />);
    expect(screen.getByRole('link', { name: 'Certificado' })).toHaveAttribute('href', '/certificado/CERT9');
    expect(screen.queryByRole('button', { name: 'Ver QR' })).toBeNull();
  });
});
```

Antes de escrever o `href` do certificado, confirme a rota pública por código em `src/app/certificado/`. O teste
acima supõe `/certificado/[code]`; se a rota for outra, ajuste o teste **e** o componente.

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm vitest run src/components/my-signups`
Expected: FAIL.

- [ ] **Step 3: Implementar**

`signup-row.tsx`:
- um `article` com a miniatura, o título (link para o evento), a data, o `product_name` e um selo de status
  ("Confirmada" em `bg-secondary`; "Pagamento pendente" em `bg-highlight text-highlight-foreground`);
- se não for passada:
  - o botão "Ver QR", que abre um `Dialog` com `<SignupTicketQr code={signup.code} />` (confira a prop exata do
    componente existente);
  - o `AddToCalendarButton`;
  - o link "Gerar arte" para `/events/<slug>/arte`;
- se for passada e tiver `certificate_code`, o link "Certificado".

`page.tsx`:
- é um componente cliente que exige login: sem login, abre o `AuthModal` como as rotas protegidas fazem hoje;
- usa `useQuery(MY_SIGNUPS)` e `groupMySignups`;
- tem as `Tabs` "Próximas", "Passadas" e "Pagamentos pendentes" (esta só aparece se houver alguma);
- vazio no tom de voz: "Você ainda não tem inscrições. Que tal começar por aqui?", com um link para `/events`;
- enquanto carrega, um skeleton com o formato das linhas;
- erro: `LoadError what="suas inscrições"`.

Perfil:
- no topo, o atalho `Minhas inscrições (N)`, com N = `upcoming.length`;
- "Meus Eventos" vira "Agenda salva" e desce.

Navegação:
- "Inscrições" entra na barra inferior, só logado, entre Comunidades e Perfil;
- entra também no menu do avatar.

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm vitest run && pnpm build`
Expected: PASS.

- [ ] **Step 5: Capturas, PR**

- Capture `/minhas-inscricoes` (as três abas e o vazio) e o perfil em `docs/screenshots/REA-101/etapa-6/`, nas 4
  combinações.
- Rode `pnpm test && pnpm build`.
- PR `feat(inscricoes): Etapa 6 — Minhas inscrições e perfil (REA-101)`. **Sem merge.**

---

## Cobertura da spec

| Spec | Task |
|---|---|
| §4.1 slogan e título | 1.3 (descrição), 1.8 (título) |
| §4.2 símbolo, ícone claro e escuro | 1.4 |
| §4.3 logotipo, área de proteção, mínimo, "não pode" | 1.4, 1.5, 2.2 (protecao, usos) |
| §4.4 paleta / §5.1 tokens / §5.2 contraste nos dois temas | 1.1, 1.2, 2.1 |
| §4.5 tipografia | 1.2, 1.3, 2.2 |
| §4.6 tom de voz | 1.8, 2.2, 3.1, 4.4, 6.2 |
| §4.7 componentes-chave | 3.3, 3.4, 4.3 |
| §5.3 `.light`, migração, `theme-color` | 1.2, 1.3, 1.7 |
| §6 assets claro, escuro e mono, favicon adaptável, manifest, `HubLogo` | 1.4, 1.5, 1.6 |
| §7 `/marca` nos dois temas | 2.1, 2.2, 2.3 |
| §8 Etapas 1 a 6 | Etapas 1 a 6 deste plano |
| §9 testes e capturas nos 4 cenários | todas as tasks; 1.9, 2.3, 3.5, 4.5, 5.2, 6.2 |
| §10 riscos | Review Focus |

## Depois deste plano (fora do escopo, spec §8)

Cards a abrir depois da aprovação:
- **BFF:** `signups_count` público;
- **BFF:** `mySignups` com `code` e `certificate_code`;
- **BFF:** e-mails com a marca nova;
- **Backend e BFF:** seguir comunidade.
