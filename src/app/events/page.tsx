import { Sparkles } from 'lucide-react';
import { Suspense } from 'react';

import { FadeIn } from '@/components/animations';
import { EventsDiscovery } from '@/components/discovery/events-discovery';
import { DiscoveryBarSkeleton, EventGridSkeleton } from '@/components/discovery/event-grid-skeleton';

export default function EventsPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border/40 bg-card/30">
        <div className="container mx-auto px-4 pt-24 pb-8 lg:pt-8">
          <FadeIn direction="up" duration={0.3}>
            <div className="max-w-3xl">
              <div className="mb-2 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <Sparkles className="h-5 w-5 text-primary-text" aria-hidden />
                </div>
                <h1 className="font-display text-3xl font-bold text-foreground">Eventos</h1>
              </div>
              <p className="ml-[52px] text-muted-foreground">
                Workshops, palestras, meetups e conferências de tecnologia
              </p>
            </div>
          </FadeIn>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* useSearchParams (filters in the URL) needs a Suspense boundary in the App Router. */}
        <Suspense
          fallback={
            <>
              <div className="mb-8 max-w-3xl">
                <DiscoveryBarSkeleton />
              </div>
              <EventGridSkeleton count={6} />
            </>
          }
        >
          <EventsDiscovery />
        </Suspense>
      </div>
    </div>
  );
}
