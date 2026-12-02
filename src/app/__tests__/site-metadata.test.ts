import { afterEach, describe, expect, it, vi } from 'vitest';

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

  it('tem metadataBase, manifest e appleWebApp', () => {
    expect(mod.metadata.metadataBase).toBeInstanceOf(URL);
    expect(mod.metadata.manifest).toBe('/manifest.json');
    expect(mod.metadata.appleWebApp).toBeTruthy();
  });

  describe('resolveSiteUrl', () => {
    afterEach(() => vi.unstubAllEnvs());

    it('sem env, cai em https://hubcommunity.io', () => {
      vi.stubEnv('NEXT_PUBLIC_SITE_URL', '');
      expect(mod.resolveSiteUrl().origin).toBe('https://hubcommunity.io');
    });

    it('env sem esquema não derruba o layout: usa o fallback', () => {
      vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'hubcommunity.io');
      expect(mod.resolveSiteUrl().origin).toBe('https://hubcommunity.io');
    });

    it('env válida é respeitada', () => {
      vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://staging.hubcommunity.io');
      expect(mod.resolveSiteUrl().origin).toBe('https://staging.hubcommunity.io');
    });
  });
});
