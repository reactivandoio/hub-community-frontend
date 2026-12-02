import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const flags = vi.hoisted(() => ({ mySignups: false }));
const auth = vi.hoisted(() => ({ value: { isAuthenticated: true, isHydrated: true, isLoading: false, user: { id: 'u1' } } }));
const requestLogin = vi.hoisted(() => vi.fn());

vi.mock('@/lib/features', () => ({
  get MY_SIGNUPS_ENABLED() {
    return flags.mySignups;
  },
}));
vi.mock('@/contexts/auth-context', () => ({ useAuth: () => auth.value }));
vi.mock('@/contexts/login-prompt-context', () => ({ useLoginPrompt: () => ({ requestLogin }) }));

import MySignupsPage from '@/app/minhas-inscricoes/page';
import { MY_SIGNUPS_LIST } from '@/lib/queries';

const ev = (id: string, start: string, end: string) => ({
  __typename: 'Event', id: `e-${id}`, slug: `ev-${id}`, title: `Evento ${id}`, start_date: start, end_date: end,
  images: [], is_online: true, location: null,
});
const row = (id: string, start: string, end: string, extra: Record<string, unknown> = {}) => ({
  __typename: 'Signup', id, payment_id: null, product_name: 'Ingresso', payment_status: 'CONFIRMED', holds_place: true,
  certificate_code: null, event: ev(id, start, end), ...extra,
});

const mock = (rows: unknown[]): MockedResponse => ({ request: { query: MY_SIGNUPS_LIST }, result: { data: { mySignups: rows } } });

const renderPage = (mocks: MockedResponse[] = []) =>
  render(
    <MockedProvider mocks={mocks}>
      <MySignupsPage />
    </MockedProvider>,
  );

beforeEach(() => {
  flags.mySignups = false;
  auth.value = { isAuthenticated: true, isHydrated: true, isLoading: false, user: { id: 'u1' } };
  requestLogin.mockClear();
});

describe('/minhas-inscricoes', () => {
  it('flag desligada: "Em breve" no tom de você, com link para os eventos, sem query', async () => {
    renderPage([]); // any query would fail with "No more mocked responses"
    expect(screen.getByRole('heading', { name: /Em breve/ })).toBeInTheDocument();
    expect(screen.getByText(/você/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /eventos/i })).toHaveAttribute('href', '/events');
    expect(screen.queryByRole('tablist')).toBeNull();
  });

  it('flag ligada e sem login: pede para entrar', () => {
    flags.mySignups = true;
    auth.value = { isAuthenticated: false, isHydrated: true, isLoading: false, user: null as never };
    renderPage();
    expect(requestLogin).toHaveBeenCalled();
  });

  it('flag ligada: abas acessíveis, próximas primeiro, pendentes só quando há', async () => {
    flags.mySignups = true;
    renderPage([
      mock([
        row('a', '2099-01-10T12:00:00Z', '2099-01-10T15:00:00Z'),
        row('b', '2020-01-10T12:00:00Z', '2020-01-10T15:00:00Z', { certificate_code: 'CERT' }),
        row('c', '2099-02-10T12:00:00Z', '2099-02-10T15:00:00Z', { payment_status: 'PEDING_PAYMENT', holds_place: false }),
      ]),
    ]);
    const tablist = await screen.findByRole('tablist');
    const tabs = within(tablist).getAllByRole('tab');
    expect(tabs.map((t) => t.textContent)).toEqual(['Próximas', 'Passadas', 'Pagamentos pendentes']);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(within(screen.getByRole('tabpanel')).getByRole('link', { name: 'Evento a' })).toBeInTheDocument();

    fireEvent.mouseDown(tabs[1], { button: 0 });
    expect(within(screen.getByRole('tabpanel')).getByRole('link', { name: 'Certificado' })).toHaveAttribute('href', '/certificado/CERT');
  });

  it('flag ligada, sem pendentes: a aba de pagamentos some', async () => {
    flags.mySignups = true;
    renderPage([mock([row('a', '2099-01-10T12:00:00Z', '2099-01-10T15:00:00Z')])]);
    const tablist = await screen.findByRole('tablist');
    expect(within(tablist).getAllByRole('tab')).toHaveLength(2);
  });

  it('flag ligada e lista vazia: convite para os eventos', async () => {
    flags.mySignups = true;
    renderPage([mock([])]);
    expect(await screen.findByText('Você ainda não tem inscrições. Que tal começar por aqui?')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /eventos/i })).toHaveAttribute('href', '/events');
  });

  it('flag ligada e erro: mensagem amigável, sem detalhe técnico', async () => {
    flags.mySignups = true;
    renderPage([{ request: { query: MY_SIGNUPS_LIST }, error: new Error('Cannot query field "mySignups"') }]);
    expect(await screen.findByRole('alert')).toHaveTextContent('Não conseguimos carregar suas inscrições agora');
    expect(screen.queryByText(/Cannot query/)).toBeNull();
  });
});
