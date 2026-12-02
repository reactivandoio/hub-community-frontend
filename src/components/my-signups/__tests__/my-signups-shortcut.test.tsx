import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const flags = vi.hoisted(() => ({ mySignups: false }));
vi.mock('@/lib/features', () => ({
  get MY_SIGNUPS_ENABLED() {
    return flags.mySignups;
  },
}));

import { MySignupsShortcut } from '@/components/my-signups/my-signups-shortcut';
import { MY_SIGNUPS_LIST } from '@/lib/queries';

const row = (id: string, start: string, end: string) => ({
  __typename: 'Signup', id, payment_id: null, product_name: null, payment_status: 'CONFIRMED', holds_place: true, certificate_code: null,
  event: { __typename: 'Event', id: `e${id}`, slug: null, title: id, start_date: start, end_date: end, images: [], is_online: true, location: null },
});
const mocks: MockedResponse[] = [
  {
    request: { query: MY_SIGNUPS_LIST },
    result: {
      data: {
        mySignups: [
          row('a', '2099-01-10T12:00:00Z', '2099-01-10T15:00:00Z'),
          row('b', '2099-02-10T12:00:00Z', '2099-02-10T15:00:00Z'),
          row('c', '2020-01-10T12:00:00Z', '2020-01-10T15:00:00Z'),
        ],
      },
    },
  },
];

beforeEach(() => {
  flags.mySignups = false;
});

describe('MySignupsShortcut', () => {
  it('flag desligada: não aparece nem consulta', () => {
    const { container } = render(
      <MockedProvider mocks={[]}>
        <MySignupsShortcut />
      </MockedProvider>,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('flag ligada: "Minhas inscrições (N)" com N = próximas', async () => {
    flags.mySignups = true;
    render(
      <MockedProvider mocks={mocks}>
        <MySignupsShortcut />
      </MockedProvider>,
    );
    const link = await screen.findByRole('link', { name: /Minhas inscrições \(2\)/ });
    expect(link).toHaveAttribute('href', '/minhas-inscricoes');
  });
});
