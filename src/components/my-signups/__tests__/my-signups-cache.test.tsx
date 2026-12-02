import { InMemoryCache, gql } from '@apollo/client';
import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

// docs/lessons/2026-12-02-apollo-relacao-rasa-sobrescreve-evento.md: `mySignups.event` comes shallow from
// the BFF (images: [], location: null). MY_SIGNUPS_LIST runs with no-cache, so it never overwrites Event:<id>.
vi.mock('@/lib/features', () => ({ MY_SIGNUPS_ENABLED: true }));
vi.mock('@/contexts/auth-context', () => ({ useAuth: () => ({ isAuthenticated: true, isHydrated: true, isLoading: false }) }));
vi.mock('@/contexts/login-prompt-context', () => ({ useLoginPrompt: () => ({ requestLogin: vi.fn() }) }));

import MySignupsPage from '@/app/minhas-inscricoes/page';
import { MySignupsShortcut } from '@/components/my-signups/my-signups-shortcut';
import { MY_SIGNUPS_LIST } from '@/lib/queries';

const FULL = gql`
  query FullEvent {
    event {
      id
      title
      images
      location {
        id
        city
      }
    }
  }
`;
const fullEvent = {
  __typename: 'Event', id: 'e1', title: 'Meetup', images: ['https://x/cover.jpg'],
  location: { __typename: 'Location', id: 'L1', city: 'Goiânia' },
};
const shallow = {
  __typename: 'Signup', id: 's1', product_name: null, payment_status: 'CONFIRMED', holds_place: true,
  certificate_code: null, payment_id: null,
  event: {
    __typename: 'Event', id: 'e1', slug: 'meetup', title: 'Meetup', start_date: '2099-01-10T12:00:00Z',
    end_date: '2099-01-10T15:00:00Z', images: [], is_online: false, location: null,
  },
};
const mocks: MockedResponse[] = [{ request: { query: MY_SIGNUPS_LIST }, result: { data: { mySignups: [shallow] } } }];

function seeded() {
  const cache = new InMemoryCache();
  cache.writeQuery({ query: FULL, data: { event: fullEvent } });
  return cache;
}

const expectIntact = (cache: InMemoryCache) => {
  const data = cache.readQuery<{ event: typeof fullEvent }>({ query: FULL });
  expect(data?.event.images).toEqual(['https://x/cover.jpg']);
  expect(data?.event.location?.city).toBe('Goiânia');
  expect(JSON.stringify(cache.extract())).not.toContain('mySignups');
};

describe('MY_SIGNUPS_LIST não sobrescreve Event:<id> no cache', () => {
  it('página', async () => {
    const cache = seeded();
    render(
      <MockedProvider mocks={mocks} cache={cache}>
        <MySignupsPage />
      </MockedProvider>,
    );
    expect(await screen.findByRole('link', { name: 'Meetup' })).toBeInTheDocument();
    expectIntact(cache);
  });

  it('atalho do perfil', async () => {
    const cache = seeded();
    render(
      <MockedProvider mocks={mocks} cache={cache}>
        <MySignupsShortcut />
      </MockedProvider>,
    );
    expect(await screen.findByRole('link', { name: /Minhas inscrições \(1\)/ })).toBeInTheDocument();
    expectIntact(cache);
  });
});
