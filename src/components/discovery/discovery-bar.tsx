'use client';

import { Search } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { EventFilters } from '@/lib/event-filters';
import { cn } from '@/lib/utils';

const SEARCH_LABEL = 'Buscar eventos, comunidades ou cidades';
// Shorter than the label so it does not truncate at 360-390px; the accessible name stays the full label.
const SEARCH_PLACEHOLDER = 'Buscar eventos ou cidades';
const ALL_CITIES = 'todas';
const ONLINE = 'online';
/** `quando` values the URL accepts but no shortcut chip covers. */
const EXTRA_WHEN: Partial<Record<EventFilters['quando'], string>> = { hoje: 'Hoje', mes: 'Este mês' };
/** The header's "Buscar" links to /events#busca: the field takes this id and the focus. */
const SEARCH_ID = 'busca';

const CHIPS: { label: string; key: keyof EventFilters; on: string; off: string }[] = [
  { label: 'Esta semana', key: 'quando', on: 'semana', off: 'todos' },
  { label: 'Gratuitos', key: 'preco', on: 'gratuito', off: 'todos' },
  { label: 'Online', key: 'formato', on: 'online', off: 'todos' },
  { label: 'Presencial', key: 'formato', on: 'presencial', off: 'todos' },
];

const CHIP =
  'h-9 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';

interface DiscoveryBarProps {
  cities: string[];
  value: EventFilters;
  onChange: (patch: Partial<EventFilters>) => void;
}

/** Search, city and the shortcut chips. Controlled: `value` comes from the URL (useEventFilters). */
export function DiscoveryBar({ cities, value, onChange }: DiscoveryBarProps) {
  // The URL trims `q`, so the box keeps its own text: otherwise the space between two words is eaten
  // as you type it. An outside change (e.g. "Limpar filtros") still wins.
  const [draft, setDraft] = useState(value.q);
  const [seen, setSeen] = useState(value.q);
  if (value.q !== seen) {
    setSeen(value.q);
    if (draft.trim() !== value.q) setDraft(value.q);
  }

  const labelId = useId();
  const valueId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (window.location.hash === `#${SEARCH_ID}`) searchRef.current?.focus();
  }, []);

  // A shared link may name a city that is not in today's list: keep it selectable and visible.
  const options = value.cidade && !cities.includes(value.cidade) ? [...cities, value.cidade] : cities;

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">{SEARCH_LABEL}</span>
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            ref={searchRef}
            id={SEARCH_ID}
            type="search"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              onChange({ q: e.target.value });
            }}
            placeholder={SEARCH_PLACEHOLDER}
            enterKeyHint="search"
            className="h-12 w-full scroll-mt-24 rounded-full border border-input bg-background pl-11 pr-4 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          />
        </label>
        <Select
          value={value.cidade || (value.formato === 'online' ? ONLINE : ALL_CITIES)}
          onValueChange={(v) => {
            if (v === ONLINE) onChange({ formato: 'online', cidade: '' });
            else {
              // Leaving "Online" for a city (or all of them) also leaves the online format.
              const cidade = v === ALL_CITIES ? '' : v;
              onChange(value.formato === 'online' ? { cidade, formato: 'todos' } : { cidade });
            }
          }}
        >
          {/* aria-label would replace the content: labelledby keeps "Cidade" plus the chosen value. */}
          <span id={labelId} className="sr-only">
            Cidade
          </span>
          <SelectTrigger className="h-12 rounded-full px-4 text-base sm:w-56" aria-labelledby={`${labelId} ${valueId}`}>
            <SelectValue id={valueId} placeholder="Todas as cidades" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_CITIES}>Todas as cidades</SelectItem>
            <SelectItem value={ONLINE}>Online</SelectItem>
            {options.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-wrap gap-2">
        {CHIPS.map((chip) => {
          const active = value[chip.key] === chip.on;
          return (
            <button
              key={chip.label}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ [chip.key]: active ? chip.off : chip.on } as Partial<EventFilters>)}
              className={cn(
                CHIP,
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-foreground hover:bg-secondary hover:text-secondary-foreground',
              )}
            >
              {chip.label}
            </button>
          );
        })}
        {EXTRA_WHEN[value.quando] && (
          <button
            type="button"
            aria-pressed
            onClick={() => onChange({ quando: 'todos' })}
            className={cn(CHIP, 'border-primary bg-primary text-primary-foreground')}
          >
            {EXTRA_WHEN[value.quando]}
          </button>
        )}
      </div>
    </div>
  );
}
