import { describe, expect, it } from 'vitest';

import { DEFAULT_FILTERS, applyEventFilters, eventCities, parseEventFilters, serializeEventFilters } from '@/lib/event-filters';
import type { Event } from '@/lib/types';

const now = new Date('2026-12-07T12:00:00Z'); // segunda-feira
const ev = (o: Partial<Event>): Event =>
  ({ id: o.title ?? 'x', title: 'x', start_date: '2026-12-08T22:00:00Z', end_date: '2026-12-09T01:00:00Z', communities: [], talks: [], ...o }) as Event;
const free = [{ enabled: true, name: 'Ingresso', batches: [{ batch_number: 1, value: 0, enabled: true, half_price_eligible: false, valid_from: '2026-11-01T00:00:00Z', valid_until: '2026-12-31T00:00:00Z' }] }];
const paid = [{ ...free[0], batches: [{ ...free[0].batches[0], value: 3000 }] }];

const events = [
  ev({ title: 'React Goiânia', location: { city: 'Goiânia' }, products: free, communities: [{ id: '1', title: 'GoJS' } as never] }),
  ev({ title: 'Live Python', is_online: true, products: paid }),
  ev({ title: 'DevOps Anápolis', location: { city: 'Anápolis' }, start_date: '2026-12-30T22:00:00Z', end_date: '2026-12-30T23:00:00Z' }),
];

describe('parse/serialize', () => {
  it('URL vazia dá os padrões e os padrões não vão para a URL', () => {
    expect(parseEventFilters(new URLSearchParams(''))).toEqual(DEFAULT_FILTERS);
    expect(serializeEventFilters(DEFAULT_FILTERS)).toBe('');
  });
  it('ida e volta', () => {
    const f = { ...DEFAULT_FILTERS, q: 'react', cidade: 'Goiânia', quando: 'semana', formato: 'presencial', preco: 'gratuito' } as const;
    expect(parseEventFilters(new URLSearchParams(serializeEventFilters(f)))).toEqual(f);
  });
  it('valores inválidos caem no padrão', () => {
    expect(parseEventFilters(new URLSearchParams('quando=ontem&formato=x&preco=caro'))).toEqual(DEFAULT_FILTERS);
  });
});

describe('applyEventFilters', () => {
  const titles = (f: Partial<typeof DEFAULT_FILTERS>) => applyEventFilters(events, { ...DEFAULT_FILTERS, ...f }, now).map((e) => e.title);

  it('busca no título e no nome da comunidade, sem acento e sem caixa', () => {
    expect(titles({ q: 'gojs' })).toEqual(['React Goiânia']);
    expect(titles({ q: 'anapolis' })).toEqual(['DevOps Anápolis']);
  });
  it('cidade e formato', () => {
    expect(titles({ cidade: 'Goiânia' })).toEqual(['React Goiânia']);
    expect(titles({ formato: 'online' })).toEqual(['Live Python']);
    expect(titles({ formato: 'presencial' })).toEqual(['React Goiânia', 'DevOps Anápolis']);
  });
  it('quando: semana = começa nos próximos 7 dias ou está acontecendo', () => {
    expect(titles({ quando: 'semana' })).toEqual(['React Goiânia', 'Live Python']);
    expect(titles({ quando: 'mes' })).toEqual(['React Goiânia', 'Live Python', 'DevOps Anápolis']);
  });
  it('gratuito exclui pago e quem não tem produto no Hub', () => {
    expect(titles({ preco: 'gratuito' })).toEqual(['React Goiânia']);
  });
});

describe('janela "hoje" em America/Sao_Paulo', () => {
  // Segunda 23:00 em São Paulo = terça 02:00Z.
  const lateNow = new Date('2026-12-08T02:00:00Z');
  const hoje = (list: Event[], at = lateNow) =>
    applyEventFilters(list, { ...DEFAULT_FILTERS, quando: 'hoje' }, at).map((e) => e.title);

  it('evento às 23:30 de São Paulo na segunda é "hoje" na segunda', () => {
    const e = ev({ title: 'Noite', start_date: '2026-12-08T02:30:00Z', end_date: '2026-12-08T04:00:00Z' });
    expect(hoje([e])).toEqual(['Noite']);
  });
  it('evento às 00:30 de São Paulo na terça já não é "hoje" na segunda à noite', () => {
    const e = ev({ title: 'Madrugada', start_date: '2026-12-08T03:30:00Z', end_date: '2026-12-08T05:00:00Z' });
    expect(hoje([e])).toEqual([]);
  });
  it('evento que já terminou não entra', () => {
    const e = ev({ title: 'Passado', start_date: '2026-12-07T15:00:00Z', end_date: '2026-12-07T17:00:00Z' });
    expect(hoje([e])).toEqual([]);
  });
  it('evento em andamento entra', () => {
    const e = ev({ title: 'Agora', start_date: '2026-12-08T01:00:00Z', end_date: '2026-12-08T05:00:00Z' });
    expect(hoje([e])).toEqual(['Agora']);
  });
});

describe('eventCities', () => {
  it('únicas, em ordem pt-BR, sem vazias', () => {
    expect(eventCities(events)).toEqual(['Anápolis', 'Goiânia']);
  });
});
