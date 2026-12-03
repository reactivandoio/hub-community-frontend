import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { EventCard } from '@/components/event-card';
import type { Event } from '@/lib/types';

const base = {
  id: '1', slug: 'react-go', title: 'React Goiânia', start_date: '2026-12-13T12:00:00Z', end_date: '2026-12-13T15:00:00Z',
  communities: [{ id: 'c', title: 'GoJS' }], talks: [], location: { city: 'Goiânia' },
} as unknown as Event;
const now = new Date('2026-12-01T00:00:00Z');

describe('EventCard', () => {
  it('título, data, cidade, comunidade e link pelo slug', () => {
    render(<EventCard event={base} now={now} />);
    expect(screen.getByRole('link', { name: /React Goiânia/ })).toHaveAttribute('href', '/events/react-go');
    expect(screen.getByText('13')).toBeInTheDocument();
    expect(screen.getByText(/· Goiânia/)).toBeInTheDocument();
    expect(screen.getByText('por GoJS')).toBeInTheDocument();
    expect(screen.getByText('Presencial')).toBeInTheDocument();
  });

  it('selos Online e Gratuito', () => {
    const free = [{ enabled: true, name: 'I', batches: [{ batch_number: 1, value: 0, enabled: true, half_price_eligible: false, valid_from: '2026-11-01T00:00:00Z', valid_until: '2026-12-31T00:00:00Z' }] }];
    render(<EventCard event={{ ...base, is_online: true, products: free } as unknown as Event} now={now} />);
    expect(screen.getByText('Online')).toBeInTheDocument();
    expect(screen.getByText('Gratuito')).toHaveClass('bg-highlight');
  });

  it('"N vão" só com o campo e a partir de 10', () => {
    const { rerender } = render(<EventCard event={{ ...base, signups_count: 12 }} />);
    expect(screen.getByText('12 vão')).toBeInTheDocument();
    rerender(<EventCard event={{ ...base, signups_count: 9 }} />);
    expect(screen.queryByText(/vão/)).toBeNull();
  });

  it('cai no slug, documentId ou id e usa /placeholder.svg sem imagem', () => {
    const { container } = render(<EventCard event={{ ...base, slug: undefined, documentId: 'doc1' }} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/events/doc1');
    expect(container.querySelector('img')?.getAttribute('src')).toContain('placeholder.svg');
  });

  it('selo de estado para evento ao vivo ou encerrado', () => {
    const { rerender, container } = render(<EventCard event={base} status="ongoing" />);
    const live = screen.getByText('Acontecendo agora');
    expect(live).toHaveClass('bg-primary', 'text-primary-foreground');
    // The dot pulses only without prefers-reduced-motion.
    const dot = container.querySelector('[data-live-dot]');
    expect(dot).toHaveClass('motion-safe:animate-pulse');
    expect(dot?.className).not.toMatch(/(^|\s)animate-pulse/);
    expect(screen.queryByText('Ao Vivo')).toBeNull();
    rerender(<EventCard event={base} status="past" />);
    expect(screen.getByText('Finalizado')).toBeInTheDocument();
  });

  it('o movimento do hover só vale sem prefers-reduced-motion', () => {
    const { container } = render(<EventCard event={base} />);
    expect(container.innerHTML).not.toMatch(/(^|[\s"])group-hover:scale/);
    expect(container.innerHTML).toMatch(/motion-safe:group-hover:scale/);
  });
});

describe('EventCard capa (REA-112)', () => {
  it('mostra a capa inteira, no aspecto 1200×630, com fundo desfocado da própria imagem', () => {
    const { container } = render(<EventCard event={{ ...base, images: ['/capa.jpg'] } as unknown as Event} />);
    const cover = container.querySelector('[data-event-cover]');
    expect(cover).toHaveClass('aspect-[1200/630]');
    const [backdrop, art] = Array.from(cover!.querySelectorAll('img'));
    expect(art).toHaveClass('object-contain');
    expect(art.className).not.toMatch(/object-cover/);
    expect(backdrop).toHaveClass('object-cover', 'blur-2xl');
    expect(backdrop.closest('[aria-hidden]')).not.toBeNull();
    expect(backdrop.getAttribute('src')).toBe(art.getAttribute('src'));
  });

  it('sem capa, o placeholder preenche a caixa, sem fundo desfocado', () => {
    const { container } = render(<EventCard event={base} />);
    const imgs = container.querySelectorAll('[data-event-cover] img');
    expect(imgs).toHaveLength(1);
    expect(imgs[0]).toHaveClass('object-cover');
  });

  it('o selo de data e o de estado ficam fora da arte', () => {
    const { container } = render(<EventCard event={base} status="past" />);
    const cover = container.querySelector('[data-event-cover]')!;
    expect(cover).not.toHaveTextContent('13');
    expect(cover).not.toHaveTextContent('Finalizado');
    expect(screen.getByText('13')).toBeInTheDocument();
    expect(screen.getByText('Finalizado')).toBeInTheDocument();
  });

  it('o selo de data tem largura fixa, para os títulos alinharem entre cards no celular', () => {
    render(<EventCard event={base} />);
    expect(screen.getByText('13').parentElement).toHaveClass('w-[3.75rem]', 'shrink-0');
  });
});

describe('EventCard preview', () => {
  it('não é link nem entra na ordem de tab, mas mostra o mesmo conteúdo', () => {
    const { container } = render(<EventCard event={base} preview />);
    expect(screen.queryByRole('link')).toBeNull();
    expect(container.querySelector('[href], [tabindex]')).toBeNull();
    expect(screen.getByText('React Goiânia')).toBeInTheDocument();
  });
  it('a linha de quando mostra só a hora (o dia vem do DateBlock)', () => {
    render(<EventCard event={base} />);
    expect(screen.getByText('09:00 · Goiânia')).toBeInTheDocument();
  });
});
