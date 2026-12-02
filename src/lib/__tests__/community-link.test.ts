import { describe, expect, it } from 'vitest';

import { joinLabel } from '@/lib/community-link';

describe('joinLabel', () => {
  it.each([
    ['https://chat.whatsapp.com/abc', 'Entrar no grupo do WhatsApp'],
    ['https://wa.me/5562999999999', 'Entrar no grupo do WhatsApp'],
    ['https://t.me/grupo', 'Entrar no grupo do Telegram'],
    ['https://discord.gg/xyz', 'Entrar no Discord'],
    ['https://reactivando.io', 'Acessar a comunidade'],
  ])('%s → %s', (url, label) => {
    expect(joinLabel(url)).toBe(label);
  });
  it('sem link: null (o botão some)', () => {
    expect(joinLabel(undefined)).toBeNull();
    expect(joinLabel('')).toBeNull();
  });
});
