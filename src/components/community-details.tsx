'use client';

import { useQuery } from '@apollo/client';
import { CalendarDays, ExternalLink, Instagram, Linkedin, MapPin, MessageCircle, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { MouseEvent } from 'react';

import { FadeIn } from '@/components/animations';
import { NextEventHighlight } from '@/components/community/next-event-highlight';
import { CommunityDetailsSkeleton } from '@/components/community-details-skeleton';
import { OrganizerAvatar, organizerDisplayName } from '@/components/community-organizers';
import { EventCard } from '@/components/event-card';
import { Badge } from '@/components/ui/badge';
import { ShareMenu } from '@/components/share-menu';
import { Button } from '@/components/ui/button';
import { ExpandableRichText } from '@/components/ui/expandable-rich-text';
import { useAuth } from '@/contexts/auth-context';
import { useLoginPrompt } from '@/contexts/login-prompt-context';
import { usePublicEvents } from '@/hooks/use-public-events';
import { useTracking } from '@/hooks/use-tracking';
import { joinLabel, safeHttpUrl } from '@/lib/community-link';
import { communityEvents } from '@/lib/event-communities';
import { GET_COMMUNITY_BY_SLUG_OR_ID } from '@/lib/queries';
import type { CommunityResponse, Event } from '@/lib/types';

import {
  getNextFutureEvents,
  getOngoingEvents,
  getPastEvents,
} from '../utils/event';

interface CommunityDetailsProps {
  slugOrId: string;
}

export function CommunityDetails({ slugOrId }: CommunityDetailsProps) {
  const { isAuthenticated } = useAuth();
  const { requestLogin } = useLoginPrompt();
  const { track } = useTracking();

  const { data, loading, error } = useQuery<CommunityResponse>(
    GET_COMMUNITY_BY_SLUG_OR_ID,
    {
      variables: { slugOrId },
    }
  );

  // The events come from the public list (same cache entry as the home), filtered by community:
  // `community.events` is shallow in the BFF and only carries ids.
  const { events: publicEvents, loading: eventsLoading } = usePublicEvents();

  if (loading || (eventsLoading && !publicEvents)) {
    return <CommunityDetailsSkeleton />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Erro ao carregar comunidade
          </h2>
          <p className="text-muted-foreground mb-4">
            Não foi possível carregar os detalhes da comunidade.
          </p>
          <Button
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.location.reload();
              }
            }}
          >
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  const community = data?.communityBySlugOrId;

  if (!community) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Comunidade não encontrada
          </h2>
          <p className="text-muted-foreground">
            A comunidade que você está procurando não existe ou foi removida.
          </p>
        </div>
      </div>
    );
  }

  const eventsToUse = communityEvents(publicEvents, community);

  const pastEvents = getPastEvents(eventsToUse) ?? [];
  const futureEvents = getNextFutureEvents(eventsToUse) ?? [];
  const ongoingEvents = getOngoingEvents(eventsToUse) ?? [];
  const [nextEvent, ...otherFutureEvents] = futureEvents;

  // The community has no city field. Show one only when every public event with a city agrees.
  const cities = new Set(eventsToUse.map(e => e.location?.city?.trim()).filter(Boolean));
  const city = cities.size === 1 ? [...cities][0] : null;
  // Counted on the public list shown below, never on the BFF relation (it may hold unlisted ids).
  const members = community.members_quantity > 0 ? plural(community.members_quantity, 'membro', 'membros') : null;
  const eventCount = eventsToUse.length > 0 ? plural(eventsToUse.length, 'evento', 'eventos') : null;
  // Same signup_click as the event page's "Quero ir".
  const trackSignupClick = (event: Event) =>
    track({
      eventType: 'signup_click',
      eventDocumentId: event.documentId,
      metadata: { route: `/events/${event.slug || event.documentId || event.id}/signup` },
    });

  const joinUrl = safeHttpUrl(community.links?.[0]?.url);
  const joinText = joinLabel(community.links?.[0]?.url);

  const handleJoinClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (isAuthenticated) return;
    // After the login the person is one click from the community link (a popup opened
    // without a click would be blocked).
    e.preventDefault();
    requestLogin({ reason: 'Entre para participar da comunidade' });
  };

  const socialLinks = SOCIAL.flatMap(({ media, label, Icon }) => {
    const found = community.links?.find(link => link.name?.toLowerCase() === media);
    const url = safeHttpUrl(found?.url);
    return url ? [{ media, label, url, Icon }] : [];
  });

  const cover = community.images?.[0];
  const tagline = typeof community.short_description === 'string' ? community.short_description : null;

  return (
    <FadeIn direction="up" duration={0.3}>
      <div className="min-h-screen bg-background">
        {/* Top: on the page background, so the text keeps the theme's AA pairs (no text over the photo). */}
        <header className="container mx-auto px-4 pt-4">
          {cover && (
            // Bounded frame, whole image: a wide banner fills it, a square logo sits centered on the
            // muted token background instead of being blown up and cropped.
            <div className="relative aspect-[3/1] max-h-72 w-full overflow-hidden rounded-2xl bg-muted">
              {/* Decorative: the name is right below. */}
              <Image src={cover} alt="" fill unoptimized priority sizes="100vw" className="object-contain" />
            </div>
          )}
          <div className="mt-6 max-w-4xl space-y-4">
            <h1 className="font-display text-3xl font-bold text-foreground md:text-4xl">{community.title}</h1>
            {tagline && <p className="text-base text-muted-foreground md:text-lg">{tagline}</p>}

            {(city || members || eventCount) && (
              <ul className="flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-foreground">
                {city && (
                  <li className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-primary-text" aria-hidden />
                    <span>{city}</span>
                  </li>
                )}
                {members && (
                  <li className="flex items-center gap-2">
                    <Users className="h-4 w-4 shrink-0 text-primary-text" aria-hidden />
                    <span>{members}</span>
                  </li>
                )}
                {eventCount && (
                  <li className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 shrink-0 text-primary-text" aria-hidden />
                    <span>{eventCount}</span>
                  </li>
                )}
              </ul>
            )}

            {community.organizers?.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Quem organiza</p>
                <ul className="flex flex-wrap gap-3">
                  {community.organizers.map(organizer => (
                    <li key={organizer.id}>
                      <Link
                        href={`/users/${organizer.username}`}
                        className="flex items-center gap-2 rounded-full border border-border py-1 pl-1 pr-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <OrganizerAvatar organizer={organizer} className="h-8 w-8 text-[13px]" decorative />
                        {organizerDisplayName(organizer)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              {joinUrl && joinText && (
                <Button asChild size="lg" className="w-full rounded-full sm:w-auto">
                  <a href={joinUrl} target="_blank" rel="noopener noreferrer" onClick={handleJoinClick}>
                    <ExternalLink className="h-4 w-4" aria-hidden />
                    {joinText}
                  </a>
                </Button>
              )}
              <ShareMenu className="w-full sm:w-auto" title={community.title} />
            </div>
          </div>
        </header>

        <div className="container mx-auto space-y-14 px-4 py-12">
          {ongoingEvents.length > 0 && (
            <section aria-labelledby="community-ongoing">
              <h2 id="community-ongoing" className={SECTION_TITLE}>
                Acontecendo agora
              </h2>
              <EventCardGrid events={ongoingEvents} status="ongoing" />
            </section>
          )}

          {/* 1. The next event, big, with the signup button. */}
          <section aria-labelledby="community-next">
            <h2 id="community-next" className={SECTION_TITLE}>
              Próximo evento
            </h2>
            {nextEvent ? (
              <NextEventHighlight event={nextEvent} onSignupClick={() => trackSignupClick(nextEvent)} />
            ) : (
              <p className="text-muted-foreground">Nenhum evento marcado por enquanto.</p>
            )}
          </section>

          {/* 2. The other upcoming events. */}
          {otherFutureEvents.length > 0 && (
            <section aria-labelledby="community-upcoming">
              <h2 id="community-upcoming" className={SECTION_TITLE}>
                Próximos eventos
              </h2>
              <EventCardGrid events={otherFutureEvents} />
            </section>
          )}

          {/* 3. About: description, tags and the community's networks. */}
          <section aria-labelledby="community-about">
            <h2 id="community-about" className={SECTION_TITLE}>
              Sobre
            </h2>
            <ExpandableRichText
              content={community.full_description || community.short_description}
              className="mb-6 max-w-3xl leading-relaxed text-muted-foreground"
            />
            {community.tags?.length > 0 && (
              <div className="mb-6 flex flex-wrap gap-2">
                {community.tags.map(tag => (
                  <Badge key={tag.id} variant="secondary">
                    {tag.value}
                  </Badge>
                ))}
              </div>
            )}
            {socialLinks.length > 0 && (
              <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Redes da comunidade">
                {socialLinks.map(link => (
                  <li key={link.media}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-sm font-medium text-primary-text hover:underline"
                    >
                      <link.Icon className="h-4 w-4" aria-hidden />
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 4. Past events. Talk materials (slides, recording) wait for the BFF: Talk has no such fields. */}
          {pastEvents.length > 0 && (
            <section aria-labelledby="community-past">
              <h2 id="community-past" className={SECTION_TITLE}>
                Eventos realizados
              </h2>
              <EventCardGrid events={pastEvents} status="past" />
            </section>
          )}
        </div>
      </div>
    </FadeIn>
  );
}

const SECTION_TITLE = 'font-display text-2xl font-semibold text-foreground mb-6';

const SOCIAL = [
  { media: 'whatsapp', label: 'WhatsApp', Icon: MessageCircle },
  { media: 'instagram', label: 'Instagram', Icon: Instagram },
  { media: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  { media: 'web', label: 'Site', Icon: ExternalLink },
] as const;

const plural = (n: number, one: string, many: string) =>
  `${n.toLocaleString('pt-BR')} ${n === 1 ? one : many}`;

/** Event grid of the community page: the same card as the home. */
function EventCardGrid({ events, status }: { events: Event[]; status?: 'ongoing' | 'past' }) {
  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {events.map(event => (
        <li key={event.id}>
          <EventCard event={event} status={status} />
        </li>
      ))}
    </ul>
  );
}
