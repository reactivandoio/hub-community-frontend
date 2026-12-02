import { describe, expect, it } from 'vitest';

import { signupCta, signupPriceLine, slotsLeft } from '@/lib/signup-cta';

const base = {
  eventPath: '/events/x',
  hasInternalRegistration: true,
  subscriptionLink: null,
  signedUp: false,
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
  it('inscrito vê "Ver minha inscrição"', () => {
    expect(signupCta({ ...base, signedUp: true })).toEqual({
      kind: 'signed-up', label: 'Ver minha inscrição', href: '/events/x/signup', external: false,
    });
  });
  it('sem inscrição interna usa o link externo, em nova aba', () => {
    expect(
      signupCta({ ...base, hasInternalRegistration: false, summary: null, subscriptionLink: 'https://sympla.com/e' }),
    ).toEqual({ kind: 'external', label: 'Quero ir', href: 'https://sympla.com/e', external: true });
  });
  it('sem inscrição interna nem link: indisponível (nunca "encerradas"), sem destino', () => {
    expect(signupCta({ ...base, hasInternalRegistration: false, summary: null })).toEqual({
      kind: 'closed', label: 'Inscrição indisponível', href: null, external: false,
    });
  });
  it('lotes com datas vencidas não bloqueiam: a inscrição interna decide (o BFF ignora as datas)', () => {
    expect(signupCta({ ...base, summary: { kind: 'closed' } })).toEqual({
      kind: 'open', label: 'Quero ir', href: '/events/x/signup', external: false,
    });
  });
});

describe('signupPriceLine', () => {
  it('mostra o preço quando há lote aberto', () => {
    expect(signupPriceLine({ kind: 'free' })).toBe('Gratuito');
  });
  it('resumo "closed" nunca vira linha de preço (nem "Inscrições encerradas" ao lado do botão)', () => {
    expect(signupPriceLine({ kind: 'closed' })).toBeNull();
    expect(signupPriceLine(null)).toBeNull();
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
