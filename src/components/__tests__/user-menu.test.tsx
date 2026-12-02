import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const flags = vi.hoisted(() => ({ mySignups: false }));
vi.mock('@/lib/features', () => ({
  get MY_SIGNUPS_ENABLED() {
    return flags.mySignups;
  },
}));

vi.mock('@/contexts/auth-context', () => ({
  useAuth: () => ({ user: { name: 'Ana', email: 'ana@x.com', phone: '1' }, isAuthenticated: true, signOut: vi.fn() }),
}));

import { UserMenu } from '@/components/user-menu';

beforeEach(() => {
  flags.mySignups = false;
});

const open = () => fireEvent.pointerDown(screen.getByRole('button', { name: /Ana/ }), { button: 0, ctrlKey: false });

describe('UserMenu', () => {
  it('"Inscrições" só aparece com a query mySignups no BFF (flag)', () => {
    render(<UserMenu />);
    open();
    expect(screen.queryByRole('menuitem', { name: 'Inscrições' })).toBeNull();
  });

  it('flag ligada: "Inscrições" leva a /minhas-inscricoes', () => {
    flags.mySignups = true;
    render(<UserMenu />);
    open();
    expect(screen.getByRole('menuitem', { name: 'Inscrições' })).toHaveAttribute('href', '/minhas-inscricoes');
  });

  it('"Sair" usa red-700 no claro (AA também sobre o fundo de foco) e red-400 no escuro', () => {
    render(<UserMenu />);
    fireEvent.pointerDown(screen.getByRole('button', { name: /Ana/ }), { button: 0, ctrlKey: false });
    const sair = screen.getByRole('menuitem', { name: 'Sair' });
    expect(sair).toHaveClass('text-red-700', 'focus:text-red-700', 'dark:text-red-400', 'dark:focus:text-red-400');
    expect(sair.className).not.toMatch(/red-600/);
  });
});
