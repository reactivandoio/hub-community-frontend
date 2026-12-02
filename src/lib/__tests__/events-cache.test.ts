import { InMemoryCache } from '@apollo/client';
import { describe, expect, it } from 'vitest';

import { GET_EVENT_BY_SLUG_OR_ID, GET_EVENTS, PUBLIC_EVENTS_PAGE } from '@/lib/queries';

const LOCATION = {
  __typename: 'Location', id: 'L1', title: 'Hub', region: 'GO', latitude: null, longitude: null,
  google_maps_url: null, full_address: 'Rua 1', city: 'Goiânia',
};
const COMMUNITY = { __typename: 'Community', id: 'c1', slug: 'comu', title: 'Comu', short_description: null, full_description: null };
const BATCH = {
  __typename: 'Batch', id: 'b1', batch_number: 1, value: 0, max_quantity: 10, enabled: true,
  valid_from: null, valid_until: null, half_price_eligible: false,
};
const PRODUCT = { __typename: 'Product', id: 'p1', enabled: true, name: 'Ingresso', can_be_listed: true, batches: [BATCH] };
const BASE = {
  __typename: 'Event', id: 'e1', documentId: 'd1', slug: 'meetup', title: 'Meetup', description: null,
  start_date: '2099-11-01T10:00:00.000Z', end_date: '2099-11-01T12:00:00.000Z', images: [], unlisted: false,
  is_online: false, subscription_link: null, communities: [COMMUNITY], talks: [], products: [PRODUCT], location: LOCATION,
};
const FULL = {
  ...BASE, max_slots: null, subscription_link: null, call_link: null, share_art_open: false,
  communities: [{ ...COMMUNITY, images: [] }],
};

const eventQ = { query: GET_EVENT_BY_SLUG_OR_ID, variables: { slugOrId: 'meetup' } };
const listQ = { query: GET_EVENTS, variables: { pagination: PUBLIC_EVENTS_PAGE } };
const writeEvent = (c: InMemoryCache) => c.writeQuery({ ...eventQ, data: { eventBySlugOrId: FULL } });
const writeList = (c: InMemoryCache) =>
  c.writeQuery({ ...listQ, data: { events: { __typename: 'EventsResponse', data: [BASE] } } });
const readEvent = (c: InMemoryCache) => c.readQuery({ ...eventQ, returnPartialData: false });

describe('GET_EVENTS e GET_EVENT_BY_SLUG_OR_ID compartilham o cache', () => {
  it('a lista escrita depois não deixa a query do evento incompleta', () => {
    const cache = new InMemoryCache();
    writeEvent(cache);
    writeList(cache);
    const data = readEvent(cache) as { eventBySlugOrId: typeof FULL } | null;
    expect(data?.eventBySlugOrId.products[0].batches[0].max_quantity).toBe(10);
    expect(data?.eventBySlugOrId.location.id).toBe('L1');
  });
  it('a lista escrita antes também é completada pela query do evento', () => {
    const cache = new InMemoryCache();
    writeList(cache);
    writeEvent(cache);
    const data = readEvent(cache) as { eventBySlugOrId: typeof FULL } | null;
    expect(data?.eventBySlugOrId.products).toHaveLength(1);
    expect(cache.readQuery({ ...listQ, returnPartialData: false })).not.toBeNull();
  });
});
