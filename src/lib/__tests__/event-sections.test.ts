import { describe, expect, it } from 'vitest';

import { DEFAULT_FILTERS } from '@/lib/event-filters';
import { emptyResultMessage, splitEvents } from '@/lib/event-sections';
import type { Event } from '@/lib/types';

// 2026-12-02 (quarta) 12:00 em São Paulo.
const now = new Date('2026-12-02T15:00:00Z');
const ev = (id: string, start: string, end: string) =>
  ({ id, documentId: id, title: id, start_date: start, end_date: end }) as unknown as Event;

describe('splitEvents', () => {
  const ongoing = ev('agora', '2026-12-02T12:00:00Z', '2026-12-02T20:00:00Z');
  const week = ev('semana', '2026-12-05T22:00:00Z', '2026-12-06T01:00:00Z');
  const later = ev('depois', '2026-12-20T22:00:00Z', '2026-12-21T01:00:00Z');
  const pastOld = ev('antigo', '2026-10-01T22:00:00Z', '2026-10-02T01:00:00Z');
  const pastNew = ev('recente', '2026-11-20T22:00:00Z', '2026-11-21T01:00:00Z');

  it('separa acontecendo agora, esta semana, mais adiante e passados', () => {
    const s = splitEvents([later, pastOld, week, ongoing, pastNew], now);
    expect(s.ongoing.map((e) => e.id)).toEqual(['agora']);
    expect(s.thisWeek.map((e) => e.id)).toEqual(['semana']);
    expect(s.later.map((e) => e.id)).toEqual(['depois']);
    expect(s.past.map((e) => e.id)).toEqual(['recente', 'antigo']);
  });

  it('próximos saem em ordem de data e a lista de não encerrados junta agora + próximos', () => {
    const soon = ev('logo', '2026-12-03T22:00:00Z', '2026-12-04T01:00:00Z');
    const s = splitEvents([later, week, soon, ongoing], now);
    expect(s.thisWeek.map((e) => e.id)).toEqual(['logo', 'semana']);
    expect(s.current.map((e) => e.id)).toEqual(['agora', 'logo', 'semana', 'depois']);
  });
});

describe('emptyResultMessage', () => {
  it('cidade e semana', () => {
    expect(emptyResultMessage({ ...DEFAULT_FILTERS, cidade: 'Goiânia', quando: 'semana' })).toBe(
      'Não achamos eventos em Goiânia esta semana.',
    );
  });
  it('junta preço, formato e busca', () => {
    expect(emptyResultMessage({ ...DEFAULT_FILTERS, q: 'react', preco: 'gratuito', formato: 'presencial' })).toBe(
      'Não achamos eventos gratuitos presenciais para “react”.',
    );
  });
  it('hoje e este mês', () => {
    expect(emptyResultMessage({ ...DEFAULT_FILTERS, quando: 'hoje' })).toBe('Não achamos eventos hoje.');
    expect(emptyResultMessage({ ...DEFAULT_FILTERS, formato: 'online', quando: 'mes' })).toBe(
      'Não achamos eventos online nos próximos 30 dias.',
    );
  });
});
