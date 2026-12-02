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
