'use client';

import { useQuery } from '@apollo/client';
import React from 'react';

import { StaggerContainer, StaggerItem } from '@/components/animations';
import { EventCard } from '@/components/event-card';
import { useFilters } from '@/contexts/filter-context';
import { GET_EVENTS, PUBLIC_EVENTS_PAGE } from '@/lib/queries';
import { Event, EventsResponse } from '@/lib/types';
import { isEventOngoing } from '@/utils/event';

// estado, não marca (REA-101): green/red mark a status, so they stay out of the brand tokens.

export function OngoingEventsSection({
  onCountChange,
}: {
  onCountChange?: (count: number) => void;
}) {
  const { debouncedSearchTerm } = useFilters();

  const { data, error } = useQuery<EventsResponse>(GET_EVENTS, {
    variables: {
      pagination: PUBLIC_EVENTS_PAGE,
      filters: debouncedSearchTerm
        ? { title: { contains: debouncedSearchTerm } }
        : {},
    },
  });

  const events = data?.events?.data || [];
  const ongoingEvents = events.filter(event => {
    if (!event.start_date || !event.end_date) return false;
    return isEventOngoing(event.start_date, event.end_date);
  });

  React.useEffect(() => {
    if (onCountChange) {
      onCountChange(ongoingEvents.length);
    }
  }, [onCountChange, ongoingEvents.length]);

  if (error || ongoingEvents.length === 0) return null;

  return (
    <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {ongoingEvents.map((event: Event) => (
        <StaggerItem key={event.id} className="h-full">
          <EventCard event={event} status="ongoing" />
        </StaggerItem>
      ))}
    </StaggerContainer>
  );
}
