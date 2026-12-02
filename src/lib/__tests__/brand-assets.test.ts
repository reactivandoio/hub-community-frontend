// src/lib/__tests__/brand-assets.test.ts
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { inflateSync } from 'node:zlib';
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

  it('apple-icon é full-bleed: nenhum pixel transparente (iOS preenche alfa com preto)', () => {
    const buf = readFileSync(path.resolve(__dirname, '../../app/apple-icon.png'));
    const { width, height, alpha } = decodeAlpha(buf);
    expect([width, height]).toEqual([180, 180]);
    expect(alpha.length).toBe(180 * 180);
    expect(alpha.every((a) => a === 255)).toBe(true);
  });
});

/** Decodifica um PNG 8 bits RGB/RGBA (não entrelaçado) e devolve o alfa de cada pixel (255 se RGB). */
function decodeAlpha(buf: Buffer) {
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const colorType = buf[25];
  expect(buf[24], 'profundidade').toBe(8);
  expect([2, 6]).toContain(colorType);
  const bpp = colorType === 6 ? 4 : 3;
  const idat: Buffer[] = [];
  for (let o = 8; o < buf.length; ) {
    const len = buf.readUInt32BE(o);
    if (buf.subarray(o + 4, o + 8).toString() === 'IDAT') idat.push(buf.subarray(o + 8, o + 8 + len));
    o += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const px = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x];
      const a = x >= bpp ? px[y * stride + x - bpp] : 0;
      const b = y > 0 ? px[(y - 1) * stride + x] : 0;
      const c = x >= bpp && y > 0 ? px[(y - 1) * stride + x - bpp] : 0;
      const p = a + b - c;
      const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const paeth = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      px[y * stride + x] = (v + [0, a, b, (a + b) >> 1, paeth][f]) & 255;
    }
  }
  const alpha: number[] = [];
  for (let i = 0; i < width * height; i++) alpha.push(bpp === 4 ? px[i * 4 + 3] : 255);
  return { width, height, alpha };
}
