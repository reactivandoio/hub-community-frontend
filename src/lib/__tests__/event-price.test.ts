// src/lib/__tests__/event-price.test.ts
import { describe, expect, it } from 'vitest';

import { eventPriceSummary, priceLabel } from '@/lib/event-price';
import type { Product } from '@/lib/types';

const now = new Date('2026-12-05T12:00:00Z');
const batch = (o: Partial<Product['batches'][number]> = {}) => ({
  batch_number: 1, value: 0, valid_from: '2026-11-01T00:00:00Z', valid_until: '2026-12-31T00:00:00Z',
  enabled: true, half_price_eligible: false, ...o,
});
const product = (batches: Product['batches'], o: Partial<Product> = {}): Product => ({ enabled: true, name: 'Ingresso', batches, ...o });

describe('eventPriceSummary', () => {
  it('sem produtos: null (o evento não vende pelo Hub)', () => {
    expect(eventPriceSummary(undefined, now)).toBeNull();
    expect(eventPriceSummary([], now)).toBeNull();
  });
  it('lote válido de valor 0: gratuito', () => {
    expect(eventPriceSummary([product([batch()])], now)).toEqual({ kind: 'free' });
  });
  it('pago: menor valor entre os lotes válidos agora', () => {
    const s = eventPriceSummary(
      [product([batch({ batch_number: 2, value: 5000 })]), product([batch({ batch_number: 1, value: 3000 })])],
      now,
    );
    expect(s).toEqual({ kind: 'paid', fromCents: 3000, batchNumber: 1 });
  });
  it('ignora lote fora da validade, desabilitado e produto desabilitado', () => {
    const s = eventPriceSummary(
      [
        product([batch({ value: 1000, valid_until: '2026-12-01T00:00:00Z' })]),
        product([batch({ value: 1500, enabled: false })]),
        product([batch({ value: 500 })], { enabled: false }),
        product([batch({ value: 4000, batch_number: 3 })]),
      ],
      now,
    );
    expect(s).toEqual({ kind: 'paid', fromCents: 4000, batchNumber: 3 });
  });
  it('tem produtos mas nenhum lote válido agora: closed', () => {
    expect(eventPriceSummary([product([batch({ valid_until: '2026-12-01T00:00:00Z' })])], now)).toEqual({ kind: 'closed' });
  });
});

describe('eventPriceSummary (alinhado à inscrição)', () => {
  it('produto com can_be_listed false não conta, mesmo gratuito', () => {
    const s = eventPriceSummary(
      [product([batch({ value: 0 })], { can_be_listed: false }), product([batch({ value: 3000, batch_number: 2 })])],
      now,
    );
    expect(s).toEqual({ kind: 'paid', fromCents: 3000, batchNumber: 2 });
  });
  it('datas nulas, vazias ou ausentes: lote aberto', () => {
    for (const d of [null, '', undefined]) {
      const b = batch({ value: 2000, valid_from: d as never, valid_until: d as never });
      expect(eventPriceSummary([product([b])], now)).toEqual({ kind: 'paid', fromCents: 2000, batchNumber: 1 });
    }
  });
  it('data inválida é tratada como sem limite', () => {
    const b = batch({ value: 0, valid_from: 'nope', valid_until: 'also-nope' });
    expect(eventPriceSummary([product([b])], now)).toEqual({ kind: 'free' });
  });
  it('valid_from igual a now conta; valid_until igual a now não', () => {
    expect(eventPriceSummary([product([batch({ valid_from: now.toISOString() })])], now)).toEqual({ kind: 'free' });
    expect(eventPriceSummary([product([batch({ valid_until: now.toISOString() })])], now)).toEqual({ kind: 'closed' });
  });
  it('meia-entrada não reduz o "a partir de"', () => {
    const s = eventPriceSummary([product([batch({ value: 4000, half_price_eligible: true })])], now);
    expect(s).toEqual({ kind: 'paid', fromCents: 4000, batchNumber: 1 });
  });
});

describe('priceLabel', () => {
  it('textos no tom de voz', () => {
    expect(priceLabel({ kind: 'free' })).toBe('Gratuito');
    expect(priceLabel({ kind: 'paid', fromCents: 3000, batchNumber: 1 })).toMatch(/^A partir de R\$\s?30,00 · 1º lote$/);
    expect(priceLabel({ kind: 'closed' })).toBe('Inscrições encerradas');
    expect(priceLabel(null)).toBeNull();
  });
});
