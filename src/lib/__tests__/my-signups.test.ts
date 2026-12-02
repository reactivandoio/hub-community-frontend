import { describe, expect, it } from 'vitest';

import { groupMySignups, isPendingPayment, type MySignup } from '@/lib/my-signups';

const now = new Date('2026-12-07T12:00:00Z');
const s = (id: string, start: string, end: string, o: Partial<MySignup> = {}): MySignup => ({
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
  it('usa o nome real do status (PEDING_PAYMENT) e exige que a vaga não esteja garantida', () => {
    expect(isPendingPayment({ payment_status: 'PEDING_PAYMENT', holds_place: false })).toBe(true);
    expect(isPendingPayment({ payment_status: 'PEDING_PAYMENT', holds_place: true })).toBe(false);
    expect(isPendingPayment({ payment_status: 'CONFIRMED', holds_place: false })).toBe(false);
    expect(isPendingPayment({ payment_status: null, holds_place: null })).toBe(false);
  });
});

describe('MY_SIGNUPS_LIST', () => {
  it('pede o código, o certificado e o id de cada sub-objeto', async () => {
    const { print } = await import('graphql');
    const { MY_SIGNUPS_LIST } = await import('@/lib/queries');
    const q = print(MY_SIGNUPS_LIST).replace(/\s+/g, ' ');
    expect(q).toContain('code');
    expect(q).toContain('certificate_code');
    expect(q).toMatch(/event \{ id /);
    expect(q).toMatch(/location \{ id city \}/);
  });
});
