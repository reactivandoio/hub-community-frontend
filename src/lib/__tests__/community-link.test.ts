import { describe, expect, it } from 'vitest';

import { joinLabel, safeHttpUrl } from '@/lib/community-link';

describe('joinLabel', () => {
  it.each([
    ['https://chat.whatsapp.com/abc', 'Entrar no grupo do WhatsApp'],
    // wa.me is a one-to-one chat, not a group.
    ['https://wa.me/5562999999999', 'Falar no WhatsApp'],
    ['https://t.me/grupo', 'Entrar no grupo do Telegram'],
    ['https://discord.gg/xyz', 'Entrar no Discord'],
    ['https://reactivando.io', 'Acessar a comunidade'],
    ['https://web.whatsapp.com/x', 'Entrar no grupo do WhatsApp'],
    ['https://discord.com/invite/x', 'Entrar no Discord'],
    // Look-alike hosts are not the real service.
    ['https://evilwhatsapp.com/x', 'Acessar a comunidade'],
    ['https://eviltelegram.org/x', 'Acessar a comunidade'],
    ['https://evildiscord.com/x', 'Acessar a comunidade'],
  ])('%s → %s', (url, label) => {
    expect(joinLabel(url)).toBe(label);
  });
  it('sem link: null (o botão some)', () => {
    expect(joinLabel(undefined)).toBeNull();
    expect(joinLabel('')).toBeNull();
  });
  it('link que não é http(s) ou inválido: null (o botão some)', () => {
    expect(joinLabel('javascript:alert(1)')).toBeNull();
    expect(joinLabel('data:text/html,x')).toBeNull();
    expect(joinLabel('chat.whatsapp.com/x')).toBeNull();
  });
});

describe('safeHttpUrl', () => {
  it('só devolve endereços http e https', () => {
    expect(safeHttpUrl('https://chat.whatsapp.com/x')).toBe('https://chat.whatsapp.com/x');
    expect(safeHttpUrl('http://reactivando.io')).toBe('http://reactivando.io/');
    expect(safeHttpUrl(' JavaScript:alert(1)')).toBeNull();
    expect(safeHttpUrl('mailto:a@b.c')).toBeNull();
    expect(safeHttpUrl('/relativo')).toBeNull();
    expect(safeHttpUrl(undefined)).toBeNull();
  });
});
