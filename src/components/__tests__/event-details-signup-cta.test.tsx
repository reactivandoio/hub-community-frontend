import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { BottomSlotTarget } from '../bottom-slot';
import { EventDetails } from '../event-details';

const routerPush = vi.fn();
const track = vi.fn();
const auth = { user: null as { email: string } | null, isAuthenticated: false };
let signedUp = false;

const base: Record<string, unknown> = {
  id: 'ev1',
  documentId: 'ev1',
  slug: 'meetup',
  title: 'Meetup',
  description: '',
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
vi.mock('@/contexts/auth-context', () => ({ useAuth: () => auth }));
vi.mock('@/hooks/use-tracking', () => ({
  useTracking: () => ({ track }),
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
    useQuery: (doc: any) => {
      if (name(doc) === 'GetEventBySlugOrId') return { data: { eventBySlugOrId: event }, loading: false };
      if (name(doc) === 'IsUserSignedUp' && signedUp) {
        return { data: { isUserSignedUp: { is_signed_up: true, call_link: null } }, loading: false };
      }
      return { data: undefined, loading: false, refetch: vi.fn() };
    },
  };
});

const PAST = { start_date: '2020-11-01T10:00:00.000Z', end_date: '2020-11-01T12:00:00.000Z' };

function renderPage() {
  return render(
    <>
      <BottomSlotTarget />
      <EventDetails slugOrId="meetup" />
    </>,
  );
}

const queroIr = () => screen.queryAllByRole('link', { name: /Quero ir/ });
const signupGrid = () => document.querySelector('.lg\\:grid-cols-\\[minmax\\(0\\2c 1fr\\)_320px\\]');

beforeEach(() => {
  vi.clearAllMocks();
  event = { ...base };
  signedUp = false;
  auth.user = null;
  auth.isAuthenticated = false;
  window.history.replaceState(null, '', '/events/meetup');
});

// REA-101 §8 Etapa 3: every signup button on the page comes from one decision (signupCta),
// and that decision never blocks what the old page allowed.
describe('EventDetails (REA-101 botões de inscrição)', () => {
  it('repete "Quero ir" depois da descrição, com o mesmo destino do topo', () => {
    event.description = 'Um encontro sobre React.';
    renderPage();
    const about = screen.getByRole('heading', { name: 'Sobre o Evento' }).closest('section')!;
    expect(within(about).getByRole('link', { name: /Quero ir/ })).toHaveAttribute('href', '/events/meetup/signup');
    // Top, after the description, side card and mobile bar.
    expect(queroIr()).toHaveLength(4);
    for (const link of queroIr()) expect(link).toHaveAttribute('href', '/events/meetup/signup');
    expect(signupGrid()).not.toBeNull();
  });

  it('põe a barra do celular no slot da navegação inferior', () => {
    renderPage();
    const slot = document.getElementById('bottom-slot')!;
    expect(within(slot).getByRole('link', { name: 'Quero ir' })).toHaveAttribute('href', '/events/meetup/signup');
    expect(within(slot).getByText('A partir de R$ 50,00 · 1º lote')).toBeInTheDocument();
  });

  it('lotes com valid_until vencido: continua "Quero ir" para /signup, sem "encerradas"', () => {
    event.products = [
      {
        id: 'p1', name: 'Ingresso', enabled: true,
        batches: [{ id: 'b1', batch_number: 1, value: 5000, enabled: true, valid_until: '2020-01-01T00:00:00.000Z' }],
      },
    ];
    renderPage();
    expect(queroIr().length).toBeGreaterThan(0);
    for (const link of queroIr()) expect(link).toHaveAttribute('href', '/events/meetup/signup');
    expect(screen.queryByText(/encerrad/i)).toBeNull();
  });

  it('evento que já passou, sem inscrição: o botão do topo continua ativo', () => {
    Object.assign(event, PAST);
    renderPage();
    const links = queroIr();
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', '/events/meetup/signup');
    expect(screen.queryByText('Evento encerrado')).toBeNull();
  });

  it('evento que já passou: sem barra, sem card, sem botão repetido e sem coluna vazia', () => {
    Object.assign(event, PAST, { description: 'Um encontro sobre React.' });
    renderPage();
    expect(document.getElementById('bottom-slot')).toBeEmptyDOMElement();
    expect(document.body).not.toHaveClass('has-bottom-slot');
    expect(screen.queryByRole('complementary', { name: 'Inscrição' })).toBeNull();
    const about = screen.getByRole('heading', { name: 'Sobre o Evento' }).closest('section')!;
    expect(within(about).queryByRole('link')).toBeNull();
    expect(signupGrid()).toBeNull();
  });

  it('registra signup_click em "Quero ir"', () => {
    renderPage();
    fireEvent.click(queroIr()[0]);
    expect(track).toHaveBeenCalledWith(expect.objectContaining({ eventType: 'signup_click' }));
  });

  it('não registra signup_click em "Ver minha inscrição"', () => {
    signedUp = true;
    auth.user = { email: 'a@b.c' };
    auth.isAuthenticated = true;
    renderPage();
    const links = screen.getAllByRole('link', { name: /Ver minha inscrição/ });
    links.forEach((l) => fireEvent.click(l));
    expect(track).not.toHaveBeenCalledWith(expect.objectContaining({ eventType: 'signup_click' }));
  });

  it('só produtos ocultos e um link externo: o botão vai para o link externo', () => {
    event.products = [
      {
        id: 'p1', name: 'Convite', enabled: true, can_be_listed: false,
        batches: [{ id: 'b1', batch_number: 1, value: 0, enabled: true }],
      },
    ];
    event.subscription_link = 'https://sympla.com/e';
    renderPage();
    const links = queroIr();
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link).toHaveAttribute('href', 'https://sympla.com/e');
      expect(link).toHaveAttribute('target', '_blank');
    }
  });

  // REA-101 Etapa 7: the organizer's link goes through safeHttpUrl, like the community page does.
  it.each(['javascript:alert(1)', 'data:text/html,oi', 'ftp://exemplo.com/e', 'sympla.com/e'])(
    'link externo que não é http(s) (%s): nunca vira botão',
    (link) => {
      Object.assign(event, {
        products: [],
        subscription_link: link,
        description: 'Um encontro sobre React.',
      });
      renderPage();
      expect(queroIr()).toHaveLength(0);
      expect(document.querySelector(`a[href="${link}"]`)).toBeNull();
      expect(screen.getAllByRole('button', { name: 'Inscrição indisponível' })).toHaveLength(1);
    },
  );

  it('sem inscrição interna nem link: só um botão desabilitado "Inscrição indisponível" no topo', () => {
    Object.assign(event, { products: [], subscription_link: null, description: 'Um encontro sobre React.' });
    renderPage();
    const buttons = screen.getAllByRole('button', { name: 'Inscrição indisponível' });
    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toBeDisabled();
    expect(queroIr()).toHaveLength(0);
    // No mobile bar, no side card, no repeated button, no empty column.
    expect(document.getElementById('bottom-slot')).toBeEmptyDOMElement();
    expect(document.body).not.toHaveClass('has-bottom-slot');
    expect(screen.queryByRole('complementary', { name: 'Inscrição' })).toBeNull();
    const about = screen.getByRole('heading', { name: 'Sobre o Evento' }).closest('section')!;
    expect(within(about).queryByRole('button', { name: 'Inscrição indisponível' })).toBeNull();
    expect(signupGrid()).toBeNull();
    // It never had a signup, so it was never "closed".
    expect(screen.queryByText(/encerrad/i)).toBeNull();
  });
});
