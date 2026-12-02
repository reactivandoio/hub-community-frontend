import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CommunityDetails } from '@/components/community-details';
import { GET_COMMUNITY_BY_SLUG_OR_ID, GET_EVENTS, PUBLIC_EVENTS_PAGE } from '@/lib/queries';

const auth = { isAuthenticated: true };
const requestLogin = vi.fn();

vi.mock('@/contexts/auth-context', () => ({ useAuth: () => auth }));
const track = vi.fn();
vi.mock('@/hooks/use-tracking', () => ({ useTracking: () => ({ track }) }));
vi.mock('@/contexts/login-prompt-context', () => ({ useLoginPrompt: () => ({ requestLogin }) }));
vi.mock('@/components/ui/expandable-rich-text', () => ({
  ExpandableRichText: ({ content }: { content: unknown }) => <p>{typeof content === 'string' ? content : ''}</p>,
}));

const COMMUNITY_ID = 'c1';

const event = (id: string, title: string, start: string, end: string, over: Record<string, unknown> = {}) => ({
  id,
  documentId: id,
  slug: `ev-${id}`,
  title,
  description: '',
  start_date: start,
  end_date: end,
  images: [],
  unlisted: false,
  is_online: false,
  subscription_link: null,
  products: [
    {
      id: `p${id}`, enabled: true, can_be_listed: true, name: 'Ingresso',
      batches: [{
        id: `b${id}`, batch_number: 1, value: 0, max_quantity: null, enabled: true,
        valid_from: null, valid_until: null, half_price_eligible: false,
      }],
    },
  ],
  communities: [{ id: COMMUNITY_ID, slug: 'gojs', title: 'GoJS', short_description: '', full_description: '' }],
  talks: [],
  location: {
    id: `l${id}`, title: 'Sebrae', region: 'GO', latitude: null, longitude: null,
    google_maps_url: null, full_address: null, city: 'Goiânia',
  },
  ...over,
});

const EVENTS = [
  event('1', 'Encontro de janeiro', '2099-01-10T12:00:00Z', '2099-01-10T15:00:00Z'),
  event('2', 'Encontro de fevereiro', '2099-02-10T12:00:00Z', '2099-02-10T15:00:00Z'),
  event('3', 'Encontro passado', '2020-01-10T12:00:00Z', '2020-01-10T15:00:00Z'),
  // Another community: never counted nor shown.
  { ...event('9', 'De outra comunidade', '2099-03-10T12:00:00Z', '2099-03-10T15:00:00Z'), communities: [] },
];

let EVENTS_NOW = EVENTS;

const community = (url: string | null) => ({
  id: COMMUNITY_ID,
  slug: 'gojs',
  title: 'GoJS',
  short_description: 'A comunidade de JavaScript de Goiânia.',
  full_description: 'Encontros mensais sobre JavaScript.',
  members_quantity: 1200,
  images: ['https://example.com/capa.jpg'],
  organizers: [{ id: 'u1', username: 'ana', name: 'Ana Souza', speaker: { id: 's1', name: 'Ana Souza', avatar: null } }],
  // The BFF relation may hold unlisted ids too; the counter never reads it.
  events: [{ id: '1' }, { id: '2' }, { id: '3' }, { id: '77' }, { id: '78' }],
  tags: [],
  links: url ? [{ id: 'k1', name: 'whatsapp', url }] : [],
});

const mocks = (url: string | null): MockedResponse[] => [
  {
    request: { query: GET_COMMUNITY_BY_SLUG_OR_ID, variables: { slugOrId: 'gojs' } },
    result: { data: { communityBySlugOrId: community(url) } },
  },
  {
    request: {
      query: GET_EVENTS,
      variables: { pagination: PUBLIC_EVENTS_PAGE, filters: {}, sort: [{ start_date: 'ASC' }] },
    },
    result: { data: { events: { data: EVENTS_NOW } } },
  },
];

const renderPage = (url: string | null = 'https://chat.whatsapp.com/x') =>
  render(
    <MockedProvider mocks={mocks(url)} addTypename={false}>
      <CommunityDetails slugOrId="gojs" />
    </MockedProvider>,
  );

beforeEach(() => {
  auth.isAuthenticated = true;
  EVENTS_NOW = EVENTS;
  requestLogin.mockClear();
  track.mockClear();
});

