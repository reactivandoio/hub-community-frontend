import { describe, expect, it } from 'vitest';

import { signupCta, slotsLeft } from '@/lib/signup-cta';

const base = {
  eventPath: '/events/x',
  hasInternalRegistration: true,
  subscriptionLink: null,
  signedUp: false,
  ended: false,
  summary: { kind: 'free' } as const,
  coupon: null,
};

describe('signupCta', () => {
  it('inscrição aberta leva à inscrição interna com "Quero ir"', () => {
    expect(signupCta(base)).toEqual({ kind: 'open', label: 'Quero ir', href: '/events/x/signup', external: false });
  });
  it('leva o cupom do link pronto no fragmento', () => {
    expect(signupCta({ ...base, coupon: 'promo10' }).href).toBe('/events/x/signup#cupom=PROMO10');
  });
  it('inscrito vê "Ver minha inscrição", mesmo com o evento encerrado', () => {
    const cta = { kind: 'signed-up', label: 'Ver minha inscrição', href: '/events/x/signup', external: false };
    expect(signupCta({ ...base, signedUp: true })).toEqual(cta);
    expect(signupCta({ ...base, signedUp: true, ended: true })).toEqual(cta);
  });
  it('sem inscrição interna usa o link externo, em nova aba', () => {
    expect(
      signupCta({ ...base, hasInternalRegistration: false, summary: null, subscriptionLink: 'https://sympla.com/e' }),
    ).toEqual({ kind: 'external', label: 'Quero ir', href: 'https://sympla.com/e', external: true });
  });
  it('sem inscrição interna nem link: encerrado, sem destino', () => {
    expect(signupCta({ ...base, hasInternalRegistration: false, summary: null })).toEqual({
      kind: 'closed', label: 'Inscrições encerradas', href: null, external: false,
    });
  });
  it('nenhum lote aberto agora: encerrado, como o resumo de preço diz', () => {
    expect(signupCta({ ...base, summary: { kind: 'closed' } }).kind).toBe('closed');
  });
  it('evento que já passou, para quem não se inscreveu', () => {
    expect(signupCta({ ...base, ended: true })).toEqual({
      kind: 'ended', label: 'Evento encerrado', href: null, external: false,
    });
  });
});

describe('slotsLeft', () => {
  it('só existe com limite e contagem conhecidos', () => {
    expect(slotsLeft(100, 82)).toBe(18);
    expect(slotsLeft(null, 82)).toBeNull();
    expect(slotsLeft(100, null)).toBeNull();
    expect(slotsLeft(0, 0)).toBeNull();
  });
  it('não fica negativo', () => {
    expect(slotsLeft(10, 12)).toBe(0);
  });
});
