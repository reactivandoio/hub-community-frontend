// REA-101 Etapa 4: filtros de descoberta guardados na URL (?q=&cidade=&quando=&formato=&preco=).
import { eventPriceSummary } from '@/lib/event-price';
import type { Event } from '@/lib/types';

export interface EventFilters {
  q: string;
  cidade: string;
  quando: 'todos' | 'hoje' | 'semana' | 'mes';
  formato: 'todos' | 'online' | 'presencial';
  preco: 'todos' | 'gratuito';
}

export const DEFAULT_FILTERS: EventFilters = { q: '', cidade: '', quando: 'todos', formato: 'todos', preco: 'todos' };

const pick = <T extends string>(v: string | null, allowed: readonly T[], fallback: T): T =>
  allowed.includes(v as T) ? (v as T) : fallback;

export function parseEventFilters(params: URLSearchParams): EventFilters {
  return {
    q: params.get('q')?.trim() ?? '',
    cidade: params.get('cidade')?.trim() ?? '',
    quando: pick(params.get('quando'), ['todos', 'hoje', 'semana', 'mes'] as const, 'todos'),
    formato: pick(params.get('formato'), ['todos', 'online', 'presencial'] as const, 'todos'),
    preco: pick(params.get('preco'), ['todos', 'gratuito'] as const, 'todos'),
  };
}

export function serializeEventFilters(f: EventFilters): string {
  const p = new URLSearchParams();
  (Object.keys(DEFAULT_FILTERS) as (keyof EventFilters)[]).forEach((k) => {
    if (f[k] && f[k] !== DEFAULT_FILTERS[k]) p.set(k, f[k]);
  });
  return p.toString();
}

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const DAY = 86_400_000;
const TIME_ZONE = 'America/Sao_Paulo';
// Brazil has had no DST since 2019, so São Paulo is a fixed UTC-3.
const SP_OFFSET = '-03:00';

/** Start (00:00) of the calendar day that `now` falls in, in America/Sao_Paulo, as epoch ms. */
function startOfDaySaoPaulo(now: Date): number {
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  return new Date(`${ymd}T00:00:00${SP_OFFSET}`).getTime();
}

function inWindow(e: Event, quando: EventFilters['quando'], now: Date): boolean {
  if (quando === 'todos') return true;
  const start = new Date(e.start_date).getTime();
  const end = new Date(e.end_date).getTime();
  const t = now.getTime();
  if (start <= t && t <= end) return true; // acontecendo agora
  // "semana"/"mes" run until São Paulo midnight of the 7th/31st day.
  const days = quando === 'hoje' ? 1 : quando === 'semana' ? 7 : 31;
  const limit = startOfDaySaoPaulo(now) + days * DAY;
  return start >= t && start < limit;
}

export function applyEventFilters(events: Event[], f: EventFilters, now: Date): Event[] {
  const q = norm(f.q);
  return events.filter((e) => {
    if (q) {
      const hay = norm([e.title, e.location?.city, ...(e.communities ?? []).map((c) => c.title)].filter(Boolean).join(' '));
      if (!hay.includes(q)) return false;
    }
    if (f.cidade && e.location?.city !== f.cidade) return false;
    if (f.formato === 'online' && !e.is_online) return false;
    if (f.formato === 'presencial' && e.is_online) return false;
    if (f.preco === 'gratuito' && eventPriceSummary(e.products, now)?.kind !== 'free') return false;
    return inWindow(e, f.quando, now);
  });
}

export function eventCities(events: Event[]): string[] {
  const set = new Set(events.map((e) => e.location?.city?.trim()).filter((c): c is string => !!c));
  return [...set].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}
