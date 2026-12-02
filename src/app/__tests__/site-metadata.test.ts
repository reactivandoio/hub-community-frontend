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

  it('tem metadataBase, manifest e appleWebApp', () => {
    expect(mod.metadata.metadataBase).toBeInstanceOf(URL);
    expect(mod.metadata.metadataBase?.href).toMatch(/^https:\/\/hubcommunity\.io\/?$|^https?:\/\//);
    expect(mod.metadata.manifest).toBe('/manifest.json');
    expect(mod.metadata.appleWebApp).toBeTruthy();
  });
});
