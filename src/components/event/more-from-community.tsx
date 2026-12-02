'use client';

import { useQuery } from '@apollo/client';
import { MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { GET_COMMUNITY_MORE_EVENTS } from '@/lib/queries';
import { adjustToBrazilTimezone } from '@/utils/event';

interface MoreEvent {
  id: string;
  slug?: string | null;
  title?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  images?: string[] | null;
  unlisted?: boolean | null;
  location?: { title?: string | null; city?: string | null } | null;
}

const LIMIT = 3;

/** Upcoming, listed events other than the current one, nearest first. */
export function pickMoreEvents(events: MoreEvent[], excludeId: string, now = new Date()): MoreEvent[] {
  const time = (e: MoreEvent) => (e.start_date ? new Date(e.start_date).getTime() : Infinity);
  return events
    .filter((e) => {
      if (e.id === excludeId || e.unlisted) return false;
      const end = e.end_date ?? e.start_date;
      return !end || new Date(end) >= now;
    })
    .sort((a, b) => time(a) - time(b))
    .slice(0, LIMIT);
}

export function MoreFromCommunity({ communitySlug, excludeId }: { communitySlug: string; excludeId: string }) {
  const { data, error } = useQuery(GET_COMMUNITY_MORE_EVENTS, { variables: { slugOrId: communitySlug } });
  const community = data?.communityBySlugOrId;
  // Secondary content: on error (or while loading, or empty) the section simply isn't there.
  if (error || !community) return null;
  const events = pickMoreEvents(community.events ?? [], excludeId);
  if (events.length === 0) return null;

  return (
    <section aria-labelledby="more-events-title" className="container mx-auto px-4 pb-10">
      <h2 id="more-events-title" className="font-display text-xl font-semibold text-foreground mb-4">
        Mais eventos de {community.title}
      </h2>
      <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {events.map((e) => (
          <li key={e.id}>
            <Link
              href={`/events/${e.slug || e.id}`}
              className="group block h-full overflow-hidden rounded-2xl border border-border bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Image
                src={e.images?.[0] || '/placeholder.svg'}
                alt=""
                width={400}
                height={225}
                className="aspect-video w-full object-cover"
                unoptimized
              />
              <div className="p-4 space-y-1">
                <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary-text">{e.title}</h3>
                {e.start_date && (
                  <p className="text-sm text-muted-foreground">
                    {adjustToBrazilTimezone(new Date(e.start_date)).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                )}
                {(e.location?.city || e.location?.title) && (
                  <p className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {e.location.city || e.location.title}
                  </p>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
