import { InMemoryCache } from '@apollo/client';
import { MockedProvider } from '@apollo/client/testing';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { MORE_EVENTS_VARIABLES } from '@/components/event/more-from-community';
import { GET_EVENT_BY_SLUG_OR_ID, GET_EVENTS } from '@/lib/queries';

import { EventDetails } from '../event-details';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/contexts/auth-context', () => ({ useAuth: () => ({ user: null, isAuthenticated: false }) }));
vi.mock('@/hooks/use-tracking', () => ({
  useTracking: () => ({ track: vi.fn() }),
  usePageVisitTracker: () => undefined,
}));
vi.mock('@/lib/analytics', () => ({ trackViewEventDetail: vi.fn() }));
vi.mock('@/components/add-to-calendar-button', () => ({ AddToCalendarButton: () => null }));
vi.mock('@/components/talk-card', () => ({ TalkCard: () => null }));
vi.mock('@/components/ui/expandable-rich-text', () => ({ ExpandableRichText: () => null }));

const COMMUNITY = {
  __typename: 'Community', id: 'c1', slug: 'comu', title: 'Comu', short_description: null, full_description: null,
};
const LOCATION = {
  __typename: 'Location', id: 'L1', title: 'Hub Goiás', region: 'GO', latitude: null, longitude: null,
  google_maps_url: null, full_address: 'Rua 1, Goiânia', city: 'Goiânia',
};
const COVER = 'https://cdn.test/cover.jpg';

const openEvent = {
  __typename: 'Event',
  id: 'e1',
  documentId: 'doc-e1',
  slug: 'meetup',
  title: 'Meetup',
  description: null,
  start_date: '2099-11-01T10:00:00.000Z',
  end_date: '2099-11-01T12:00:00.000Z',
  images: [COVER],
  max_slots: null,
  subscription_link: 'https://sympla.com/e',
  is_online: false,
  call_link: null,
  unlisted: false,
  share_art_open: false,
  communities: [{ ...COMMUNITY, images: [] }],
  talks: [],
  products: [],
  location: LOCATION,
};

// The same event as it can come back nested in a list: shallow, no cover, no location.
// Before the fix, "Mais eventos" wrote this over Event:e1 and the cover and the map vanished.
const shallow = (id: string, extra: Record<string, unknown> = {}) => ({
  __typename: 'Event',
  id,
  documentId: `doc-${id}`,
  slug: id,
  title: `Evento ${id}`,
  description: null,
  start_date: '2099-12-01T10:00:00.000Z',
  end_date: '2099-12-01T12:00:00.000Z',
  images: [],
  unlisted: false,
  communities: [COMMUNITY],
  talks: [],
  location: null,
  ...extra,
});

const mocks = [
  {
    request: { query: GET_EVENT_BY_SLUG_OR_ID, variables: { slugOrId: 'meetup' } },
    result: { data: { eventBySlugOrId: openEvent } },
  },
  {
    request: { query: GET_EVENTS, variables: MORE_EVENTS_VARIABLES },
    result: {
      data: {
        events: {
          __typename: 'EventsResponse',
          data: [shallow('e1', { title: 'Meetup' }), shallow('e2')],
        },
      },
    },
  },
];

describe('EventDetails + Mais eventos com um InMemoryCache real (REA-101 C1)', () => {
  it('a lista de "Mais eventos" não apaga a capa nem o local do evento aberto', async () => {
    const cache = new InMemoryCache();
    render(
      <MockedProvider mocks={mocks} cache={cache}>
        <EventDetails slugOrId="meetup" />
      </MockedProvider>,
    );

    // "Mais eventos" loaded (and, before the fix, already overwrote Event:e1).
    const more = await screen.findByRole('heading', { name: 'Mais eventos de Comu' });
    expect(within(more.closest('section')!).getByText('Evento e2')).toBeInTheDocument();
    await new Promise((r) => setTimeout(r, 20));

    const cached = cache.readQuery<{ eventBySlugOrId: typeof openEvent }>({
      query: GET_EVENT_BY_SLUG_OR_ID,
      variables: { slugOrId: 'meetup' },
    });
    expect(cached?.eventBySlugOrId.images).toEqual([COVER]);
    expect(cached?.eventBySlugOrId.location).toMatchObject({ title: 'Hub Goiás', city: 'Goiânia' });

    // And on screen: the cover and the location section are still there.
    const cover = screen.getByRole('button', { name: 'Ver imagem de Meetup' });
    expect(cover.getAttribute('style')).toContain(COVER);
    expect(screen.getByRole('heading', { name: 'Localização' })).toBeInTheDocument();
  });
});
