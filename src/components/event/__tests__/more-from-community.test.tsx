import { MockedProvider } from '@apollo/client/testing';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MoreFromCommunity, pickMoreEvents } from '@/components/event/more-from-community';
import { GET_COMMUNITY_MORE_EVENTS } from '@/lib/queries';

const NOW = new Date('2026-12-01T12:00:00Z');
const ev = (id: string, extra: Record<string, unknown> = {}) => ({
  __typename: 'Event',
  id,
  slug: `ev-${id}`,
  title: `Evento ${id}`,
  start_date: '2026-12-10T20:00:00Z',
  end_date: '2026-12-10T22:00:00Z',
  images: null,
  unlisted: false,
  location: null,
  ...extra,
});

describe('pickMoreEvents', () => {
  it('exclui o atual, os passados e os fora da lista, ordena e limita a 3', () => {
    const list = [
      ev('1', { start_date: '2026-12-20T20:00:00Z', end_date: '2026-12-20T22:00:00Z' }),
      ev('cur'),
      ev('past', { start_date: '2026-11-01T20:00:00Z', end_date: '2026-11-01T22:00:00Z' }),
      ev('hid', { unlisted: true }),
      ev('2', { start_date: '2026-12-12T20:00:00Z', end_date: '2026-12-12T22:00:00Z' }),
      ev('3', { start_date: '2026-12-14T20:00:00Z', end_date: '2026-12-14T22:00:00Z' }),
      ev('4', { start_date: '2026-12-30T20:00:00Z', end_date: '2026-12-30T22:00:00Z' }),
    ];
    expect(pickMoreEvents(list as any, 'cur', NOW).map((e) => e.id)).toEqual(['2', '3', '1']);
  });
  it('evento em andamento (sem fim passado) continua valendo', () => {
    const e = ev('x', { start_date: '2026-12-01T10:00:00Z', end_date: '2026-12-01T18:00:00Z' });
    expect(pickMoreEvents([e] as any, 'cur', NOW)).toHaveLength(1);
  });
});

const mock = (events: unknown[]) => ({
  request: { query: GET_COMMUNITY_MORE_EVENTS, variables: { slugOrId: 'c' } },
  result: { data: { communityBySlugOrId: { __typename: 'Community', id: 'c1', title: 'Comu', events } } },
});

describe('MoreFromCommunity', () => {
  it('lista os outros eventos com o nome da comunidade', async () => {
    render(
      <MockedProvider mocks={[mock([ev('cur'), ev('a')])]} addTypename={false}>
        <MoreFromCommunity communitySlug="c" excludeId="cur" />
      </MockedProvider>,
    );
    expect(await screen.findByText('Evento a')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mais eventos de Comu' })).toBeInTheDocument();
    expect(screen.queryByText('Evento cur')).not.toBeInTheDocument();
  });
  it('não renderiza nada sem outros eventos', async () => {
    const { container } = render(
      <MockedProvider mocks={[mock([ev('cur')])]} addTypename={false}>
        <MoreFromCommunity communitySlug="c" excludeId="cur" />
      </MockedProvider>,
    );
    await new Promise((r) => setTimeout(r, 30));
    expect(container).toBeEmptyDOMElement();
  });
  it('some em caso de erro, sem quebrar a página', async () => {
    const { container } = render(
      <MockedProvider mocks={[{ request: { query: GET_COMMUNITY_MORE_EVENTS, variables: { slugOrId: 'c' } }, error: new Error('x') }]} addTypename={false}>
        <MoreFromCommunity communitySlug="c" excludeId="cur" />
      </MockedProvider>,
    );
    await new Promise((r) => setTimeout(r, 30));
    expect(container).toBeEmptyDOMElement();
  });
});
