'use client';

import { useQuery } from '@apollo/client';

import { StaggerContainer, StaggerItem } from '@/components/animations';
import { EventCard } from '@/components/event-card';
import { useFilters } from '@/contexts/filter-context';
import { GET_EVENTS, PUBLIC_EVENTS_PAGE } from '@/lib/queries';
import { Event, EventsResponse } from '@/lib/types';

export function PastEventsSection() {
  const { debouncedSearchTerm } = useFilters();

  const { data, error } = useQuery<EventsResponse>(GET_EVENTS, {
    variables: {
      pagination: PUBLIC_EVENTS_PAGE,
      filters: debouncedSearchTerm
        ? { title: { contains: debouncedSearchTerm } }
        : {},
      sort: [{ createdAt: 'DESC' }],
    },
  });

  if (error) return null;

  const events = data?.events?.data || [];
  const validEvents = Array.isArray(events)
    ? events.filter(event => event && typeof event === 'object' && event.id)
    : [];

  const pastEvents = validEvents.filter(event => {
    if (!event.end_date) return false;
    return new Date(event.end_date) < new Date();
  });

  if (pastEvents.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-lg">
          {debouncedSearchTerm
            ? 'Nenhum evento passado encontrado com os filtros aplicados.'
            : 'Nenhum evento passado disponível no momento.'}
        </p>
      </div>
    );
  }

  return (
    <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {pastEvents.map((event: Event) => (
        <StaggerItem key={event.id} className="h-full">
          <EventCard event={event} status="past" />
        </StaggerItem>
      ))}
    </StaggerContainer>
  );
}
