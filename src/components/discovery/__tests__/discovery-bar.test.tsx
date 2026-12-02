import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DiscoveryBar } from '@/components/discovery/discovery-bar';
import { DEFAULT_FILTERS } from '@/lib/event-filters';

describe('DiscoveryBar', () => {
  it('atalhos alternam e chamam onChange com o patch', () => {
    const onChange = vi.fn();
    render(<DiscoveryBar cities={['Anápolis', 'Goiânia']} value={DEFAULT_FILTERS} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Esta semana' }));
    expect(onChange).toHaveBeenCalledWith({ quando: 'semana' });
    fireEvent.click(screen.getByRole('button', { name: 'Gratuitos' }));
    expect(onChange).toHaveBeenCalledWith({ preco: 'gratuito' });
  });
  it('atalho ativo fica marcado e desliga no segundo clique', () => {
    const onChange = vi.fn();
    render(<DiscoveryBar cities={[]} value={{ ...DEFAULT_FILTERS, formato: 'online' }} onChange={onChange} />);
    const online = screen.getByRole('button', { name: 'Online' });
    expect(online).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(online);
    expect(onChange).toHaveBeenCalledWith({ formato: 'todos' });
  });
  it('busca tem rótulo acessível', () => {
    render(<DiscoveryBar cities={[]} value={DEFAULT_FILTERS} onChange={vi.fn()} />);
    expect(screen.getByRole('searchbox', { name: 'Buscar eventos, comunidades ou cidades' })).toBeInTheDocument();
  });
  it('a busca guarda o espaço digitado, mesmo com a URL aparando o texto', () => {
    const onChange = vi.fn();
    const { rerender } = render(<DiscoveryBar cities={[]} value={DEFAULT_FILTERS} onChange={onChange} />);
    const box = screen.getByRole('searchbox');
    fireEvent.change(box, { target: { value: 'Go ' } });
    expect(onChange).toHaveBeenCalledWith({ q: 'Go ' });
    // parseEventFilters trims: the URL comes back as "Go".
    rerender(<DiscoveryBar cities={[]} value={{ ...DEFAULT_FILTERS, q: 'Go' }} onChange={onChange} />);
    expect(box).toHaveValue('Go ');
  });
  it('a busca acompanha uma mudança vinda de fora (limpar filtros)', () => {
    const { rerender } = render(
      <DiscoveryBar cities={[]} value={{ ...DEFAULT_FILTERS, q: 'react' }} onChange={vi.fn()} />,
    );
    expect(screen.getByRole('searchbox')).toHaveValue('react');
    rerender(<DiscoveryBar cities={[]} value={DEFAULT_FILTERS} onChange={vi.fn()} />);
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });
  it('o seletor de cidade tem rótulo e mostra a cidade da URL mesmo fora da lista', () => {
    render(<DiscoveryBar cities={['Goiânia']} value={{ ...DEFAULT_FILTERS, cidade: 'Rio Verde' }} onChange={vi.fn()} />);
    const select = screen.getByRole('combobox', { name: 'Cidade' });
    expect(select).toHaveTextContent('Rio Verde');
  });
  it('com #busca no endereço (o "Buscar" do cabeçalho), o campo já vem com o foco', () => {
    window.history.replaceState(null, '', '/events#busca');
    render(<DiscoveryBar cities={[]} value={DEFAULT_FILTERS} onChange={vi.fn()} />);
    expect(screen.getByRole('searchbox')).toHaveFocus();
    expect(screen.getByRole('searchbox')).toHaveAttribute('id', 'busca');
    // The hash scroll must not leave the field under the sticky header.
    expect(screen.getByRole('searchbox')).toHaveClass('scroll-mt-24');
    window.history.replaceState(null, '', '/');
  });
  it('sem #busca, não rouba o foco', () => {
    render(<DiscoveryBar cities={[]} value={DEFAULT_FILTERS} onChange={vi.fn()} />);
    expect(screen.getByRole('searchbox')).not.toHaveFocus();
  });
});
