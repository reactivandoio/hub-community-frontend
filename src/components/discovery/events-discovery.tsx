'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import { DiscoveryBar } from '@/components/discovery/discovery-bar';
import { EventGrid } from '@/components/discovery/event-grid';
import { EventGridSkeleton } from '@/components/discovery/event-grid-skeleton';
import { NoEvents } from '@/components/discovery/no-events';
import { SectionHeading } from '@/components/discovery/section-heading';
import { LoadError } from '@/components/load-error';
import { Button } from '@/components/ui/button';
import { useEventFilters } from '@/hooks/use-event-filters';
import { usePublicEvents } from '@/hooks/use-public-events';
import { applyEventFilters, eventCities, serializeEventFilters } from '@/lib/event-filters';
import { countLabel, splitEvents } from '@/lib/event-sections';

const PAGE = 12;

/** Client-side "Carregar mais" (the BFF has no server paging for this yet). Resets when `resetKey` changes. */
function usePaged(resetKey: string) {
  const [limit, setLimit] = useState(PAGE);
  const [key, setKey] = useState(resetKey);
  if (key !== resetKey) {
    setKey(resetKey);
    setLimit(PAGE);
  }
  return [limit, () => setLimit((l) => l + PAGE)] as const;
}

function LoadMore({ shown, total, onClick }: { shown: number; total: number; onClick: () => void }) {
  if (shown >= total) return null;
  return (
    <div className="mt-8 flex justify-center">
      <Button variant="outline" className="rounded-full px-6" onClick={onClick}>
        Carregar mais
      </Button>
    </div>
  );
}

/** /events: the search bar, the filtered upcoming list and, below, the past events (id="passados"). */
export function EventsDiscovery() {
  const [filters, setFilters] = useEventFilters();
  const { events, loading, error, refetch } = usePublicEvents();
  // "now" moves with each new list, not with each render.
  const now = useMemo(() => new Date(), [events]);
  const sections = useMemo(() => splitEvents(events ?? [], now), [events, now]);
  const cities = useMemo(() => eventCities(events ?? []), [events]);
  const filtering = serializeEventFilters(filters) !== '';
  const key = serializeEventFilters(filters);

  const upcoming = useMemo(() => applyEventFilters(sections.current, filters, now), [sections, filters, now]);
  // "quando" looks ahead, so the past list keeps every other filter but not that one.
  const past = useMemo(
    () => applyEventFilters(sections.past, { ...filters, quando: 'todos' }, now),
    [sections, filters, now],
  );
  const ongoingIds = useMemo(() => new Set(sections.ongoing.map((e) => e.id)), [sections]);
  const [upcomingLimit, moreUpcoming] = usePaged(key);
  const [pastLimit, morePast] = usePaged(key);
  const waiting = loading && !events;

  // /events#passados (from the home): the section only exists once the list arrives, so scroll then.
  const scrolled = useRef(false);
  useEffect(() => {
    if (waiting || scrolled.current || window.location.hash !== '#passados') return;
    scrolled.current = true;
    document.getElementById('passados')?.scrollIntoView();
  }, [waiting]);

  return (
    <>
      <div className="mb-8 max-w-3xl">
        <DiscoveryBar cities={cities} value={filters} onChange={setFilters} />
      </div>

      {error && !events ? (
        <div className="mx-auto max-w-md py-8">
          <LoadError what="os eventos" onRetry={() => refetch()} />
        </div>
      ) : (
        <>
          <section aria-labelledby="proximos" className="mb-16">
            <SectionHeading id="proximos">Próximos eventos</SectionHeading>
            {waiting ? (
              <EventGridSkeleton count={6} />
            ) : (
              <>
                <p role="status" className="mb-4 text-sm text-muted-foreground">
                  {countLabel(upcoming.length)}
                </p>
                {upcoming.length > 0 ? (
                  <>
                    <EventGrid
                      events={upcoming.slice(0, upcomingLimit)}
                      now={now}
                      status={(e) => (ongoingIds.has(e.id) ? 'ongoing' : undefined)}
                    />
                    <LoadMore shown={upcomingLimit} total={upcoming.length} onClick={moreUpcoming} />
                  </>
                ) : filtering ? (
                  <NoEvents filters={filters} onChange={setFilters} />
                ) : (
                  <p className="rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center text-base text-muted-foreground">
                    Nenhum evento marcado por enquanto. Os próximos aparecem aqui assim que as comunidades publicarem.
                  </p>
                )}
              </>
            )}
          </section>

          <section aria-labelledby="passados-titulo" id="passados" className="scroll-mt-24">
            <SectionHeading id="passados-titulo">Eventos passados</SectionHeading>
            {waiting ? (
              <EventGridSkeleton />
            ) : past.length > 0 ? (
              <>
                <EventGrid events={past.slice(0, pastLimit)} now={now} status="past" />
                <LoadMore shown={pastLimit} total={past.length} onClick={morePast} />
              </>
            ) : (
              <p className="py-6 text-base text-muted-foreground">
                {filtering ? 'Nenhum evento passado com esses filtros.' : 'Os eventos que já aconteceram aparecem aqui.'}
              </p>
            )}
          </section>
        </>
      )}
    </>
  );
}
