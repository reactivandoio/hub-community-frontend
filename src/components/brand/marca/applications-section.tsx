import type { ReactNode } from 'react';

import { EventCard } from '@/components/event-card';
import { DateBlock } from '@/components/event/date-block';
import { SignupBar } from '@/components/event/signup-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Event } from '@/lib/types';
import { signupCta } from '@/lib/signup-cta';
import { cn } from '@/lib/utils';

// Só classes de token, sem variantes dark:. Com darkMode: 'class', `dark:` casa com qualquer
// descendente de html.dark, inclusive dentro de um bloco .light (REA-101).
const BLOCKS = [
  { theme: 'light', title: 'Tema claro' },
  { theme: 'dark', title: 'Tema escuro' },
] as const;

const SOFT = 'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary';
const SUN = 'border-transparent bg-highlight text-highlight-foreground hover:bg-highlight';

// exemplo fictício
const EXAMPLE_EVENT = {
  id: 'exemplo',
  slug: 'exemplo',
  title: 'Encontro de comunidades',
  start_date: '2026-12-12T12:00:00Z',
  end_date: '2026-12-12T20:00:00Z',
  is_online: false,
  communities: [{ id: 'reactivando', title: 'Reactivando' }],
  talks: [],
  location: { id: 'anapolis', title: 'Anápolis', city: 'Anápolis' },
  signups_count: 42,
  products: [
    {
      id: 'ingresso',
      name: 'Ingresso',
      enabled: true,
      batches: [
        { id: 'lote-1', batch_number: 1, value: 0, enabled: true, half_price_eligible: false, valid_from: null, valid_until: null },
      ],
    },
  ],
} as unknown as Event;

// Fixed so the sample never turns into "inscrições encerradas".
const EXAMPLE_NOW = new Date('2026-12-01T12:00:00Z');
const EXAMPLE_CTA_SUMMARY = { kind: 'free' } as const;
const EXAMPLE_CTA = signupCta({
  eventPath: '/events/exemplo',
  hasInternalRegistration: true,
  signedUp: false,
  summary: EXAMPLE_CTA_SUMMARY,
});

/** The top of an event page on a phone, static: no image button and no second h1. */
function Example({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure className="space-y-2">
      {children}
      <figcaption className="text-sm text-muted-foreground">Exemplo: {label}</figcaption>
    </figure>
  );
}

function MiniTop() {
  return (
    <div data-testid="mini-topo" className="space-y-3">
      <div className="relative h-32 overflow-hidden rounded-2xl bg-muted">
        <DateBlock start={EXAMPLE_EVENT.start_date} className="absolute bottom-3 left-3" />
      </div>
      <p className="font-display text-xl font-bold text-foreground">{EXAMPLE_EVENT.title}</p>
      <span className="inline-block rounded-full bg-secondary px-3 py-1 text-[13px] font-semibold text-secondary-foreground">
        Presencial
      </span>
    </div>
  );
}

function Sample({ title, theme }: { title: string; theme: 'light' | 'dark' }) {
  return (
    <div
      data-testid={`app-${theme}`}
      className={cn(theme, 'space-y-5 rounded-2xl border border-border bg-background p-6 text-foreground')}
    >
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" className="h-11 rounded-full px-6">Ver comunidade</Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge className={SUN}>Gratuito</Badge>
        <Badge className={SOFT}>Online</Badge>
        <Badge className={SOFT}>Presencial</Badge>
        <Badge className={SUN}>Últimas vagas</Badge>
      </div>
      <Example label="Card de evento">
        <EventCard event={EXAMPLE_EVENT} now={EXAMPLE_NOW} preview />
      </Example>
      <Example label="Topo da página do evento">
        <MiniTop />
      </Example>
      <Example label="Barra de inscrição">
        <SignupBar summary={EXAMPLE_CTA_SUMMARY} slotsLeft={30} cta={EXAMPLE_CTA} ended={false} start_date={EXAMPLE_EVENT.start_date} variant="static" preview />
      </Example>
    </div>
  );
}

export function ApplicationsSection() {
  return (
    <section id="aplicacoes" aria-labelledby="aplicacoes-title" className="space-y-6">
      <h2 id="aplicacoes-title" className="font-display text-3xl font-bold tracking-tight">Aplicações</h2>
      <p className="text-muted-foreground">Os mesmos componentes do app, nos dois temas ao mesmo tempo.</p>
      <div className="grid gap-6 md:grid-cols-2">
        {BLOCKS.map((b) => (
          <Sample key={b.theme} {...b} />
        ))}
      </div>
    </section>
  );
}