describe('CommunityDetails (REA-101 Etapa 5)', () => {
  it('ordem das seções: próximo evento, próximos eventos, sobre, realizados', async () => {
    renderPage();
    await screen.findByRole('heading', { level: 1, name: 'GoJS' });
    const h2 = screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent);
    expect(h2).toEqual(['Próximo evento', 'Próximos eventos', 'Sobre', 'Eventos realizados']);
  });

  it('o próximo evento fica em destaque e os outros vão para a lista', async () => {
    renderPage();
    const highlight = (await screen.findByRole('heading', { level: 2, name: 'Próximo evento' })).closest('section')!;
    expect(within(highlight).getByText('Encontro de janeiro')).toBeInTheDocument();
    expect(within(highlight).getByRole('link', { name: 'Quero ir' })).toHaveAttribute('href', '/events/ev-1/signup');
    const upcoming = screen.getByRole('heading', { level: 2, name: 'Próximos eventos' }).closest('section')!;
    expect(within(upcoming).getByText('Encontro de fevereiro')).toBeInTheDocument();
    expect(within(upcoming).queryByText('Encontro de janeiro')).toBeNull();
    const past = screen.getByRole('heading', { level: 2, name: 'Eventos realizados' }).closest('section')!;
    expect(within(past).getByText('Encontro passado')).toBeInTheDocument();
    expect(screen.queryByText('De outra comunidade')).toBeNull();
  });

  it('o botão diz o destino e abre fora, em nova aba', async () => {
    renderPage();
    const join = await screen.findByRole('link', { name: 'Entrar no grupo do WhatsApp' });
    expect(join).toHaveAttribute('href', 'https://chat.whatsapp.com/x');
    expect(join).toHaveAttribute('target', '_blank');
    expect(join).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('sem login, pede para entrar antes de abrir o link', async () => {
    auth.isAuthenticated = false;
    renderPage();
    const join = await screen.findByRole('link', { name: 'Entrar no grupo do WhatsApp' });
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    fireEvent(join, click);
    expect(click.defaultPrevented).toBe(true);
    expect(requestLogin).toHaveBeenCalledTimes(1);
  });

  it('sem link, ou com link que não é http(s), não há botão', async () => {
    const { unmount } = renderPage(null);
    await screen.findByRole('heading', { level: 1, name: 'GoJS' });
    expect(screen.queryByRole('link', { name: /WhatsApp|Acessar a comunidade/ })).toBeNull();
    unmount();
    renderPage('javascript:alert(1)');
    await screen.findByRole('heading', { level: 1, name: 'GoJS' });
    expect(screen.queryByRole('link', { name: /WhatsApp|Acessar a comunidade/ })).toBeNull();
    expect(document.querySelector('a[href^="javascript"]')).toBeNull();
  });

  it('topo: membros e eventos contados na lista pública, cidade do próximo encontro, organizadores', async () => {
    renderPage();
    await screen.findByRole('heading', { level: 1, name: 'GoJS' });
    // 3 public events of the community, not the 5 ids of the BFF relation.
    expect(screen.getByText('1.200 membros')).toBeInTheDocument();
    expect(screen.getByText('3 eventos')).toBeInTheDocument();
    expect(screen.getByText('Goiânia')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ana Souza/ })).toHaveAttribute('href', '/users/ana');
  });

  it('sem cor fora da marca no topo (nada de blue-*)', async () => {
    const { container } = renderPage();
    await screen.findByRole('heading', { level: 1, name: 'GoJS' });
    expect(container.innerHTML).not.toMatch(/blue-\d/);
    // The top sits on the page background: no white text over a photo.
    expect(container.querySelector('header')!.innerHTML).not.toMatch(/text-white/);
  });

  it('cidade só quando todos os eventos com cidade estão na mesma', async () => {
    EVENTS_NOW = EVENTS.map(e =>
      e.id === '3' ? { ...e, location: { ...e.location, id: 'l3b', city: 'Anápolis' } } : e,
    );
    renderPage();
    await screen.findByRole('heading', { level: 1, name: 'GoJS' });
    const header = screen.getByRole('banner');
    expect(within(header).queryByText('Goiânia')).toBeNull();
    expect(within(header).queryByText('Anápolis')).toBeNull();
  });

  it('um ícone por fato: membros com Users, eventos com CalendarDays', async () => {
    renderPage();
    await screen.findByRole('heading', { level: 1, name: 'GoJS' });
    const members = screen.getByText('1.200 membros').closest('li')!;
    const events = screen.getByText('3 eventos').closest('li')!;
    expect(members.querySelector('.lucide-users')).not.toBeNull();
    expect(events.querySelector('.lucide-calendar-days')).not.toBeNull();
    expect(events.querySelector('.lucide-users')).toBeNull();
  });

  it('a capa fica num quadro limitado, inteira (object-contain), seja banner ou logo quadrado', async () => {
    renderPage();
    await screen.findByRole('heading', { level: 1, name: 'GoJS' });
    const img = screen.getByRole('banner').querySelector('img')!;
    expect(img).toHaveClass('object-contain');
    expect(img.parentElement!.className).toMatch(/max-h-/);
    expect(img.parentElement).toHaveClass('bg-muted');
  });

  it('o clique em "Quero ir" do destaque registra signup_click', async () => {
    renderPage();
    const highlight = (await screen.findByRole('heading', { level: 2, name: 'Próximo evento' })).closest('section')!;
    fireEvent.click(within(highlight).getByRole('link', { name: 'Quero ir' }));
    expect(track).toHaveBeenCalledWith(
      expect.objectContaining({ eventType: 'signup_click', eventDocumentId: '1' }),
    );
  });
});
