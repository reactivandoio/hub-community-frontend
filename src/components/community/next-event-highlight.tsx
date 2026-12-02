import { Calendar, MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { DateBlock } from '@/components/event/date-block';
import { GoingCount } from '@/components/event/going-count';
import { Button } from '@/components/ui/button';
import { safeHttpUrl } from '@/lib/community-link';
import { eventPriceSummary } from '@/lib/event-price';
import { ctaTracksSignup, hasInternalRegistration, signupCta } from '@/lib/signup-cta';
import type { Event } from '@/lib/types';

const TZ = 'America/Sao_Paulo';
const DAY = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });
const TIME = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });

function place(event: Event): string | null {
  if (event.is_online) return 'Online';
  const parts = [event.location?.title, event.location?.city].filter(Boolean);
  return parts.length ? [...new Set(parts)].join(' · ') : null;
}

interface NextEventHighlightProps {
  event: Event;
  /** Called on a click that moves toward signing up (the page tracks `signup_click`). */
  onSignupClick?: () => void;
}

/** REA-101 §8 Etapa 5: the community's next event, big, with the signup button. No hooks. */
export function NextEventHighlight({ event, onSignupClick }: NextEventHighlightProps) {
  const slug = event.slug || event.documentId || event.id;
  const href = `/events/${slug}`;
  // The same decision as the event page's buttons. This page does not know whether the person is
  // signed up, so it never says "Ver minha inscrição"; the signup page handles that.
  const cta = signupCta({
    eventPath: href,
    hasInternalRegistration: hasInternalRegistration(event.products),
    // Only http(s): the organizer's link never becomes a `javascript:` href.
    subscriptionLink: safeHttpUrl(event.subscription_link),
    signedUp: false,
    summary: eventPriceSummary(event.products, new Date()),
  });
  const onClick = ctaTracksSignup(cta) ? onSignupClick : undefined;
  const image = Array.isArray(event.images) && event.images.length > 0 ? event.images[0] : '/placeholder.svg';
  const start = event.start_date ? new Date(event.start_date) : null;
  const where = place(event);

  return (
    <article className="grid overflow-hidden rounded-2xl border border-border/60 bg-card text-card-foreground md:grid-cols-[3fr_2fr]">
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        {/* Decorative: the title is right beside. */}
        <Image src={image} alt="" fill unoptimized sizes="(min-width: 768px) 60vw, 100vw" className="object-cover" />
        {event.start_date && <DateBlock start={event.start_date} className="absolute bottom-3 left-3" />}
      </div>
      <div className="flex flex-col justify-center gap-4 p-5 md:p-6">
        <h3 className="font-display text-2xl font-semibold leading-tight text-foreground">
          <Link
            href={href}
            className="rounded-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {event.title}
          </Link>
        </h3>
        <ul className="space-y-1.5 text-sm text-foreground">
          {start && (
            <li className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-primary-text" aria-hidden />
              <span className="first-letter:uppercase">
                {DAY.format(start)}, {TIME.format(start)}
              </span>
            </li>
          )}
          {where && (
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-primary-text" aria-hidden />
              <span>{where}</span>
            </li>
          )}
        </ul>
        <GoingCount count={event.signups_count} />
        {/* No signup at all: no disabled button here, the title still leads to the event page.
            Button asChild, not buttonVariants(): this component also renders on the server (docs/lessons). */}
        {cta.href && (
          <Button asChild size="lg" className="w-full rounded-full sm:w-fit">
            {cta.external ? (
              <a href={cta.href} target="_blank" rel="noopener noreferrer" onClick={onClick}>
                {cta.label}
              </a>
            ) : (
              <Link href={cta.href} onClick={onClick}>
                {cta.label}
              </Link>
            )}
          </Button>
        )}
      </div>
    </article>
  );
}
