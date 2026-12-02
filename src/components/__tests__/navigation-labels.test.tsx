import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const nav = vi.hoisted(() => ({ pathname: '/' }));
const auth = vi.hoisted(() => ({
  value: { user: null as null | Record<string, unknown>, isAuthenticated: false, signOut: () => {} },
}));
const requestLogin = vi.hoisted(() => vi.fn());
const flags = vi.hoisted(() => ({ mySignups: false }));
vi.mock('@/lib/features', () => ({
  get MY_SIGNUPS_ENABLED() {
    return flags.mySignups;
  },
}));

vi.mock('next/navigation', () => ({ usePathname: () => nav.pathname, useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/contexts/auth-context', () => ({ useAuth: () => auth.value }));
vi.mock('@/contexts/login-prompt-context', () => ({ useLoginPrompt: () => ({ requestLogin }) }));

import { Navigation } from '@/components/navigation';
import { SiteHeader } from '@/components/site-header';

const loggedIn = (user: Record<string, unknown>) => {
  auth.value = { user, isAuthenticated: true, signOut: vi.fn() };
};

beforeEach(() => {
  nav.pathname = '/';
  auth.value = { user: null, isAuthenticated: false, signOut: vi.fn() };
  requestLogin.mockClear();
  flags.mySignups = false;
});

describe('navegação', () => {
  it('barra inferior: só no celular e com rótulos visíveis', () => {
    const { container } = render(<Navigation />);
    expect(container.querySelector('nav')).toHaveClass('lg:hidden');
    for (const label of ['Início', 'Eventos', 'Comunidades', 'Entrar']) {
      expect(screen.getByText(label)).toBeVisible();
    }
  });

  it('barra inferior: não há mais navegação de desktop embaixo, e o slot da página continua lá', () => {
    const { container } = render(<Navigation />);
    expect(container.querySelectorAll('nav')).toHaveLength(1);
    expect(document.getElementById('bottom-slot')).toBeInTheDocument();
    expect(container.querySelector('nav')).toHaveClass('safe-area-bottom', 'pointer-events-auto');
  });

  it('barra inferior: rótulos com pelo menos 13 px', () => {
    render(<Navigation />);
    const label = screen.getByText('Comunidades');
    expect(label).toHaveClass('text-[13px]');
    // Fits at 360 px with 4 items: never truncated, columns of equal width with little padding.
    expect(label).not.toHaveClass('truncate');
    expect(label).toHaveClass('whitespace-nowrap');
    expect(label.closest('a')).toHaveClass('flex-1', 'basis-0', 'px-0');
  });

  it('as duas navegações têm rótulos acessíveis distintos', () => {
    render(
      <>
        <SiteHeader />
        <Navigation />
      </>,
    );
    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Navegação inferior' })).toBeInTheDocument();
  });

  it('barra inferior: 4 itens mesmo com "Minhas inscrições" ligada (o 5º não cabe a 360 px)', () => {
    flags.mySignups = true;
    loggedIn({ name: 'Ana', phone: '1' });
    const { container } = render(<Navigation />);
    const bar = container.querySelector('nav')!;
    expect(within(bar).getAllByRole('link')).toHaveLength(4);
    expect(within(bar).queryByText('Inscrições')).toBeNull();
  });

  it('barra inferior: marca a rota atual com aria-current', () => {
    nav.pathname = '/events/abc';
    render(<Navigation />);
    expect(screen.getByRole('link', { name: 'Eventos' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Início' })).not.toHaveAttribute('aria-current');
  });

  it('barra inferior: "Entrar" abre o login; logado vira "Perfil" com o ponto do telefone', () => {
    const { rerender } = render(<Navigation />);
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(requestLogin).toHaveBeenCalled();

    loggedIn({ name: 'Ana', email: 'ana@x.com' });
    rerender(<Navigation />);
    const perfil = screen.getByRole('link', { name: /Perfil/ });
    expect(perfil).toHaveAttribute('href', '/profile');
    expect(perfil.querySelector('[data-phone-missing]')).toBeInTheDocument();
  });

  it('cabeçalho: só no desktop, com logo e links', () => {
    const { container } = render(<SiteHeader />);
    expect(container.querySelector('header')).toHaveClass('hidden', 'lg:block');
    expect(screen.getByRole('img', { name: 'Hub Community' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Eventos' })).toHaveAttribute('href', '/events');
    expect(screen.getByRole('link', { name: 'Comunidades' })).toHaveAttribute('href', '/communities');
    expect(screen.getByRole('link', { name: 'Sobre' })).toHaveAttribute('href', '/about');
  });

  it('cabeçalho: a busca leva ao campo de busca de /events', () => {
    render(<SiteHeader />);
    expect(screen.getByRole('link', { name: 'Buscar' })).toHaveAttribute('href', '/events#busca');
  });

  it('cabeçalho: em /events, "Buscar" só põe o foco no campo', () => {
    nav.pathname = '/events';
    render(
      <>
        <SiteHeader />
        <input id="busca" aria-label="campo" />
      </>,
    );
    fireEvent.click(screen.getByRole('link', { name: 'Buscar' }));
    expect(screen.getByLabelText('campo')).toHaveFocus();
  });

  it('cabeçalho: link ativo com aria-current e o tema ao alcance', () => {
    nav.pathname = '/communities/react-go';
    render(<SiteHeader />);
    const ativo = screen.getByRole('link', { name: 'Comunidades' });
    expect(ativo).toHaveAttribute('aria-current', 'page');
    // Not by color alone.
    expect(ativo).toHaveClass('underline', 'font-semibold');
    expect(screen.getByRole('link', { name: 'Eventos' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('button', { name: 'Alternar tema' })).toBeInTheDocument();
  });

  it('cabeçalho: "Entrar" abre o login; logado mostra o menu do avatar', () => {
    const { rerender } = render(<SiteHeader />);
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(requestLogin).toHaveBeenCalled();

    loggedIn({ name: 'Ana', email: 'ana@x.com', phone: '62999999999' });
    rerender(<SiteHeader />);
    const header = screen.getByRole('banner');
    expect(within(header).queryByRole('button', { name: 'Entrar' })).toBeNull();
    expect(within(header).getByRole('button', { name: /Ana/ })).toBeInTheDocument();
    expect(within(header).getByText('Ana')).toHaveClass('max-w-[10rem]', 'truncate');
  });
});
