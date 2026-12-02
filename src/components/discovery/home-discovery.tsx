'use client';

import { useMemo } from 'react';

import { AnimateOnScroll } from '@/components/animations';
import { CommunityGrid } from '@/components/community-grid';
import { DiscoveryBar } from '@/components/discovery/discovery-bar';
import { EventGrid } from '@/components/discovery/event-grid';
import { EventGridSkeleton } from '@/components/discovery/event-grid-skeleton';
import { NoEvents } from '@/components/discovery/no-events';
import { SectionHeading } from '@/components/discovery/section-heading';
import { LoadError } from '@/components/load-error';
import { useEventFilters } from '@/hooks/use-event-filters';
import { usePublicEvents } from '@/hooks/use-public-events';
import { applyEventFilters, eventCities, serializeEventFilters } from '@/lib/event-filters';
import { countLabel, splitEvents } from '@/lib/event-sections';

const FEATURED_COMMUNITIES = 6;
const PAST_ON_HOME = 6;

/** Home below the title: the search bar, then either the filtered result or the default sections. */
export function HomeDiscovery() {
  const [filters, setFilters] = useEventFilters();
  const { events, loading, error, refetch } = usePublicEvents();
  // "now" moves with each new list, not with each render.
  const now = useMemo(() => new Date(), [events]);
  const sections = useMemo(() => splitEvents(events ?? [], now), [events, now]);
  const cities = useMemo(() => eventCities(sections.current), [sections]);
  const filtering = serializeEventFilters(filters) !== '';
  const results = useMemo(
    () => (filtering ? applyEventFilters(sections.current, filters, now) : []),
    [filtering, sections, filters, now],
  );
  const ongoingIds = useMemo(() => new Set(sections.ongoing.map((e) => e.id)), [sections]);
  const waiting = loading && !events;
  const announce = filtering && !waiting && !(error && !events);

  return (
    <>
      <div className="mx-auto mb-12 max-w-3xl">
        <DiscoveryBar cities={cities} value={filters} onChange={setFilters} />
      </div>

      {/* Always mounted, so the first announcement is read. */}
      <p role="status" className={announce ? 'mb-4 text-sm text-muted-foreground' : 'sr-only'}>
        {announce ? countLabel(results.length) : ''}
      </p>

      {error && !events ? (
        <div className="mx-auto max-w-md py-8">
          <LoadError what="os eventos" onRetry={() => refetch()} />
        </div>
      ) : filtering ? (
        <section aria-labelledby="resultado" className="mb-16">
          <SectionHeading id="resultado">Resultado</SectionHeading>
          {waiting ? (
            <EventGridSkeleton />
          ) : (
            <>
              {results.length > 0 ? (
                <EventGrid
                  events={results}
                  now={now}
                  status={(e) => (ongoingIds.has(e.id) ? 'ongoing' : undefined)}
                />
              ) : (
                <NoEvents filters={filters} onChange={setFilters} />
              )}
            </>
          )}
        </section>
      ) : (
        <>
          {sections.ongoing.length > 0 && (
            <AnimateOnScroll>
              <section aria-labelledby="agora" className="mb-16">
                <SectionHeading id="agora">
                  {/* Jade vivo: the spec's "live" dot. */}
                  <span className="inline-block h-3 w-3 rounded-full bg-primary motion-safe:animate-pulse" aria-hidden />
                  Acontecendo agora
                </SectionHeading>
                <EventGrid events={sections.ongoing} now={now} status="ongoing" />
              </section>
            </AnimateOnScroll>
          )}

          <AnimateOnScroll>
            <section aria-labelledby="proximos" className="mb-16">
              <SectionHeading id="proximos" more={{ href: '/events', label: 'Ver todos' }}>
                Próximos eventos
              </SectionHeading>
              {waiting ? (
                <EventGridSkeleton />
              ) : sections.thisWeek.length + sections.later.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center text-base text-muted-foreground">
                  Nenhum evento marcado por enquanto. Conheça as comunidades abaixo enquanto o próximo não sai.
                </p>
              ) : (
                <div className="space-y-10">
                  {sections.thisWeek.length > 0 && (
                    <div>
                      <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Esta semana</h3>
                      <EventGrid events={sections.thisWeek} now={now} />
                    </div>
                  )}
                  {sections.later.length > 0 && (
                    <div>
                      <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Mais adiante</h3>
                      <EventGrid events={sections.later} now={now} />
                    </div>
                  )}
                </div>
              )}
            </section>
          </AnimateOnScroll>

          <AnimateOnScroll>
            <section aria-labelledby="comunidades" className="mb-16">
              <SectionHeading id="comunidades" more={{ href: '/communities', label: 'Ver todas' }}>
                Comunidades em destaque
              </SectionHeading>
              <CommunityGrid featured={FEATURED_COMMUNITIES} />
            </section>
          </AnimateOnScroll>

          {(waiting || sections.past.length > 0) && (
            <AnimateOnScroll>
              <section aria-labelledby="passados">
                <SectionHeading id="passados" more={{ href: '/events#passados', label: 'Ver todos' }}>
                  Eventos passados
                </SectionHeading>
                {waiting ? (
                  <EventGridSkeleton />
                ) : (
                  <EventGrid events={sections.past.slice(0, PAST_ON_HOME)} now={now} status="past" />
                )}
              </section>
            </AnimateOnScroll>
          )}
        </>
      )}
    </>
  );
}
