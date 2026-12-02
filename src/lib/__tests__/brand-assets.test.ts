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

  it('ícones e metadados do app existem', () => {
    const root = path.resolve(__dirname, '../..');
    expect(existsSync(path.join(root, 'app/icon.svg'))).toBe(true);
    expect(existsSync(path.join(root, 'app/apple-icon.png'))).toBe(true);
    const og = '/brand/escuro/hub-og-padrao-escuro-1200x630.png';
    expect(existsSync(pub(og))).toBe(true);
  });
});
