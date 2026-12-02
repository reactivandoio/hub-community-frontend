import { describe, expect, it } from 'vitest';

import { groupMySignups, isPendingPayment, signupStatus, type MySignup } from '@/lib/my-signups';

const now = new Date('2026-12-07T12:00:00Z');
const s = (id: string, start: string | null, end: string | null, o: Partial<MySignup> = {}): MySignup => ({
  id, payment_status: null, holds_place: true, event: { id: `e${id}`, title: `Evento ${id}`, start_date: start, end_date: end }, ...o,
});

describe('groupMySignups', () => {
  const list = [
    s('futuro-tarde', '2026-12-20T12:00:00Z', '2026-12-20T15:00:00Z'),
    s('futuro-cedo', '2026-12-10T12:00:00Z', '2026-12-10T15:00:00Z'),
    s('agora', '2026-12-07T10:00:00Z', '2026-12-07T18:00:00Z'),
    s('passado', '2026-11-01T12:00:00Z', '2026-11-01T15:00:00Z'),
    s('passado-recente', '2026-11-20T12:00:00Z', '2026-11-20T15:00:00Z'),
    s('pix', '2026-12-15T12:00:00Z', '2026-12-15T15:00:00Z', { payment_status: 'PEDING_PAYMENT', holds_place: false }),
  ];
  const g = groupMySignups(list, now);

  it('próximas: acontecendo agora e futuras, da mais próxima para a mais distante', () => {
    expect(g.upcoming.map((x) => x.id)).toEqual(['agora', 'futuro-cedo', 'futuro-tarde']);
  });
  it('passadas: da mais recente para a mais antiga', () => {
    expect(g.past.map((x) => x.id)).toEqual(['passado-recente', 'passado']);
  });
  it('pagamento pendente sai das próximas e vai para pendentes', () => {
    expect(g.pending.map((x) => x.id)).toEqual(['pix']);
  });
  it('pendente de evento que já acabou vai para passadas', () => {
    const old = s('pix-velho', '2026-11-01T12:00:00Z', '2026-11-01T15:00:00Z', { payment_status: 'PEDING_PAYMENT', holds_place: false });
    const r = groupMySignups([old], now);
    expect(r.pending).toEqual([]);
    expect(r.past.map((x) => x.id)).toEqual(['pix-velho']);
  });
  it('não altera a lista recebida (o Apollo congela os resultados)', () => {
    const frozen = Object.freeze([...list]);
    expect(() => groupMySignups(frozen as MySignup[], now)).not.toThrow();
  });
});

describe('isPendingPayment', () => {
  it('usa o nome real do status (PEDING_PAYMENT) e só sai de pendente com a vaga garantida (holds_place === true)', () => {
    expect(isPendingPayment({ payment_status: 'PEDING_PAYMENT', holds_place: false })).toBe(true);
    expect(isPendingPayment({ payment_status: 'PEDING_PAYMENT', holds_place: null })).toBe(true);
    expect(isPendingPayment({ payment_status: 'PEDING_PAYMENT' })).toBe(true);
    expect(isPendingPayment({ payment_status: 'PEDING_PAYMENT', holds_place: true })).toBe(false);
    expect(isPendingPayment({ payment_status: 'CONFIRMED', holds_place: false })).toBe(false);
    expect(isPendingPayment({ payment_status: null, holds_place: null })).toBe(false);
  });
});

describe('signupStatus', () => {
  it('confirmada exige holds_place === true', () => {
    expect(signupStatus({ payment_status: 'CONFIRMED', holds_place: true })).toBe('confirmed');
    expect(signupStatus({ payment_status: null, holds_place: true })).toBe('confirmed');
    expect(signupStatus({ payment_status: 'CONFIRMED', holds_place: null })).toBe('unconfirmed');
    expect(signupStatus({ payment_status: 'CONFIRMED', holds_place: false })).toBe('unconfirmed');
  });
  it('expirada, cancelada (as duas grafias) e reembolsada (REFUND e REFUNDED) não estão ativas', () => {
    for (const st of ['EXPIRED', 'CANCELED', 'CANCELLED', 'REFUND', 'REFUNDED']) {
      expect(signupStatus({ payment_status: st, holds_place: true })).toBe('inactive');
    }
  });
  it('pendente', () => {
    expect(signupStatus({ payment_status: 'PEDING_PAYMENT', holds_place: null })).toBe('pending');
  });
});

describe('groupMySignups: robustez', () => {
  it('inativas vão para passadas mesmo com o evento no futuro (e saem do N do atalho)', () => {
    const r = groupMySignups(
      [
        s('ok', '2026-12-10T12:00:00Z', '2026-12-10T15:00:00Z'),
        s('exp', '2026-12-11T12:00:00Z', '2026-12-11T15:00:00Z', { payment_status: 'EXPIRED', holds_place: false }),
        s('can', '2026-12-12T12:00:00Z', '2026-12-12T15:00:00Z', { payment_status: 'CANCELLED', holds_place: true }),
        s('ref', '2026-12-13T12:00:00Z', '2026-12-13T15:00:00Z', { payment_status: 'REFUND' }),
      ],
      now,
    );
    expect(r.upcoming.map((x) => x.id)).toEqual(['ok']);
    expect(r.past.map((x) => x.id).sort()).toEqual(['can', 'exp', 'ref']);
    expect(r.pending).toEqual([]);
  });
  it('sem end_date, usa start_date', () => {
    const r = groupMySignups(
      [s('fut', '2026-12-10T12:00:00Z', null), s('pas', '2026-11-10T12:00:00Z', null)],
      now,
    );
    expect(r.upcoming.map((x) => x.id)).toEqual(['fut']);
    expect(r.past.map((x) => x.id)).toEqual(['pas']);
  });
  it('sem datas, vai para próximas, no fim', () => {
    const r = groupMySignups(
      [s('sem', null, null), s('fut', '2026-12-10T12:00:00Z', '2026-12-10T15:00:00Z')],
      now,
    );
    expect(r.upcoming.map((x) => x.id)).toEqual(['fut', 'sem']);
  });
  it('pendente sem datas fica em pendentes', () => {
    const r = groupMySignups([s('pix', null, null, { payment_status: 'PEDING_PAYMENT', holds_place: false })], now);
    expect(r.pending.map((x) => x.id)).toEqual(['pix']);
  });
});

describe('MY_SIGNUPS_LIST', () => {
  it('pede o certificado, o pagamento e o id de cada sub-objeto; não pede o code (o QR usa o id)', async () => {
    const { print } = await import('graphql');
    const { MY_SIGNUPS_LIST } = await import('@/lib/queries');
    const q = print(MY_SIGNUPS_LIST).replace(/\s+/g, ' ');
    expect(q).not.toMatch(/ code /);
    expect(q).toContain('certificate_code');
    expect(q).toContain('payment_id');
    expect(q).toMatch(/event \{ id /);
    expect(q).toMatch(/location \{ id city \}/);
  });
});
