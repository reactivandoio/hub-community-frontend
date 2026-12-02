import { InMemoryCache } from '@apollo/client';
import { describe, expect, it } from 'vitest';

import { communityEvents } from '@/lib/event-communities';
import { GET_COMMUNITY_BY_SLUG_OR_ID, GET_EVENTS, PUBLIC_EVENTS_PAGE } from '@/lib/queries';

// Second occurrence of docs/lessons/2026-12-02-apollo-relacao-rasa-sobrescreve-evento.md: the BFF fills
// `community.events` shallowly (images: [], location: null, talks: null). If the community query selects
// those fields, they overwrite the full Event:<id> the home list wrote.
const LOCATION = {
  __typename: 'Location', id: 'L1', title: 'Hub', region: 'GO', latitude: null, longitude: null,
  google_maps_url: null, full_address: 'Rua 1', city: 'Goiânia',
};
const TALK = { __typename: 'Talk', id: 't1', documentId: 'td1', title: 'Palestra', speakers: [] };
const EVENT = {
  __typename: 'Event', id: 'e1', documentId: 'd1', slug: 'meetup', title: 'Meetup', description: null,
  start_date: '2099-11-01T10:00:00.000Z', end_date: '2099-11-01T12:00:00.000Z', images: ['https://x/cover.jpg'],
  unlisted: false, is_online: false, subscription_link: null, products: [],
  communities: [{ __typename: 'Community', id: 'c1', slug: 'comu', title: 'Comu', short_description: null, full_description: null }],
  talks: [TALK], location: LOCATION,
};
// What the BFF sends for the same event inside communityBySlugOrId.events.
const SHALLOW = {
  __typename: 'Event', id: 'e1', documentId: 'd1', slug: 'meetup', title: 'Meetup',
  start_date: EVENT.start_date, end_date: EVENT.end_date, images: [], location: null, talks: null,
};
const COMMUNITY = {
  __typename: 'Community', id: 'c1', slug: 'comu', title: 'Comu', short_description: null, full_description: null,
  members_quantity: 0, images: [], organizers: [], tags: [], links: [], events: [SHALLOW],
};

const homeQ = { query: GET_EVENTS, variables: { pagination: PUBLIC_EVENTS_PAGE, filters: {}, sort: [{ start_date: 'ASC' }] } };
const communityQ = { query: GET_COMMUNITY_BY_SLUG_OR_ID, variables: { slugOrId: 'comu' } };

describe('a query da comunidade não estraga o evento no cache', () => {
  it('location, images e talks do evento continuam depois da query da comunidade', () => {
    const cache = new InMemoryCache();
    cache.writeQuery({ ...homeQ, data: { events: { __typename: 'EventsResponse', data: [EVENT] } } });
    cache.writeQuery({ ...communityQ, data: { communityBySlugOrId: COMMUNITY } });
    const data = cache.readQuery({ ...homeQ, returnPartialData: false }) as { events: { data: (typeof EVENT)[] } } | null;
    const event = data?.events.data[0];
    expect(event?.location?.city).toBe('Goiânia');
    expect(event?.images).toEqual(['https://x/cover.jpg']);
    expect(event?.talks).toHaveLength(1);
    expect(cache.readQuery(communityQ)).not.toBeNull();
  });
});

describe('communityEvents', () => {
  const ev = (id: string, communities: { id: string }[] = []) => ({ id, communities });
  it('pega os eventos da lista pública que pertencem à comunidade', () => {
    const all = [ev('e1', [{ id: 'c1' }]), ev('e2', [{ id: 'c2' }]), ev('e3', [{ id: 'c2' }, { id: 'c1' }])];
    expect(communityEvents(all, { id: 'c1' }).map((e) => e.id)).toEqual(['e1', 'e3']);
  });
  it('também aceita os ids que a comunidade lista, se o evento vier sem comunidades', () => {
    const all = [ev('e1'), ev('e2')];
    expect(communityEvents(all, { id: 'c1', events: [{ id: 'e2' }] }).map((e) => e.id)).toEqual(['e2']);
  });
  it('sem lista, devolve vazio', () => {
    expect(communityEvents(undefined, { id: 'c1' })).toEqual([]);
  });
});
