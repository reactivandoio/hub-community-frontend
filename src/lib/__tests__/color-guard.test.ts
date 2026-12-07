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

// REA-101 Etapa 7: the remaining public screens (and two staff screens) moved to the brand tokens.
// They must not drift back to the old palette or to washed-out text.
describe('guarda de cores: telas da Etapa 7 (REA-101)', () => {
  const ETAPA_7 = [
    'components/talk-details.tsx',
    'components/talk-card.tsx',
    'components/user-profile-details.tsx',
    'components/cookie-settings-modal.tsx',
    'components/event-details.tsx',
    'app/not-found.tsx',
    'app/about/page.tsx',
    'app/profile/page.tsx',
    'app/vencedores/page.tsx',
    'app/checkin/[eventSlug]/page.tsx',
    'app/badge-printer/live/[eventSlug]/page.tsx',
    'app/badge-printer/event/[eventSlug]/page.tsx',
  ];
  const read = (rel: string) => readFileSync(path.join(SRC, rel), 'utf8');

  it.each(ETAPA_7)('%s: sem blue-, rose-, indigo-, purple-, violet- ou emerald-', (rel) => {
    expect(read(rel).match(/\b(blue|rose|indigo|purple|violet|emerald)-\d{2,3}\b/g) ?? []).toEqual([]);
  });

  it.each(ETAPA_7)('%s: texto secundário e ícones da marca sem transparência (AA)', (rel) => {
    expect(read(rel).match(/\b(text-muted-foreground|text-primary-text)\/\d+/g) ?? []).toEqual([]);
  });

  it.each(['app/profile/page.tsx', 'components/user-profile-details.tsx'])(
    '%s: o topo do perfil não usa preto chapado nem branco solto',
    (rel) => {
      expect(read(rel)).not.toMatch(/\bbg-black\b/);
      expect(read(rel).match(/\b[\w-]+-white\/\d+/g) ?? []).toEqual([]);
    },
  );

  it('o crachá por evento não mostra a mensagem crua do erro', () => {
    expect(read('app/badge-printer/event/[eventSlug]/page.tsx')).not.toMatch(/error\.message/);
  });
});
