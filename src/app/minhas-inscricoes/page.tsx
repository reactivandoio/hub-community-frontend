'use client';

import { useQuery } from '@apollo/client';
import { Ticket } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

import { FadeIn } from '@/components/animations';
import { LoadError } from '@/components/load-error';
import { LoginRequired } from '@/components/login-required';
import { SignupRow, SignupRowSkeleton } from '@/components/my-signups/signup-row';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/auth-context';
import { MY_SIGNUPS_ENABLED } from '@/lib/features';
import { groupMySignups, type MySignup } from '@/lib/my-signups';
import { MY_SIGNUPS_LIST } from '@/lib/queries';

/** REA-101 Etapa 6. Behind MY_SIGNUPS_ENABLED until the BFF ships `mySignups` (spec §8). */
export default function MySignupsPage() {
  if (!MY_SIGNUPS_ENABLED) return <ComingSoon />;
  return <MySignups />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="container mx-auto max-w-3xl px-4 pb-32 pt-8 sm:px-6 lg:pb-12">
      <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">Minhas inscrições</h1>
      <div className="mt-6">{children}</div>
    </main>
  );
}

function EventsLink({ children }: { children: React.ReactNode }) {
  return (
    <Button asChild className="mt-5 rounded-full">
      <Link href="/events">{children}</Link>
    </Button>
  );
}

function ComingSoon() {
  return (
    <Shell>
      <section className="rounded-2xl border border-border bg-card p-8 text-center">
        <Ticket className="mx-auto h-10 w-10 text-primary-text" aria-hidden />
        <h2 className="mt-4 font-display text-xl font-semibold text-foreground">Em breve</h2>
        <p className="mx-auto mt-2 max-w-md text-muted-foreground">
          Logo você vai ver aqui todas as suas inscrições, com o QR de entrada e os certificados. Enquanto isso, o
          ingresso de cada evento continua no seu e-mail e na página do evento.
        </p>
        <EventsLink>Ver próximos eventos</EventsLink>
      </section>
    </Shell>
  );
}

type Tab = 'upcoming' | 'past' | 'pending';

function MySignups() {
  const { isAuthenticated, isHydrated, isLoading } = useAuth();
  const { data, loading, error, refetch } = useQuery<{ mySignups: MySignup[] }>(MY_SIGNUPS_LIST, {
    skip: !isAuthenticated,
    // Shallow `event`: never written to the normalized cache (Apollo lesson 2026-12-02).
    fetchPolicy: 'no-cache',
  });
  const [tab, setTab] = useState<Tab>('upcoming');
  const groups = useMemo(() => groupMySignups(data?.mySignups ?? [], new Date()), [data]);

  if (!isAuthenticated) {
    if (isLoading || !isHydrated) return null;
    return <LoginRequired title="Entre para ver suas inscrições" />;
  }

  if (error && !data) {
    return (
      <Shell>
        <LoadError what="suas inscrições" onRetry={() => refetch()} />
      </Shell>
    );
  }

  if (loading && !data) {
    return (
      <Shell>
        <div className="space-y-3" aria-busy="true" aria-label="Carregando suas inscrições">
          {[0, 1, 2].map((i) => (
            <SignupRowSkeleton key={i} />
          ))}
        </div>
      </Shell>
    );
  }

  const total = groups.upcoming.length + groups.past.length + groups.pending.length;
  if (total === 0) {
    return (
      <Shell>
        <section className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-foreground">Você ainda não tem inscrições. Que tal começar por aqui?</p>
          <EventsLink>Ver eventos</EventsLink>
        </section>
      </Shell>
    );
  }

  const hasPending = groups.pending.length > 0;
  const active: Tab = tab === 'pending' && !hasPending ? 'upcoming' : tab;

  return (
    <Shell>
      <Tabs value={active} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl sm:w-auto">
          <TabsTrigger value="upcoming">Próximas</TabsTrigger>
          <TabsTrigger value="past">Passadas</TabsTrigger>
          {hasPending && <TabsTrigger value="pending">Pagamentos pendentes</TabsTrigger>}
        </TabsList>
        <TabsContent value="upcoming">
          <List items={groups.upcoming} past={false} empty="Você não tem inscrições em eventos que ainda vão acontecer." />
        </TabsContent>
        <TabsContent value="past">
          <List items={groups.past} past empty="Os eventos de que você participou aparecem aqui depois que acabam." />
        </TabsContent>
        {hasPending && (
          <TabsContent value="pending">
            <List items={groups.pending} past={false} empty="" />
          </TabsContent>
        )}
      </Tabs>
    </Shell>
  );
}

function List({ items, past, empty }: { items: MySignup[]; past: boolean; empty: string }) {
  if (items.length === 0) {
    return (
      <div className="mt-4 rounded-2xl border border-border bg-card p-6 text-center">
        <p className="text-muted-foreground">{empty}</p>
        {!past && <EventsLink>Ver eventos</EventsLink>}
      </div>
    );
  }
  return (
    <FadeIn direction="up" duration={0.25}>
      <ul className="mt-4 space-y-3">
        {items.map((s) => (
          <li key={s.id}>
            <SignupRow signup={s} past={past} />
          </li>
        ))}
      </ul>
    </FadeIn>
  );
}
