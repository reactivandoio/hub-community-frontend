'use client';

import { StaggerContainer, StaggerItem } from '@/components/animations';
import { EVENT_GRID_CLASS } from '@/components/discovery/event-grid-skeleton';
import { EventCard } from '@/components/event-card';
import type { Event } from '@/lib/types';
import { cn } from '@/lib/utils';

type Status = 'ongoing' | 'past';

interface EventGridProps {
  events: Event[];
  now: Date;
  /** One status for the whole grid, or decided per event (a filtered list mixes live and upcoming). */
  status?: Status | ((event: Event) => Status | undefined);
  className?: string;
}

export function EventGrid({ events, now, status, className }: EventGridProps) {
  return (
    <StaggerContainer className={cn(EVENT_GRID_CLASS, className)}>
      {events.map((event) => (
        <StaggerItem key={event.id} className="h-full">
          <EventCard event={event} now={now} status={typeof status === 'function' ? status(event) : status} />
        </StaggerItem>
      ))}
    </StaggerContainer>
  );
}
