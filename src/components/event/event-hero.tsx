import { Calendar, MapPin, ZoomIn } from 'lucide-react';
import type { ReactNode } from 'react';

import { DateBlock } from '@/components/event/date-block';
import { GoingCount } from '@/components/event/going-count';
import { HostedBy } from '@/components/event/hosted-by';
import { eventPriceSummary, priceLabel } from '@/lib/event-price';
import type { Product } from '@/lib/types';

const TZ = 'America/Sao_Paulo';

interface HeroEvent {
  title?: unknown;
  start_date: string;
  end_date: string;
  images?: string[];
  is_online?: boolean;
  location?: { title?: string; city?: string } | null;
  communities?: { id: string; title: string; slug?: string }[];
  products?: Product[];
  signups_count?: number | null;
}

interface EventHeroProps {
  event: HeroEvent;
  onOpenImage: () => void;
  /** Price line chosen by the page (signupPriceLine); defaults to the plain price label. */
  price?: string | null;
  /** Ações da página (botão primário, compartilhar…): o fluxo de dados continua em event-details. */
  children?: ReactNode;
}

function formatBadge(event: HeroEvent): string | null {
  if (event.is_online && event.location) return 'Híbrido';
  if (event.is_online) return 'Online';
  if (event.location) return 'Presencial';
  return null;
}

export function EventHero({ event, onOpenImage, price: priceOverride, children }: EventHeroProps) {
  const start = new Date(event.start_date);
  const end = new Date(event.end_date);
  const day = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('pt-BR', { timeZone: TZ, ...o });
  const time = (d: Date) => d.toLocaleTimeString('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  const isMultiDay = day(start, {}) !== day(end, {});
  const fullDate = day(start, { weekday: 'long', day: 'numeric', month: 'long' });
  const when = isMultiDay
    ? `${fullDate}, ${time(start)} até ${day(end, { day: 'numeric', month: 'long' })}, ${time(end)}`
    : `${fullDate}, ${time(start)} às ${time(end)}`;
  const badge = formatBadge(event);
  const place = event.location ? event.location.title || event.location.city || 'A definir' : null;
  const price = priceOverride !== undefined ? priceOverride : priceLabel(eventPriceSummary(event.products, new Date()));
  const title = typeof event.title === 'string' ? event.title : 'Evento';

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-4 pt-4">
      <div className="relative">
        <button
          type="button"
          onClick={onOpenImage}
          aria-label={`Ver imagem de ${title}`}
          className="group relative block h-56 w-full overflow-hidden rounded-2xl bg-muted bg-cover bg-center md:h-72 lg:h-96"
          style={{ backgroundImage: `url(${event.images?.[0] || '/placeholder.jpg'})` }}
        >
          <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-[13px] text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <ZoomIn className="h-3.5 w-3.5" aria-hidden />
            Ver imagem
          </span>
        </button>
        <DateBlock start={event.start_date} className="absolute bottom-3 left-3" />
      </div>

      <div className="mt-6 max-w-4xl space-y-4">
        <h1 className="font-display text-3xl font-bold text-foreground md:text-4xl">{title}</h1>
        {badge && (
          <span className="inline-block rounded-full bg-secondary px-3 py-1 text-[13px] font-semibold text-secondary-foreground">
            {badge}
          </span>
        )}
        <ul className="space-y-1.5 text-sm text-foreground">
          <li className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-primary-text" aria-hidden />
            <span className="block first-letter:uppercase">{when}</span>
          </li>
          {place && (
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-primary-text" aria-hidden />
              <span>{place}</span>
            </li>
          )}
        </ul>
        <HostedBy communities={event.communities ?? []} />
        {(price || (event.signups_count ?? 0) >= 10) && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {price && <p className="text-base font-semibold text-foreground">{price}</p>}
            <GoingCount count={event.signups_count} />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
