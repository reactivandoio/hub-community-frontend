import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { SignupBar, SignupCtaButton, signupBarVisible } from '@/components/event/signup-bar';
import { signupCta } from '@/lib/signup-cta';

const ctaInput = {
  eventPath: '/events/x',
  hasInternalRegistration: true,
  subscriptionLink: null,
  signedUp: false,
  summary: { kind: 'free' } as const,
  coupon: null,
};
const base = {
  summary: { kind: 'free' } as const,
  cta: signupCta(ctaInput),
  ended: false,
  start_date: '2027-01-25T21:30:00.000Z',
};

describe('SignupBar static + preview', () => {
  it('renderiza em linha, sem lg:hidden nem dark:, e sem link no preview', () => {
    const { container } = render(<SignupBar {...base} slotsLeft={3} variant="static" preview />);
    expect(screen.getByRole('region', { name: 'Inscrição' })).toBeInTheDocument();
    expect(screen.getByText('Quero ir')).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
    expect(container.innerHTML).not.toMatch(/lg:hidden|dark:/);
  });
});

describe('SignupBar', () => {
  it('mostra preço, vagas e "Quero ir"', () => {
    render(<SignupBar {...base} slotsLeft={18} variant="mobile" />);
    expect(screen.getByText('Gratuito')).toBeInTheDocument();
    expect(screen.getByText('18 vagas')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Quero ir' })).toHaveAttribute('href', '/events/x/signup');
  });
  it('uma vaga fica no singular', () => {
    render(<SignupBar {...base} slotsLeft={1} variant="mobile" />);
    expect(screen.getByText('1 vaga')).toBeInTheDocument();
  });
  it('inscrito vê "Ver minha inscrição"', () => {
    render(<SignupBar {...base} cta={signupCta({ ...ctaInput, signedUp: true })} variant="mobile" />);
    expect(screen.getByRole('link', { name: 'Ver minha inscrição' })).toBeInTheDocument();
  });
  it('some quando o evento acabou', () => {
    const { container } = render(<SignupBar {...base} ended variant="mobile" />);
    expect(container).toBeEmptyDOMElement();
  });
  it('some quando o evento acabou, mesmo para quem se inscreveu', () => {
    const { container } = render(
      <SignupBar {...base} ended cta={signupCta({ ...ctaInput, signedUp: true })} variant="aside" />,
    );
    expect(container).toBeEmptyDOMElement();
  });
  it('versão celular é fixa e só aparece abaixo de lg; a lateral é sticky e só aparece em lg', () => {
    const { container, rerender } = render(<SignupBar {...base} variant="mobile" />);
    expect(container.firstChild).toHaveClass('lg:hidden');
    rerender(<SignupBar {...base} variant="aside" />);
    expect(container.firstChild).toHaveClass('hidden', 'lg:block', 'sticky');
    // Clears the sticky SiteHeader (h-16) on desktop.
    expect(container.firstChild).toHaveClass('top-24');
  });
  it('sem inscrição nenhuma: nem barra do celular nem card lateral', () => {
    const closed = signupCta({ ...ctaInput, hasInternalRegistration: false, summary: null });
    const { container, rerender } = render(<SignupBar {...base} summary={null} cta={closed} variant="mobile" />);
    expect(container).toBeEmptyDOMElement();
    rerender(<SignupBar {...base} summary={null} cta={closed} variant="aside" />);
    expect(container).toBeEmptyDOMElement();
    expect(signupBarVisible(closed, false)).toBe(false);
  });
  it('resumo "closed" com inscrição interna: botão ativo e nenhuma linha "encerradas"', () => {
    const cta = signupCta({ ...ctaInput, summary: { kind: 'closed' } });
    render(<SignupBar {...base} summary={{ kind: 'closed' }} cta={cta} variant="aside" />);
    expect(screen.getByRole('link', { name: /Quero ir/ })).toHaveAttribute('href', '/events/x/signup');
    expect(screen.queryByText(/encerradas/)).toBeNull();
  });
  it('sem linha de preço, a barra do celular mostra a data e a hora curtas (horário de São Paulo)', () => {
    const cta = signupCta({ ...ctaInput, summary: { kind: 'closed' } });
    render(<SignupBar {...base} summary={{ kind: 'closed' }} cta={cta} variant="mobile" />);
    const date = screen.getByText('Seg, 25 jan · 18:30');
    expect(date).toHaveClass('font-display', 'text-base', 'font-semibold', 'text-foreground');
  });
  it('sem resumo de preço mostra "Inscrições abertas"', () => {
    const external = signupCta({ ...ctaInput, hasInternalRegistration: false, summary: null, subscriptionLink: 'https://sympla.com/e' });
    render(<SignupBar {...base} summary={null} cta={external} variant="mobile" />);
    expect(screen.getByText('Inscrições abertas')).toBeInTheDocument();
  });
});

describe('SignupCtaButton', () => {
  it('link externo abre em nova aba e avisa o clique', () => {
    const onNavigate = vi.fn();
    const external = signupCta({ ...ctaInput, hasInternalRegistration: false, summary: null, subscriptionLink: 'https://sympla.com/e' });
    render(<SignupCtaButton cta={external} onNavigate={onNavigate} />);
    const link = screen.getByRole('link', { name: /Quero ir/ });
    expect(link).toHaveAttribute('href', 'https://sympla.com/e');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    fireEvent.click(link);
    expect(onNavigate).toHaveBeenCalledOnce();
  });
  it('sem destino fica desabilitado', () => {
    render(<SignupCtaButton cta={signupCta({ ...ctaInput, hasInternalRegistration: false, summary: null })} />);
    expect(screen.getByRole('button', { name: 'Inscrição indisponível' })).toBeDisabled();
  });
});
