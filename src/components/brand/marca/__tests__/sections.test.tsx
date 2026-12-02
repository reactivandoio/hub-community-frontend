import { fireEvent, render, screen, within } from '@testing-library/react';
import { toast } from 'sonner';
import { describe, expect, it, vi } from 'vitest';

import { CopyValue } from '@/components/brand/marca/copy-value';
import { ColorsSection } from '@/components/brand/marca/colors-section';
import { LogoSection } from '@/components/brand/marca/logo-section';
import { BRAND_ASSETS, BRAND_COLORS, CONTRAST_PAIRS } from '@/lib/brand';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

describe('CopyValue', () => {
  it('mostra o toast de erro quando a área de transferência não existe', () => {
    Object.assign(navigator, { clipboard: undefined });
    render(<CopyValue value="#00875A" />);
    fireEvent.click(screen.getByRole('button', { name: 'Copiar #00875A' }));
    expect(toast.error).toHaveBeenCalledWith('Não deu para copiar. Selecione e copie à mão.');
  });
});

describe('LogoSection', () => {
  it('mostra claro e escuro de cada peça, com download de SVG e PNG', () => {
    render(<LogoSection />);
    for (const id of ['hub-logo-horizontal', 'hub-logo-vertical', 'hub-simbolo', 'hub-icone-app']) {
      const card = screen.getByTestId(`logo-${id}`);
      expect(within(card).getByTestId('half-claro')).toHaveClass('light');
      expect(within(card).getByTestId('half-escuro')).toHaveClass('dark');
    }
    const links = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
    for (const a of BRAND_ASSETS.filter((x) => x.id !== 'hub-og-padrao')) {
      expect(links).toContain(a.svg);
      expect(links).toContain(a.png[a.png.length - 1]);
    }
    screen.getAllByRole('link').forEach((a) => expect(a).toHaveAttribute('download'));
  });
});

describe('ColorsSection', () => {
  it('lista as cores e copia o HEX', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<ColorsSection />);
    for (const c of BRAND_COLORS) expect(screen.getByText(c.name)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Copiar #00875A' }));
    expect(writeText).toHaveBeenCalledWith('#00875A');
  });

  it('tabela de tokens tem colunas Claro e Escuro, e o contraste aparece nos dois temas', () => {
    render(<ColorsSection />);
    expect(screen.getByRole('columnheader', { name: 'Claro' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Escuro' })).toBeInTheDocument();
    expect(screen.getAllByTestId('contrast-row')).toHaveLength(CONTRAST_PAIRS.length);
  });
});
