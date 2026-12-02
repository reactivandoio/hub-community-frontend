import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { NoEvents } from '@/components/discovery/no-events';
import { DEFAULT_FILTERS } from '@/lib/event-filters';

describe('NoEvents', () => {
  it('diz o que faltou e oferece os online, saindo da cidade', () => {
    const onChange = vi.fn();
    render(<NoEvents filters={{ ...DEFAULT_FILTERS, cidade: 'Goiânia', quando: 'semana' }} onChange={onChange} />);
    expect(screen.getByText('Não achamos eventos em Goiânia esta semana. Veja os online.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ver eventos online' }));
    expect(onChange).toHaveBeenCalledWith({ formato: 'online', cidade: '' });
  });
  it('já no online, só oferece limpar os filtros', () => {
    const onChange = vi.fn();
    render(<NoEvents filters={{ ...DEFAULT_FILTERS, formato: 'online' }} onChange={onChange} />);
    expect(screen.getByText('Não achamos eventos online.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ver eventos online' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(onChange).toHaveBeenCalledWith(DEFAULT_FILTERS);
  });
});
