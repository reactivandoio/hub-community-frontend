import { MockedProvider } from '@apollo/client/testing';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { CommunityGrid } from '@/components/community-grid';
import { FilterProvider } from '@/contexts/filter-context';
import { COMMUNITIES_VARIABLES, GET_COMMUNITIES } from '@/lib/queries';

vi.mock('@/components/animations', () => ({
  StaggerContainer: ({ children, className }: { children: ReactNode; className?: string }) => (
    <div className={className}>{children}</div>
  ),
  StaggerItem: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const community = {
  __typename: 'Community', id: 'c1', title: 'Comu', short_description: 'Uma comunidade', full_description: null,
  members_quantity: 42, images: ['https://cdn.test/c.jpg'], slug: 'comu', organizers: [], links: [],
  events: [{ __typename: 'Event', id: 'e1', title: 'E', start_date: '2099-12-10T20:00:00Z' }],
  tags: ['React', 'Node', 'Go', 'Rust'].map((value, i) => ({ __typename: 'Tag', id: `t${i}`, value })),
};
const mocks = [{
  request: { query: GET_COMMUNITIES, variables: COMMUNITIES_VARIABLES },
  result: { data: { communities: { __typename: 'CommunitiesResponse', data: [community] } } },
}];

describe('CommunityGrid', () => {
  it('o card da comunidade segue o card de evento e nada fica abaixo de 13px', async () => {
    const { container } = render(
      <MockedProvider mocks={mocks}>
        <FilterProvider>
          <CommunityGrid />
        </FilterProvider>
      </MockedProvider>,
    );
    const link = await screen.findByRole('link', { name: /Comu/ });
    expect(link).toHaveAttribute('href', '/communities/comu');
    // Same shell as EventCard.
    expect(link).toHaveClass('rounded-2xl', 'border-border/60', 'bg-card', 'hover:border-primary/40');
    expect(link.querySelector('.aspect-\\[4\\/3\\]')).not.toBeNull();
    expect(screen.getByRole('heading', { level: 3, name: 'Comu' })).toHaveClass('font-display', 'text-lg');
    expect(link).toHaveTextContent('42 membros');
    expect(link).toHaveTextContent('React');
    expect(link).toHaveTextContent('+1');
    expect(container.innerHTML).not.toMatch(/text-xs|text-\[(?:[0-9]|1[0-2])px\]/);
  });
});
