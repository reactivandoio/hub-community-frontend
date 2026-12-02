'use client';

import { useQuery } from '@apollo/client';

import { EventCard } from '@/components/event-card';
import { GET_EVENTS, PUBLIC_EVENTS_PAGE } from '@/lib/queries';
import type { Event } from '@/lib/types';

interface MoreEvent {
  id: string;
  slug?: string | null;
  title?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  images?: string[] | null;
  unlisted?: boolean | null;
  communities?: { id: string | number }[] | null;
  location?: { title?: string | null; city?: string | null } | null;
}

const LIMIT = 3;

/** Same call as the home's events list (public `events`, nearest first). */
export const MORE_EVENTS_VARIABLES = { filters: {}, sort: [{ start_date: 'ASC' }], pagination: PUBLIC_EVENTS_PAGE };

/** Upcoming, listed events of the community other than the current one, nearest first. */
export function pickMoreEvents<T extends MoreEvent>(
  events: T[],
  communityId: string,
  excludeId: string,
  now = new Date(),
): T[] {
  const time = (e: T) => (e.start_date ? new Date(e.start_date).getTime() : Infinity);
  return events
    .filter((e) => {
      if (e.id === excludeId || e.unlisted) return false;
      if (!e.communities?.some((c) => String(c.id) === communityId)) return false;
      const end = e.end_date ?? e.start_date;
      return !end || new Date(end) >= now;
    })
    .sort((a, b) => time(a) - time(b))
    .slice(0, LIMIT);
}

interface MoreFromCommunityProps {
  communityId: string;
  communityTitle: string;
  excludeId: string;
}

export function MoreFromCommunity({ communityId, communityTitle, excludeId }: MoreFromCommunityProps) {
  // Not `communityBySlugOrId.events`: the BFF fills that relation shallowly (no images, no location),
  // and those Event:<id> entries overwrote the open event in the cache (cover and map vanished).
  // The `community` filter is rejected by the BFF ("Invalid key community"), so we filter here.
  // no-cache: this list never writes over the event being viewed (docs/lessons, 2026-12-02).
  const { data, error } = useQuery<{ events?: { data?: Event[] } }>(GET_EVENTS, {
    variables: MORE_EVENTS_VARIABLES,
    fetchPolicy: 'no-cache',
  });
  // Secondary content: on error (or while loading, or empty) the section simply isn't there.
  if (error || !data) return null;
  const events = pickMoreEvents(data.events?.data ?? [], communityId, excludeId);
  if (events.length === 0) return null;

  return (
    <section aria-labelledby="more-events-title" className="container mx-auto px-4 pb-10">
      <h2 id="more-events-title" className="font-display text-xl font-semibold text-foreground mb-4">
        Mais eventos de {communityTitle}
      </h2>
      {/* The same card as the home and /events. */}
      <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {events.map((e) => (
          <li key={e.id}>
            <EventCard event={e} />
          </li>
        ))}
      </ul>
    </section>
  );
}
