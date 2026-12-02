import { fireEvent, render, screen, within } from '@testing-library/react';
import { toast } from 'sonner';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CopyValue } from '@/components/brand/marca/copy-value';
import { ColorsSection } from '@/components/brand/marca/colors-section';
import { LogoSection } from '@/components/brand/marca/logo-section';
import { BRAND_ASSETS, BRAND_COLORS, CONTRAST_PAIRS } from '@/lib/brand';

afterEach(() => vi.unstubAllGlobals());

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

describe('CopyValue', () => {
  it('mostra o toast de erro quando a área de transferência não existe', () => {
    vi.stubGlobal('navigator', { ...navigator, clipboard: undefined });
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
    const names = screen.getAllByRole('link').map((a) => a.getAttribute('aria-label'));
    expect(new Set(names).size).toBe(names.length);
    expect(names).toContain('Baixar Logo horizontal, versão clara, em SVG');
    expect(names).toContain('Baixar Símbolo, versão mono-tinta, em PNG');
  });

  it('usa o feminino em versão clara/escura', () => {
    render(<LogoSection />);
    expect(screen.getAllByRole('img', { name: 'Ícone do app, versão clara' }).length).toBe(1);
    expect(screen.getAllByRole('img', { name: 'Ícone do app, versão escura' }).length).toBe(1);
    expect(document.body.textContent).not.toMatch(/versão (claro|escuro)/);
  });
});

describe('ColorsSection', () => {
  it('lista as cores e copia o HEX', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    render(<ColorsSection />);
    for (const c of BRAND_COLORS) expect(screen.getByText(c.name)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Copiar #00875A' }));
    expect(writeText).toHaveBeenCalledWith('#00875A');
    expect(screen.getByRole('button', { name: 'Copiar rgb(0, 135, 90)' })).toBeInTheDocument();
  });

  it('tabela de tokens tem colunas Claro e Escuro, e o contraste aparece nos dois temas', () => {
    render(<ColorsSection />);
    expect(screen.getByRole('columnheader', { name: 'Claro' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Escuro' })).toBeInTheDocument();
    expect(screen.getAllByTestId('contrast-row')).toHaveLength(CONTRAST_PAIRS.length);
    const ring = screen.getByText('anel de foco / fundo').closest('tr')!;
    expect(ring.textContent).toContain('AA (não texto)');
    expect(ring.textContent).not.toContain('AA grande');
  });
});
