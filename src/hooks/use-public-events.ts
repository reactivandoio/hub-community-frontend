'use client';

import { useQuery } from '@apollo/client';

import { GET_EVENTS, PUBLIC_EVENTS_PAGE } from '@/lib/queries';
import type { EventsResponse } from '@/lib/types';

/**
 * The public event list that discovery filters on the client. The BFF already hides unlisted events.
 * Variables stay identical everywhere (pagination included) so the home and /events share one cache entry.
 */
export function usePublicEvents() {
  const { data, loading, error, refetch } = useQuery<EventsResponse>(GET_EVENTS, {
    variables: { pagination: PUBLIC_EVENTS_PAGE, filters: {}, sort: [{ start_date: 'ASC' }] },
  });
  return { events: data?.events?.data, loading, error, refetch };
}
