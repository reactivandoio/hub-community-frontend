import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { success, error } = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success, error } }));

import { ShareMenu } from '@/components/share-menu';

const setClipboard = (value: unknown) =>
  Object.defineProperty(navigator, 'clipboard', { value, configurable: true });

beforeEach(() => {
  success.mockClear();
  error.mockClear();
});

afterEach(() => {
  // @ts-expect-error limpar o mock
  delete navigator.share;
  setClipboard(undefined);
});

const renderNative = async (share: unknown, props = {}) => {
  Object.assign(navigator, { share });
  render(<ShareMenu url="https://x.io/e" title="E" {...props} />);
  const btn = await screen.findByRole('button', { name: 'Compartilhar' });
  await act(async () => {
    fireEvent.click(btn);
  });
};

describe('ShareMenu', () => {
  it('usa navigator.share quando existe e avisa o canal', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const onShare = vi.fn();
    await renderNative(share, { onShare });
    expect(share).toHaveBeenCalledWith({ title: 'E', url: 'https://x.io/e' });
    expect(onShare).toHaveBeenCalledWith('native');
  });

  it('AbortError: sem toast, sem cópia e sem onShare', async () => {
    const writeText = vi.fn();
    setClipboard({ writeText });
    const onShare = vi.fn();
    await renderNative(vi.fn().mockRejectedValue(new DOMException('x', 'AbortError')), { onShare });
    expect(writeText).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(onShare).not.toHaveBeenCalled();
  });

  it('erro que não é AbortError cai para copiar o link', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText });
    const onShare = vi.fn();
    await renderNative(vi.fn().mockRejectedValue(new Error('boom')), { onShare });
    expect(writeText).toHaveBeenCalledWith('https://x.io/e');
    expect(success).toHaveBeenCalledWith('Link copiado');
    expect(onShare).toHaveBeenCalledWith('copy');
  });

  it('throw síncrono do share também cai para copiar', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText });
    await renderNative(
      vi.fn(() => {
        throw new Error('sync');
      }),
    );
    expect(writeText).toHaveBeenCalled();
  });

  it('sem navigator.share, abre o menu com copiar, WhatsApp e LinkedIn', async () => {
    const onShare = vi.fn();
    render(<ShareMenu url="https://x.io/e" title="E" onShare={onShare} />);
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Compartilhar' }));
    expect(await screen.findByRole('menuitem', { name: 'Copiar link' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'WhatsApp' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'LinkedIn' })).toBeInTheDocument();
    expect(onShare).not.toHaveBeenCalled();
  });

  it('sem clipboard, mostra o toast amigável e não chama onShare', async () => {
    setClipboard(undefined);
    const onShare = vi.fn();
    render(<ShareMenu url="https://x.io/e" title="E" onShare={onShare} />);
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Compartilhar' }));
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Copiar link' }));
    await waitFor(() =>
      expect(error).toHaveBeenCalledWith('Não deu para copiar. Selecione o endereço na barra e copie.'),
    );
    expect(onShare).not.toHaveBeenCalled();
  });

  it('copiar com sucesso chama onShare("copy"); WhatsApp chama onShare("whatsapp")', async () => {
    setClipboard({ writeText: vi.fn().mockResolvedValue(undefined) });
    const onShare = vi.fn();
    render(<ShareMenu url="https://x.io/e" title="E" onShare={onShare} />);
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Compartilhar' }));
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Copiar link' }));
    await waitFor(() => expect(onShare).toHaveBeenCalledWith('copy'));

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Compartilhar' }));
    const wa = await screen.findByRole('menuitem', { name: 'WhatsApp' });
    wa.addEventListener('click', (e) => e.preventDefault());
    fireEvent.click(wa);
    expect(onShare).toHaveBeenCalledWith('whatsapp');
  });

  it('sem url, compartilha a URL canônica, sem query nem hash', async () => {
    window.history.pushState({}, '', '/events/abc?utm_source=x&coupon=1#h');
    const share = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share });
    render(<ShareMenu title="E" />);
    const btn = await screen.findByRole('button', { name: 'Compartilhar' });
    await act(async () => {
      fireEvent.click(btn);
    });
    expect(share).toHaveBeenCalledWith({ title: 'E', url: `${window.location.origin}/events/abc` });
  });
});
