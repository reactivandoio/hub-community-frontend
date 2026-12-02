import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// @ts-expect-error next.config.mjs não tem tipos
import nextConfig from '../../next.config.mjs';

const OLD_PATHS = [
  '/apple-touch-icon.png',
  '/apple-touch-icon-precomposed.png',
  '/icon-192x192.png',
  '/icon-512x512.png',
  '/images/logo-square.png',
  '/images/logo-horizontal-raw.png',
  '/placeholder-logo.png',
];

describe('redirects dos assets antigos (REA-101)', () => {
  it('todo caminho antigo tem redirect permanente para um asset existente', async () => {
    const redirects = await nextConfig.redirects();
    for (const old of OLD_PATHS) {
      const r = redirects.find((x: { source: string }) => x.source === old);
      expect(r, old).toBeDefined();
      expect(r.permanent, old).toBe(true);
      const file = r.destination === '/apple-icon.png' ? 'src/app/apple-icon.png' : `public${r.destination}`;
      expect(existsSync(path.resolve(__dirname, '../..', file)), r.destination).toBe(true);
    }
  });
});
