import { describe, expect, it } from 'vitest';

import { shareTargets } from '@/lib/share';

describe('shareTargets', () => {
  it('monta WhatsApp e LinkedIn com a URL codificada', () => {
    const t = shareTargets('https://hubcommunity.io/events/a b', 'Meu evento');
    expect(t.whatsapp).toBe('https://wa.me/?text=Meu%20evento%20https%3A%2F%2Fhubcommunity.io%2Fevents%2Fa%20b');
    expect(t.linkedin).toBe('https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fhubcommunity.io%2Fevents%2Fa%20b');
  });
});

describe('canonicalUrl', () => {
  it('remove query e hash', async () => {
    const { canonicalUrl } = await import('@/lib/share');
    expect(canonicalUrl({ origin: 'https://h.io', pathname: '/events/a' })).toBe('https://h.io/events/a');
  });
});
