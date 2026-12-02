import { MockedProvider } from '@apollo/client/testing';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MORE_EVENTS_VARIABLES, MoreFromCommunity, pickMoreEvents } from '@/components/event/more-from-community';
import { GET_EVENTS } from '@/lib/queries';

const NOW = new Date('2026-12-01T12:00:00Z');
const C1 = { __typename: 'Community', id: 'c1', slug: 'comu', title: 'Comu', short_description: null, full_description: null };
const C2 = { ...C1, id: 'c2', slug: 'outra', title: 'Outra' };
const ev = (id: string, extra: Record<string, unknown> = {}) => ({
  __typename: 'Event',
  id,
  documentId: `doc-${id}`,
  slug: `ev-${id}`,
  title: `Evento ${id}`,
  description: null,
  start_date: '2099-12-10T20:00:00Z',
  end_date: '2099-12-10T22:00:00Z',
  images: null,
  unlisted: false,
  communities: [C1],
  talks: [],
  location: null,
  ...extra,
});

describe('pickMoreEvents', () => {
  it('exclui o atual, os passados, os fora da lista e os de outra comunidade; ordena e limita a 3', () => {
    const list = [
      ev('1', { start_date: '2026-12-20T20:00:00Z', end_date: '2026-12-20T22:00:00Z' }),
      ev('cur'),
      ev('past', { start_date: '2026-11-01T20:00:00Z', end_date: '2026-11-01T22:00:00Z' }),
      ev('hid', { unlisted: true }),
      ev('other', { communities: [C2], start_date: '2026-12-02T20:00:00Z', end_date: '2026-12-02T22:00:00Z' }),
      ev('2', { start_date: '2026-12-12T20:00:00Z', end_date: '2026-12-12T22:00:00Z' }),
      ev('3', { start_date: '2026-12-14T20:00:00Z', end_date: '2026-12-14T22:00:00Z' }),
      ev('4', { start_date: '2026-12-30T20:00:00Z', end_date: '2026-12-30T22:00:00Z' }),
    ];
    expect(pickMoreEvents(list as any, 'c1', 'cur', NOW).map((e) => e.id)).toEqual(['2', '3', '1']);
  });
  it('evento em andamento (sem fim passado) continua valendo', () => {
    const e = ev('x', { start_date: '2026-12-01T10:00:00Z', end_date: '2026-12-01T18:00:00Z' });
    expect(pickMoreEvents([e] as any, 'c1', 'cur', NOW)).toHaveLength(1);
  });
  it('evento de várias comunidades conta para cada uma delas', () => {
    const e = ev('x', { communities: [C2, C1] });
    expect(pickMoreEvents([e] as any, 'c1', 'cur', NOW)).toHaveLength(1);
  });
});

const mock = (events: unknown[]) => ({
  request: { query: GET_EVENTS, variables: MORE_EVENTS_VARIABLES },
  result: { data: { events: { __typename: 'EventsResponse', data: events } } },
});
const props = { communityId: 'c1', communityTitle: 'Comu', excludeId: 'cur' };

describe('MoreFromCommunity', () => {
  it('lista os outros eventos da comunidade, com imagem e cidade', async () => {
    const a = ev('a', {
      images: ['https://cdn.test/a.jpg'],
      location: {
        __typename: 'Location', title: 'Hub Goiás', region: null, latitude: null, longitude: null,
        google_maps_url: null, full_address: null, city: 'Goiânia',
      },
    });
    render(
      <MockedProvider mocks={[mock([ev('cur'), a, ev('b', { communities: [C2] })])]}>
        <MoreFromCommunity {...props} />
      </MockedProvider>,
    );
    expect(await screen.findByText('Evento a')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mais eventos de Comu' })).toBeInTheDocument();
    expect(screen.queryByText('Evento cur')).not.toBeInTheDocument();
    expect(screen.queryByText('Evento b')).not.toBeInTheDocument();
    // The shared EventCard: city in the time line, format chip, community and Sora title.
    const link = screen.getByRole('link', { name: /Evento a/ });
    expect(link).toHaveAttribute('href', '/events/ev-a');
    expect(link).toHaveTextContent('Goiânia');
    expect(link).toHaveTextContent('Presencial');
    expect(link).toHaveTextContent('por Comu');
    expect(screen.getByRole('heading', { level: 3, name: 'Evento a' })).toHaveClass('font-display');
    expect(link.querySelector('img')!.getAttribute('src')).toBe('https://cdn.test/a.jpg');
  });
  it('sem imagem usa o placeholder', async () => {
    render(
      <MockedProvider mocks={[mock([ev('a')])]}>
        <MoreFromCommunity {...props} />
      </MockedProvider>,
    );
    const link = await screen.findByRole('link', { name: /Evento a/ });
    expect(link.querySelector('img')!.getAttribute('src')).toBe('/placeholder.svg');
  });
  it('não renderiza nada sem outros eventos', async () => {
    const { container } = render(
      <MockedProvider mocks={[mock([ev('cur')])]}>
        <MoreFromCommunity {...props} />
      </MockedProvider>,
    );
    await new Promise((r) => setTimeout(r, 30));
    expect(container).toBeEmptyDOMElement();
  });
  it('some em caso de erro, sem quebrar a página', async () => {
    const { container } = render(
      <MockedProvider mocks={[{ request: { query: GET_EVENTS, variables: MORE_EVENTS_VARIABLES }, error: new Error('x') }]}>
        <MoreFromCommunity {...props} />
      </MockedProvider>,
    );
    await new Promise((r) => setTimeout(r, 30));
    expect(container).toBeEmptyDOMElement();
  });
});
