import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { NextEventHighlight } from '@/components/community/next-event-highlight';
import type { Event } from '@/lib/types';

const ev = { id: '1', slug: 'a', title: 'Próximo encontro', start_date: '2099-01-10T12:00:00Z', end_date: '2099-01-10T15:00:00Z', communities: [], talks: [] } as unknown as Event;

describe('NextEventHighlight', () => {
  it('destaca o próximo evento com botão de inscrição', () => {
    render(<NextEventHighlight event={ev} />);
    expect(screen.getByText('Próximo encontro')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Quero ir' })).toHaveAttribute('href', '/events/a/signup');
  });

  it('mostra a data e o local, e o título leva à página do evento', () => {
    render(
      <NextEventHighlight
        event={{ ...ev, is_online: false, location: { title: 'Sebrae', city: 'Goiânia' } } as unknown as Event}
      />,
    );
    expect(screen.getByRole('link', { name: 'Próximo encontro' })).toHaveAttribute('href', '/events/a');
    expect(screen.getByText(/10 de janeiro/)).toBeInTheDocument();
    expect(screen.getByText('Sebrae · Goiânia')).toBeInTheDocument();
  });

  it('evento online diz "Online" no lugar do local', () => {
    render(<NextEventHighlight event={{ ...ev, is_online: true, location: null } as unknown as Event} />);
    expect(screen.getByText('Online')).toBeInTheDocument();
  });
});
