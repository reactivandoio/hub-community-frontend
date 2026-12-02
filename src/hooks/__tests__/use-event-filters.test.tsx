import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

let search = '';
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(search),
  usePathname: () => '/events',
}));

import { useEventFilters } from '@/hooks/use-event-filters';

describe('useEventFilters', () => {
  beforeEach(() => {
    search = '';
    vi.restoreAllMocks();
  });

  it('lê os filtros da URL', () => {
    search = 'cidade=Goi%C3%A2nia&quando=semana';
    const { result } = renderHook(() => useEventFilters());
    expect(result.current[0]).toMatchObject({ cidade: 'Goiânia', quando: 'semana', formato: 'todos' });
  });

  it('grava o patch na URL sem criar entrada no histórico', () => {
    search = 'cidade=Goi%C3%A2nia';
    const replace = vi.spyOn(window.history, 'replaceState');
    const { result } = renderHook(() => useEventFilters());
    act(() => result.current[1]({ preco: 'gratuito' }));
    expect(replace).toHaveBeenCalledWith(null, '', '/events?cidade=Goi%C3%A2nia&preco=gratuito');
  });

  it('sem filtro, volta para o caminho limpo', () => {
    search = 'formato=online';
    const replace = vi.spyOn(window.history, 'replaceState');
    const { result } = renderHook(() => useEventFilters());
    act(() => result.current[1]({ formato: 'todos' }));
    expect(replace).toHaveBeenCalledWith(null, '', '/events');
  });
});
