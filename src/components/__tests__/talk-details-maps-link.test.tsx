import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TalkDetails } from '../talk-details';

let mapsUrl = '';

vi.mock('@/contexts/auth-context', () => ({ useAuth: () => ({ isAuthenticated: false }) }));
vi.mock('@/contexts/login-prompt-context', () => ({ useLoginPrompt: () => ({ requestLogin: vi.fn() }) }));
vi.mock('@/lib/analytics', () => ({ trackViewTalkDetail: vi.fn() }));
vi.mock('@/components/comments-list', () => ({ CommentsList: () => null }));
vi.mock('@/components/comment-form', () => ({ CommentForm: () => null }));
vi.mock('@/components/ui/expandable-rich-text', () => ({ ExpandableRichText: () => null }));
vi.mock('@apollo/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@apollo/client')>();
  return {
    ...actual,
    useQuery: () => ({
      loading: false,
      data: {
        talk: {
          id: 't1',
          title: 'React no servidor',
          speakers: [],
          event: {
            id: 'e1',
            title: 'Meetup',
            start_date: '2099-11-01T10:00:00.000Z',
            end_date: '2099-11-01T12:00:00.000Z',
            location: { title: 'Auditório', google_maps_url: mapsUrl },
          },
        },
      },
    }),
  };
});

beforeEach(() => {
  mapsUrl = '';
});

// REA-101 Etapa 7: the map link goes through safeHttpUrl, like the community page.
describe('TalkDetails: link do mapa (REA-101)', () => {
  it('link http(s) vira "Ver no Google Maps"', () => {
    mapsUrl = 'https://maps.google.com/?q=1';
    render(<TalkDetails talkId="t1" />);
    expect(screen.getByRole('link', { name: 'Ver no Google Maps' })).toHaveAttribute('href', 'https://maps.google.com/?q=1');
  });

  it.each(['javascript:alert(1)', 'maps.google.com/?q=1'])('link que não é http(s) (%s): nenhum link', (url) => {
    mapsUrl = url;
    render(<TalkDetails talkId="t1" />);
    expect(screen.queryByRole('link', { name: 'Ver no Google Maps' })).toBeNull();
    expect(screen.getByText('Auditório')).toBeInTheDocument();
  });
});
