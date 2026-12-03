import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

// Lives here, not in the 'use client' grid: a server page that imports it would get a client reference
// instead of the string (docs/lessons/2026-12-01-buttonvariants-no-servidor.md).
export const EVENT_GRID_CLASS = 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3';

/** Same shape as EventCard: the 1200×630 cover, then the date block beside chips, two-line title, time and community. */
export function EventGridSkeleton({ count = 3, className }: { count?: number; className?: string }) {
  return (
    <div className={cn(EVENT_GRID_CLASS, className)} aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-border/60 bg-card">
          <Skeleton className="aspect-[1200/630] w-full rounded-none" />
          <div className="flex gap-3 p-4">
            <Skeleton className="h-[72px] w-[3.75rem] shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <div className="flex gap-1.5">
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-5 w-11/12" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Fallback for the search bar while the URL filters load. */
export function DiscoveryBarSkeleton() {
  return (
    <div className="space-y-3" aria-hidden>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Skeleton className="h-12 flex-1 rounded-full" />
        <Skeleton className="h-12 rounded-full sm:w-56" />
      </div>
      <div className="flex flex-wrap gap-2">
        {['w-28', 'w-24', 'w-20', 'w-24'].map((w, i) => (
          <Skeleton key={i} className={cn('h-9 rounded-full', w)} />
        ))}
      </div>
    </div>
  );
}
