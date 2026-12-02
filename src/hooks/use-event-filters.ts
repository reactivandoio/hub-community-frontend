'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';

import { type EventFilters, parseEventFilters, serializeEventFilters } from '@/lib/event-filters';

/**
 * The discovery filters, kept in the URL (?q=&cidade=&quando=&formato=&preco=) so a filtered link can be shared.
 *
 * Writes go through `window.history.replaceState`, which the App Router syncs with `useSearchParams`
 * (Next ≥ 14.1): no history entry, no scroll, and no server round trip per keystroke — `router.replace`
 * would fetch the page's RSC payload on every letter typed in the search box.
 *
 * Needs a `<Suspense>` boundary above it (useSearchParams).
 */
export function useEventFilters(): [EventFilters, (patch: Partial<EventFilters>) => void] {
  const params = useSearchParams();
  const pathname = usePathname();
  const filters = useMemo(() => parseEventFilters(new URLSearchParams(params.toString())), [params]);
  const update = useCallback(
    (patch: Partial<EventFilters>) => {
      const qs = serializeEventFilters({ ...filters, ...patch });
      window.history.replaceState(null, '', qs ? `${pathname}?${qs}` : pathname);
    },
    [filters, pathname],
  );
  return [filters, update];
}
