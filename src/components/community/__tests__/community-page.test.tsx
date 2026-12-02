import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { NextEventHighlight } from '@/components/community/next-event-highlight';
import type { Event } from '@/lib/types';

const INTERNAL = [{ id: 'p1', name: 'Ingresso', enabled: true, can_be_listed: true, batches: [{ id: 'b1', batch_number: 1, value: 0, enabled: true }] }];
const ev = { id: '1', slug: 'a', title: 'Próximo encontro', start_date: '2099-01-10T12:00:00Z', end_date: '2099-01-10T15:00:00Z', communities: [], talks: [], products: INTERNAL } as unknown as Event;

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

  it('inscrição externa: "Quero ir" abre o link do organizador em nova aba', () => {
    const external = { ...ev, products: [], subscription_link: 'https://sympla.com.br/x' } as unknown as Event;
    render(<NextEventHighlight event={external} />);
    const link = screen.getByRole('link', { name: 'Quero ir' });
    expect(link).toHaveAttribute('href', 'https://sympla.com.br/x');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('sem inscrição (nem interna nem externa): sem botão, só o link para o evento', () => {
    // A hidden product (can_be_listed false) is not sold on the signup page, so it does not count.
    const hidden = [{ ...INTERNAL[0], can_be_listed: false }];
    render(<NextEventHighlight event={{ ...ev, products: hidden } as unknown as Event} />);
    expect(screen.queryByRole('link', { name: 'Quero ir' })).toBeNull();
    expect(screen.queryByText(/indisponível/)).toBeNull();
    expect(screen.getByRole('link', { name: 'Próximo encontro' })).toHaveAttribute('href', '/events/a');
  });

  it('o clique em "Quero ir" avisa quem rastreia', () => {
    const onSignupClick = vi.fn();
    render(<NextEventHighlight event={ev} onSignupClick={onSignupClick} />);
    fireEvent.click(screen.getByRole('link', { name: 'Quero ir' }));
    expect(onSignupClick).toHaveBeenCalledTimes(1);
  });
});
