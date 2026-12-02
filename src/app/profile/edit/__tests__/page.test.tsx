import { MockedProvider } from '@apollo/client/testing';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), back: vi.fn() }) }));
vi.mock('@/contexts/login-prompt-context', () => ({ useLoginPrompt: () => ({ requestLogin: vi.fn() }) }));
vi.mock('@/contexts/auth-context', () => ({
  useAuth: () => ({
    user: { name: 'Ana', username: '', email: 'ana@x.com' },
    isAuthenticated: true,
    isHydrated: true,
    isLoading: false,
    syncUser: vi.fn(),
  }),
}));

import EditProfilePage from '@/app/profile/edit/page';

const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const renderPage = () =>
  render(
    <MockedProvider mocks={[]}>
      <EditProfilePage />
    </MockedProvider>,
  );

const photo = (bytes: number) => {
  const f = new File(['x'], 'foto.jpg', { type: 'image/jpeg' });
  Object.defineProperty(f, 'size', { value: bytes });
  return f;
};

const pick = (container: HTMLElement, file: File, index = 0) => {
  const input = container.querySelectorAll('input[type="file"]')[index] as HTMLInputElement;
  fireEvent.change(input, { target: { files: [file] } });
};

describe('/profile/edit: foto grande demais', () => {
  it('acima de 10 MB: avisa antes de enviar', async () => {
    const { container } = renderPage();
    pick(container, photo(10 * 1024 * 1024 + 1));
    expect(await screen.findByText('A foto precisa ter até 10 MB.')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('413 do servidor vira a mesma mensagem', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 413, json: async () => ({}) });
    const { container } = renderPage();
    pick(container, photo(1024), 1);
    expect(await screen.findByText('A foto precisa ter até 10 MB.')).toBeInTheDocument();
  });

  it('"File too large" no corpo também', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 400, json: async () => ({ error: 'File too large' }) });
    const { container } = renderPage();
    pick(container, photo(1024));
    expect(await screen.findByText('A foto precisa ter até 10 MB.')).toBeInTheDocument();
    expect(screen.queryByText('File too large')).toBeNull();
  });

  it('outro erro: mensagem amigável; caixa de erro AA nos dois temas', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500, json: async () => ({ error: 'S3 exploded' }) });
    const { container } = renderPage();
    pick(container, photo(1024));
    const msg = await screen.findByText(/Não conseguimos enviar sua foto de perfil agora/);
    expect(screen.queryByText(/S3/)).toBeNull();
    expect(msg).toHaveClass('text-red-700', 'dark:text-red-300');
    const close = screen.getByRole('button', { name: 'Fechar aviso' });
    expect(close.querySelector('svg')).toHaveClass('text-red-700', 'dark:text-red-300');
  });
});
