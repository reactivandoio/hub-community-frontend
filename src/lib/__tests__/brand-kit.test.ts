import { readFileSync } from 'node:fs';
import path from 'node:path';

import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';

import { BRAND_COLORS, THEME_TOKENS, TOKEN_NAMES, hslToHex } from '@/lib/brand';

const zipPath = path.resolve(__dirname, '../../../public/brand/hub-community-marca.zip');

async function kit() {
  return JSZip.loadAsync(readFileSync(zipPath));
}

describe('kit da marca (.zip)', () => {
  it('hub-cores.json traz as cores e os tokens dos dois temas com nome, HEX, RGB e HSL', async () => {
    const zip = await kit();
    const json = JSON.parse(await zip.file('hub-cores.json')!.async('string'));
    expect(json.cores.map((c: { hex: string }) => c.hex)).toEqual(BRAND_COLORS.map((c) => c.hex));
    for (const [key, theme] of [['claro', 'light'], ['escuro', 'dark']] as const) {
      const tokens = json.temas[key] as { name: string; hex: string; rgb: string; hsl: string }[];
      for (const name of TOKEN_NAMES) {
        const t = tokens.find((x) => x.name === `--${name}`);
        expect(t, `${key} --${name}`).toBeDefined();
        expect(t!.hsl).toBe(THEME_TOKENS[theme][name]);
        expect(t!.hex.toLowerCase()).toBe(hslToHex(THEME_TOKENS[theme][name]).toLowerCase());
        expect(t!.rgb).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
      }
    }
  });

  it('hub-cores.css não vaza variáveis internas do app', async () => {
    const zip = await kit();
    const css = await zip.file('hub-cores.css')!.async('string');
    expect(css).not.toContain('--admin-header-height');
    expect(css).toContain('--primary-text');
    expect(css).toContain('.dark');
  });
});
