import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ShareMenu } from '@/components/share-menu';

afterEach(() => {
  // @ts-expect-error limpar o mock
  delete navigator.share;
});

describe('ShareMenu', () => {
  it('usa navigator.share quando existe', () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share });
    render(<ShareMenu url="https://x.io/e" title="E" />);
    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }));
    expect(share).toHaveBeenCalledWith({ title: 'E', url: 'https://x.io/e' });
  });

  it('sem navigator.share, abre o menu com copiar, WhatsApp e LinkedIn', async () => {
    render(<ShareMenu url="https://x.io/e" title="E" />);
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Compartilhar' }));
    expect(await screen.findByRole('menuitem', { name: 'Copiar link' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'WhatsApp' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'LinkedIn' })).toBeInTheDocument();
  });
});
