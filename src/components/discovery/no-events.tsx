'use client';

import { CalendarSearch } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { DEFAULT_FILTERS, type EventFilters } from '@/lib/event-filters';
import { emptyResultMessage } from '@/lib/event-sections';

interface NoEventsProps {
  filters: EventFilters;
  onChange: (patch: Partial<EventFilters>) => void;
}

/** Empty result of a filtered search: the facts first, then a way out. */
export function NoEvents({ filters, onChange }: NoEventsProps) {
  const offerOnline = filters.formato !== 'online';
  const message = emptyResultMessage(filters) + (offerOnline ? ' Veja os online.' : '');

  return (
    <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-muted">
        <CalendarSearch className="h-6 w-6 text-muted-foreground" aria-hidden />
      </div>
      <p className="mx-auto max-w-md text-base font-medium text-foreground">{message}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {offerOnline && (
          // Online events rarely carry the city, so the city filter goes away with this.
          <Button className="rounded-full" onClick={() => onChange({ formato: 'online', cidade: '' })}>
            Ver eventos online
          </Button>
        )}
        <Button variant="outline" className="rounded-full" onClick={() => onChange(DEFAULT_FILTERS)}>
          Limpar filtros
        </Button>
      </div>
    </div>
  );
}
