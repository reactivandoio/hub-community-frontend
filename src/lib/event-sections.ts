// REA-101 Etapa 4: como a home e a /events repartem a lista de eventos.
import { applyEventFilters, DEFAULT_FILTERS, type EventFilters } from '@/lib/event-filters';
import type { Event } from '@/lib/types';

export interface EventSections {
  /** Started and not finished yet. */
  ongoing: Event[];
  /** Not started, starting before São Paulo midnight of the 7th day (same window as "Esta semana"). */
  thisWeek: Event[];
  /** Not started, after this week. */
  later: Event[];
  /** Ongoing + upcoming, soonest first: what a filtered search looks through. */
  current: Event[];
  /** Finished, most recent first. */
  past: Event[];
}

const startOf = (e: Event) => (e.start_date ? new Date(e.start_date).getTime() : Infinity);
const endOf = (e: Event) => new Date(e.end_date || e.start_date).getTime();

export function splitEvents(events: Event[], now: Date): EventSections {
  const t = now.getTime();
  const byStart = [...events].sort((a, b) => startOf(a) - startOf(b));
  const past = byStart.filter((e) => endOf(e) < t).reverse();
  const current = byStart.filter((e) => !(endOf(e) < t));
  const ongoing = current.filter((e) => startOf(e) <= t);
  const upcoming = current.filter((e) => startOf(e) > t);
  const week = new Set(applyEventFilters(upcoming, { ...DEFAULT_FILTERS, quando: 'semana' }, now));
  return {
    ongoing,
    thisWeek: upcoming.filter((e) => week.has(e)),
    later: upcoming.filter((e) => !week.has(e)),
    current,
    past,
  };
}

const WHEN: Record<EventFilters['quando'], string> = {
  todos: '',
  hoje: 'hoje',
  semana: 'esta semana',
  mes: 'nos próximos 30 dias',
};

/** "Não achamos eventos gratuitos online para “x” em Goiânia esta semana." — the facts of the empty result. */
export function emptyResultMessage(f: EventFilters): string {
  const parts = ['Não achamos eventos'];
  if (f.preco === 'gratuito') parts.push('gratuitos');
  if (f.formato === 'online') parts.push('online');
  if (f.formato === 'presencial') parts.push('presenciais');
  if (f.q) parts.push(`para “${f.q.trim()}”`);
  if (f.cidade) parts.push(`em ${f.cidade}`);
  if (WHEN[f.quando]) parts.push(WHEN[f.quando]);
  return `${parts.join(' ')}.`;
}

export const countLabel = (n: number) => `${n} evento${n === 1 ? '' : 's'}`;
