// src/lib/__tests__/brand.test.ts
import { describe, expect, it } from 'vitest';

import {
  BRAND_COLORS,
  CONTRAST_PAIRS,
  THEME_TOKENS,
  contrastRatio,
  hexToRgb,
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

describe('hexToRgb', () => {
  it('converte HEX em rgb', () => {
    expect(hexToRgb('#00875A')).toEqual([0, 135, 90]);
    expect(hexToRgb('#ffb800')).toEqual([255, 184, 0]);
  });
  it('rejeita HEX inválido', () => {
    expect(() => hexToRgb('00875A')).toThrow();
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
