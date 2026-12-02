import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { BottomSlotTarget } from '../bottom-slot';
import { EventDetails } from '../event-details';

const routerPush = vi.fn();

const base: Record<string, unknown> = {
  id: 'ev1',
  documentId: 'ev1',
  slug: 'meetup',
  title: 'Meetup',
  description: '',
  // Far in the future: a past event no longer offers "Quero ir" (REA-101).
  start_date: '2099-11-01T10:00:00.000Z',
  end_date: '2099-11-01T12:00:00.000Z',
  images: [],
  talks: [],
  communities: [],
  products: [
    { id: 'p1', name: 'Ingresso', enabled: true, batches: [{ id: 'b1', batch_number: 1, value: 5000, enabled: true }] },
  ],
};
let event: Record<string, unknown> = { ...base };

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: routerPush }) }));
vi.mock('next/image', () => ({ default: () => null }));
vi.mock('@/contexts/auth-context', () => ({ useAuth: () => ({ user: null, isAuthenticated: false }) }));
vi.mock('@/hooks/use-tracking', () => ({
  useTracking: () => ({ track: vi.fn() }),
  usePageVisitTracker: () => undefined,
}));
vi.mock('@/lib/analytics', () => ({ trackViewEventDetail: vi.fn() }));
vi.mock('@/components/add-to-calendar-button', () => ({ AddToCalendarButton: () => null }));
vi.mock('@/components/talk-card', () => ({ TalkCard: () => null }));
vi.mock('@/components/ui/expandable-rich-text', () => ({ ExpandableRichText: () => null }));
// Matched by operation name, like the signup page test.
vi.mock('@apollo/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@apollo/client')>();
  const name = (doc: any) => doc?.definitions?.[0]?.name?.value;
  return {
    ...actual,
    useQuery: (doc: any) =>
      name(doc) === 'GetEventBySlugOrId'
        ? { data: { eventBySlugOrId: event }, loading: false }
        : { data: undefined, loading: false, refetch: vi.fn() },
  };
});

beforeEach(() => {
  vi.clearAllMocks();
  event = { ...base };
  window.history.replaceState(null, '', '/events/meetup');
});

// REA-101 §8 Etapa 3: every signup button on the page comes from one decision (signupCta).
describe('EventDetails (REA-101 botões de inscrição)', () => {
  it('repete "Quero ir" depois da descrição, com o mesmo destino do topo', () => {
    event.description = 'Um encontro sobre React.';
    render(<EventDetails slugOrId="meetup" />);
    const about = screen.getByRole('heading', { name: 'Sobre o Evento' }).closest('section')!;
    expect(within(about).getByRole('link', { name: /Quero ir/ })).toHaveAttribute('href', '/events/meetup/signup');
    // Top, after the description and the side card.
    expect(screen.getAllByRole('link', { name: /Quero ir/ })).toHaveLength(3);
  });

  it('põe a barra do celular no slot da navegação inferior', () => {
    render(
      <>
        <BottomSlotTarget />
        <EventDetails slugOrId="meetup" />
      </>,
    );
    const slot = document.getElementById('bottom-slot')!;
    expect(within(slot).getByRole('link', { name: 'Quero ir' })).toHaveAttribute('href', '/events/meetup/signup');
    expect(within(slot).getByText('A partir de R$ 50,00 · 1º lote')).toBeInTheDocument();
  });

  it('evento que já passou: sem "Quero ir", sem barra e sem card', () => {
    event.start_date = '2020-11-01T10:00:00.000Z';
    event.end_date = '2020-11-01T12:00:00.000Z';
    event.description = 'Um encontro sobre React.';
    render(
      <>
        <BottomSlotTarget />
        <EventDetails slugOrId="meetup" />
      </>,
    );
    expect(screen.queryByRole('link', { name: /Quero ir/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Evento encerrado' })).toBeDisabled();
    expect(screen.getAllByRole('button', { name: 'Evento encerrado' })).toHaveLength(1);
    expect(document.getElementById('bottom-slot')).toBeEmptyDOMElement();
    // No bar, so no room reserved for it at the end of the page.
    expect(document.body).not.toHaveClass('has-bottom-slot');
    expect(screen.queryByRole('complementary', { name: 'Inscrição' })).toBeNull();
  });
});
