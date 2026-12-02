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

  it('sem text/fill/stroke-secondary (Névoa não tem contraste como cor de texto)', () => {
    const offenders = all.filter((f) => /\b(text|fill|stroke)-secondary(?![-\w])/.test(readFileSync(f, 'utf8')));
    expect(offenders.map((f) => path.relative(SRC, f))).toEqual([]);
  });
});
