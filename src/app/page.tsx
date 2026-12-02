import { Suspense } from 'react';

import { HomeDiscovery } from '@/components/discovery/home-discovery';
import { DiscoveryBarSkeleton, EventGridSkeleton } from '@/components/discovery/event-grid-skeleton';
import { InstallBanner } from '@/components/install-banner';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 pt-6 pb-12">
        <div className="mx-auto mb-4 max-w-2xl">
          <InstallBanner />
        </div>

        <header className="mx-auto mb-8 max-w-2xl px-4 text-center">
          <h1 className="mb-4 font-display text-3xl font-bold leading-tight text-foreground md:text-4xl">
            Encontre sua comunidade.{' '}
            <br className="hidden sm:block" />
            Apareça no próximo encontro.
          </h1>
          <p className="mx-auto max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
            A casa open source da sua comunidade.
          </p>
        </header>

        {/* useSearchParams (filters in the URL) needs a Suspense boundary in the App Router. */}
        <Suspense
          fallback={
            <>
              <div className="mx-auto mb-12 max-w-3xl">
                <DiscoveryBarSkeleton />
              </div>
              <EventGridSkeleton />
            </>
          }
        >
          <HomeDiscovery />
        </Suspense>
      </div>
    </main>
  );
}
