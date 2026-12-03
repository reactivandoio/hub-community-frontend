import Link from 'next/link';
import type { ReactNode } from 'react';

import { DateBlock } from '@/components/event/date-block';
import { EventCover, PLACEHOLDER } from '@/components/event/event-cover';
import { GoingCount } from '@/components/event/going-count';
import { eventPriceSummary } from '@/lib/event-price';
import type { Event } from '@/lib/types';
import { cn } from '@/lib/utils';

const TZ = 'America/Sao_Paulo';
const WHEN = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });

// §4.7: "Acontecendo agora" is a brand badge (Jade, Jade vivo in dark; the pair is "botão primário" in
// CONTRAST_PAIRS). estado, não marca (REA-101): zinc marks the finished status, out of the brand tokens.
const STATUS = {
  ongoing: { label: 'Acontecendo agora', className: 'bg-primary text-primary-foreground', live: true },
  past: { label: 'Finalizado', className: 'bg-zinc-600 text-white', live: false },
} as const;

// Preview: same classes, but a plain div (no href, not focusable).
function Wrapper({ href, preview, ...props }: { href: string; preview: boolean; className: string; children: ReactNode }) {
  return preview ? <div {...props} /> : <Link href={href} {...props} />;
}

interface EventCardProps {
  event: Event;
  now?: Date;
  /** Lists of live and finished events show their status badge first among the chips. */
  status?: keyof typeof STATUS;
  /** Illustration only (the /marca page): the same card, but not a link and not focusable. */
  preview?: boolean;
}

/** The one event card, used wherever events are listed. A server component: no hooks. */
export function EventCard({ event, now = new Date(), status, preview = false }: EventCardProps) {
  const price = eventPriceSummary(event.products, now);
  const href = `/events/${event.slug || event.documentId || event.id}`;
  const image = Array.isArray(event.images) && event.images.length > 0 ? event.images[0] : PLACEHOLDER;
  const when = event.start_date ? WHEN.format(new Date(event.start_date)) : null;
  const community = event.communities?.[0]?.title;
  const state = status ? STATUS[status] : null;

  return (
    <Wrapper
      href={href}
      preview={preview}
      className={cn(
        'group block h-full overflow-hidden rounded-2xl border border-border/60 bg-card text-card-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        !preview && 'hover:border-primary/40',
      )}
    >
      <EventCover
        src={image}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        imageClassName={cn(
          !preview && 'motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.02]',
          status === 'past' && 'opacity-80',
          status === 'past' && !preview && 'group-hover:opacity-100',
        )}
      />
      {/* REA-112: the date and the status badge sit below the art, never over it. */}
      <div className="flex gap-3 p-4">
        {event.start_date && (
          <DateBlock start={event.start_date} className="h-fit w-[3.75rem] shrink-0 border border-border/60 bg-muted/60 px-0 shadow-none" />
        )}
        <div className="flex min-w-0 flex-1 flex-col space-y-2">
          <div className="flex flex-wrap gap-1.5 text-[13px] font-medium">
            {state && (
              <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold', state.className)}>
                {state.live && (
                  <span data-live-dot aria-hidden className="h-2 w-2 rounded-full bg-current motion-safe:animate-pulse" />
                )}
                {state.label}
              </span>
            )}
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-secondary-foreground">
              {event.is_online ? 'Online' : 'Presencial'}
            </span>
            {price?.kind === 'free' && (
              <span className="rounded-full bg-highlight px-2.5 py-0.5 text-highlight-foreground">Gratuito</span>
            )}
          </div>
          <h3 className="font-display text-lg font-semibold leading-snug text-foreground line-clamp-2">{event.title}</h3>
          <p className="text-sm text-muted-foreground">
            {when}
            {event.location?.city || event.location?.title ? ` · ${event.location.city || event.location.title}` : ''}
          </p>
          {community && <p className="text-sm text-foreground">por {community}</p>}
          <GoingCount count={event.signups_count} />
        </div>
      </div>
    </Wrapper>
  );
}
