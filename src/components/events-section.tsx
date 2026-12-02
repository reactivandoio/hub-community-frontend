'use client';

import { useMutation, useQuery } from '@apollo/client';
import React from 'react';

import { StaggerContainer, StaggerItem } from '@/components/animations';
import { EventCard } from '@/components/event-card';
import { LoadError } from '@/components/load-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExpandableRichText } from '@/components/ui/expandable-rich-text';
import { useAgenda } from '@/contexts/agenda-context';
import { useFilters } from '@/contexts/filter-context';
import { useWithLogin } from '@/contexts/login-prompt-context';
import { CREATE_AGENDA, GET_EVENTS, PUBLIC_EVENTS_PAGE } from '@/lib/queries';
import { Event, EventsResponse } from '@/lib/types';

export function EventsSection({
  onCountChange,
}: {
  onCountChange?: (count: number) => void;
}) {
  const { debouncedSearchTerm } = useFilters();
  const { agendas, refetchAgendas } = useAgenda();
  const withLogin = useWithLogin();

  const [createAgendaMutation] = useMutation(CREATE_AGENDA);

  const { data, error, refetch } = useQuery<EventsResponse>(GET_EVENTS, {
    variables: {
      pagination: PUBLIC_EVENTS_PAGE,
      filters: debouncedSearchTerm
        ? { title: { contains: debouncedSearchTerm } }
        : {},
      sort: [{ start_date: 'ASC' }],
    },
  });

  // Filter future events (events that haven't ended yet) and sort nearest first
  const futureEvents =
    (data?.events?.data?.filter(event => {
      if (!event.end_date) return true; // If no end date, consider it future
      const eventEndDate = new Date(event.end_date);
      const now = new Date();
      return eventEndDate >= now;
    }) || []).sort((a, b) => {
      const dateA = a.start_date ? new Date(a.start_date).getTime() : Infinity;
      const dateB = b.start_date ? new Date(b.start_date).getTime() : Infinity;
      return dateA - dateB;
    });

  // Call the onCountChange callback if provided
  React.useEffect(() => {
    if (onCountChange) {
      onCountChange(futureEvents.length);
    }
  }, [onCountChange, futureEvents.length]);

  // Helper function to check if event has already happened
  const isEventPast = (event: Event) => {
    if (!event.end_date) return false;
    const eventEndDate = new Date(event.end_date);
    const now = new Date();
    return eventEndDate < now;
  };

  // Helper function to check if event is in user's agenda
  const isEventInAgenda = (event: Event) => {
    return agendas.some(
      agenda => agenda.event?.documentId === event.documentId
    );
  };

  // Helper function to handle agenda creation
  const createAgenda = async (event: Event) => {
    try {
      await createAgendaMutation({
        variables: {
          input: {
            event: event.documentId,
            is_public: false,
          },
        },
      });
      // Refresh agendas after creation
      await refetchAgendas();
    } catch (error) {
      console.error('Error creating agenda:', error);
    }
  };

  // Signed out: the login opens over the list and the event goes to the agenda after it.
  const handleCreateAgenda = (event: Event) =>
    withLogin(() => createAgenda(event), 'Entre para salvar o evento na sua agenda');

  if (error) {
    console.error('Error loading events:', error);
    return (
      <div className="py-12 max-w-md mx-auto">
        <LoadError what="os eventos" onRetry={() => refetch()} />
      </div>
    );
  }

  if (futureEvents.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-lg">
          {debouncedSearchTerm
            ? 'Nenhum evento encontrado com os filtros aplicados.'
            : 'Nenhum evento disponível no momento.'}
        </p>
      </div>
    );
  }

  return (
    <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {futureEvents.map((event: Event) => (
        <StaggerItem key={event.id} className="h-full">
          <EventCard event={event} />
        </StaggerItem>
      ))}
    </StaggerContainer>
  );
}
