import { MockedProvider } from '@apollo/client/testing';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const flags = vi.hoisted(() => ({ mySignups: false }));
const updatePhone = vi.hoisted(() => vi.fn());

vi.mock('@/lib/features', () => ({
  get MY_SIGNUPS_ENABLED() {
    return flags.mySignups;
  },
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => '/profile' }));
vi.mock('next-themes', () => ({ useTheme: () => ({ theme: 'light', setTheme: vi.fn() }) }));
vi.mock('@/contexts/agenda-context', () => ({ useAgenda: () => ({ agendas: [], isLoading: false }) }));
vi.mock('@/contexts/login-prompt-context', () => ({ useLoginPrompt: () => ({ requestLogin: vi.fn() }) }));
vi.mock('@/contexts/auth-context', () => ({
  useAuth: () => ({
    user: { name: 'Ana', username: '', email: 'ana@x.com', phone: '' },
    isAuthenticated: true,
    isHydrated: true,
    isLoading: false,
    signOut: vi.fn(),
    updatePhone,
    syncUser: vi.fn(),
  }),
}));
vi.mock('@/components/install-banner', () => ({ InstallAppRow: () => null }));

import ProfilePage from '@/app/profile/page';

const renderPage = () =>
  render(
    <MockedProvider mocks={[]}>
      <ProfilePage />
    </MockedProvider>,
  );

beforeEach(() => {
  flags.mySignups = false;
  updatePhone.mockReset();
});

describe('/profile', () => {
  it('"Meus Eventos" virou "Agenda salva"', () => {
    renderPage();
    expect(screen.getByRole('heading', { name: 'Agenda salva' })).toBeInTheDocument();
    expect(screen.queryByText('Meus Eventos')).toBeNull();
  });

  it('flag desligada: sem atalho de "Minhas inscrições"', () => {
    renderPage();
    expect(screen.queryByRole('link', { name: /Minhas inscrições/ })).toBeNull();
  });

  it('flag ligada: o atalho vem antes da agenda salva', () => {
    flags.mySignups = true;
    renderPage();
    const link = screen.getByRole('link', { name: /Minhas inscrições/ });
    const agenda = screen.getByRole('heading', { name: 'Agenda salva' });
    expect(link.compareDocumentPosition(agenda) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('texto secundário com contraste AA e nada abaixo de 13 px', () => {
    const { container } = renderPage();
    expect(container.innerHTML).not.toMatch(/text-muted-foreground\/\d+/);
    expect(container.innerHTML).not.toMatch(/\btext-xs\b/);
  });

  it('erro ao salvar o telefone: mensagem amigável, nunca a do servidor', async () => {
    updatePhone.mockRejectedValue(new Error('GraphQL error: Response not successful: 500'));
    renderPage();
    fireEvent.change(screen.getByPlaceholderText('+55 11 98765-4321'), { target: { value: '+55 62 99999-0000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(screen.getByText(/Não conseguimos salvar seu telefone agora/)).toBeInTheDocument());
    expect(screen.queryByText(/GraphQL/)).toBeNull();
  });
});

describe('/profile: ícones de aviso', () => {
  it('âmbar com contraste ≥ 3:1 no claro (amber-700) e no escuro (amber-400)', () => {
    const { container } = renderPage();
    expect(container.innerHTML).not.toMatch(/text-amber-500\b/);
    const icons = container.querySelectorAll('.text-amber-700');
    expect(icons.length).toBeGreaterThanOrEqual(2);
    icons.forEach((el) => expect(el).toHaveClass('dark:text-amber-400'));
  });
});
