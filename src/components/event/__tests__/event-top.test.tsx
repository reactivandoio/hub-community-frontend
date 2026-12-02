import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DateBlock } from '@/components/event/date-block';
import { EventHero } from '@/components/event/event-hero';
import { GoingCount } from '@/components/event/going-count';
import { HostedBy } from '@/components/event/hosted-by';
import { MapOnDemand } from '@/components/event/map-on-demand';

describe('DateBlock', () => {
  it('mostra dia, mês e dia da semana no fuso de São Paulo', () => {
    // 12/12/2026 é sábado.
    render(<DateBlock start="2026-12-12T12:00:00Z" />);
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText(/dez/i)).toBeInTheDocument();
    expect(screen.getByText(/sáb/i)).toBeInTheDocument();
  });
  it('usa o dia de São Paulo, não o de UTC', () => {
    render(<DateBlock start="2026-12-13T01:00:00Z" />);
    expect(screen.getByText('12')).toBeInTheDocument();
  });
});

describe('GoingCount', () => {
  it('esconde abaixo de 10 e quando não há dado', () => {
    const { container, rerender } = render(<GoingCount count={9} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<GoingCount count={null} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<GoingCount count={undefined} />);
    expect(container).toBeEmptyDOMElement();
  });
  it('mostra "N vão" a partir de 10', () => {
    render(<GoingCount count={10} />);
    expect(screen.getByText('10 vão')).toBeInTheDocument();
  });
});

describe('HostedBy', () => {
  it('lista as comunidades com link', () => {
    render(<HostedBy communities={[{ id: '1', slug: 'reactivando', title: 'Reactivando' }]} />);
    expect(screen.getByText('Organizado por')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Reactivando/ })).toHaveAttribute('href', '/communities/reactivando');
  });
  it('com várias comunidades renderiza um link para cada', () => {
    render(
      <HostedBy
        communities={[
          { id: '1', slug: 'a', title: 'Alfa' },
          { id: '2', slug: 'b', title: 'Beta' },
        ]}
      />,
    );
    expect(screen.getAllByRole('link')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Beta' })).toHaveAttribute('href', '/communities/b');
  });
  it('comunidade sem slug linka pelo id', () => {
    render(<HostedBy communities={[{ id: '42', title: 'Sem Slug' }]} />);
    expect(screen.getByRole('link', { name: 'Sem Slug' })).toHaveAttribute('href', '/communities/42');
  });
  it('comunidade com slug vazio linka pelo id', () => {
    render(<HostedBy communities={[{ id: '7', slug: '', title: 'Slug Vazio' }]} />);
    expect(screen.getByRole('link', { name: 'Slug Vazio' })).toHaveAttribute('href', '/communities/7');
  });
  it('não renderiza sem comunidades', () => {
    const { container } = render(<HostedBy communities={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('MapOnDemand', () => {
  it('só carrega o iframe depois do clique', () => {
    render(<MapOnDemand location={{ title: 'Auditório', full_address: 'Rua 1, Anápolis', google_maps_url: 'https://maps.google.com/?q=x' }} />);
    expect(document.querySelector('iframe')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Ver no mapa' }));
    const iframe = document.querySelector('iframe')!;
    expect(iframe.getAttribute('src')).toContain('output=embed');
    expect(iframe.getAttribute('loading')).toBe('lazy');
    expect(iframe.getAttribute('title')).toBe('Mapa de Auditório');
    expect(iframe.getAttribute('referrerpolicy')).toBe('strict-origin-when-cross-origin');
    expect(screen.getByRole('link', { name: 'Abrir no Google Maps' })).toBeInTheDocument();
  });
  it('sem endereço nem título não oferece o mapa embutido', () => {
    render(<MapOnDemand location={{ google_maps_url: 'https://maps.google.com/?q=x' }} />);
    expect(screen.queryByRole('button', { name: 'Ver no mapa' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Abrir no Google Maps' })).toBeInTheDocument();
  });
});

const base = {
  title: 'Meetup',
  start_date: '2026-12-12T12:00:00Z',
  end_date: '2026-12-12T15:00:00Z',
  images: [] as string[],
  communities: [{ id: '1', slug: 'reactivando', title: 'Reactivando' }],
};

describe('EventHero', () => {
  it('mostra título, selo de formato, organizador e preço', () => {
    render(
      <EventHero
        event={{ ...base, location: { title: 'Auditório' }, products: [{ id: 'p', enabled: true, batches: [{ batch_number: 1, value: 0, enabled: true }] }] }}
        onOpenImage={() => {}}
      >
        <button>acao</button>
      </EventHero>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Meetup' })).toBeInTheDocument();
    expect(screen.getByText('Presencial')).toBeInTheDocument();
    expect(screen.getByText('Organizado por')).toBeInTheDocument();
    expect(screen.getByText('Gratuito')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'acao' })).toBeInTheDocument();
  });
  it('selo segue a regra antiga: is_online → Online, senão Presencial (sem "Híbrido")', () => {
    const { rerender } = render(<EventHero event={{ ...base, is_online: true, location: { title: 'X' } }} onOpenImage={() => {}} />);
    expect(screen.getByText('Online')).toBeInTheDocument();
    expect(screen.queryByText('Híbrido')).toBeNull();
    rerender(<EventHero event={{ ...base, is_online: true }} onOpenImage={() => {}} />);
    expect(screen.getByText('Online')).toBeInTheDocument();
    rerender(<EventHero event={{ ...base, is_online: false, location: null }} onOpenImage={() => {}} />);
    expect(screen.getByText('Presencial')).toBeInTheDocument();
  });
  it('"Quem vai" só com signups_count >= 10', () => {
    const { rerender } = render(<EventHero event={{ ...base, signups_count: 9 }} onOpenImage={() => {}} />);
    expect(screen.queryByText(/vão/)).toBeNull();
    rerender(<EventHero event={{ ...base, signups_count: 25 }} onOpenImage={() => {}} />);
    expect(screen.getByText('25 vão')).toBeInTheDocument();
  });
  it('clicar na capa abre a imagem', () => {
    let opened = false;
    render(<EventHero event={base} onOpenImage={() => (opened = true)} />);
    fireEvent.click(screen.getByRole('button', { name: /Ver imagem/ }));
    expect(opened).toBe(true);
  });
});
