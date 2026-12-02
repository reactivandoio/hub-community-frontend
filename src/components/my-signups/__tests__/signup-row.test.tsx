import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SignupRow } from '@/components/my-signups/signup-row';
import type { MySignup } from '@/lib/my-signups';

const signup: MySignup = {
  id: '1', code: 'ABC123', product_name: 'Ingresso', payment_status: 'CONFIRMED', holds_place: true, certificate_code: null,
  event: { id: 'e', slug: 'react-go', title: 'React Goiânia', start_date: '2099-01-10T12:00:00Z', end_date: '2099-01-10T15:00:00Z' },
};

describe('SignupRow', () => {
  it('próxima: QR, agenda e arte; sem certificado', () => {
    render(<SignupRow signup={signup} past={false} />);
    expect(screen.getByRole('link', { name: 'React Goiânia' })).toHaveAttribute('href', '/events/react-go');
    expect(screen.getByText('Ingresso')).toBeInTheDocument();
    expect(screen.getByText('Confirmada')).toHaveClass('bg-secondary');
    expect(screen.getByRole('button', { name: /Adicionar ao Calendário/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Gerar arte' })).toHaveAttribute('href', '/events/react-go/arte');
    expect(screen.queryByRole('link', { name: 'Certificado' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Ver QR' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByTestId('signup-ticket-qr')).toBeInTheDocument();
  });

  it('passada com certificado: link do certificado, sem QR', () => {
    render(<SignupRow signup={{ ...signup, certificate_code: 'CERT9' }} past />);
    expect(screen.getByRole('link', { name: 'Certificado' })).toHaveAttribute('href', '/certificado/CERT9');
    expect(screen.queryByRole('button', { name: 'Ver QR' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Gerar arte' })).toBeNull();
  });

  it('passada sem certificado: nenhum link de certificado', () => {
    render(<SignupRow signup={signup} past />);
    expect(screen.queryByRole('link', { name: 'Certificado' })).toBeNull();
  });

  it('pagamento pendente: selo de destaque, sem QR, com link para a inscrição', () => {
    render(<SignupRow signup={{ ...signup, payment_status: 'PEDING_PAYMENT', holds_place: false }} past={false} />);
    expect(screen.getByText('Pagamento pendente')).toHaveClass('bg-highlight', 'text-highlight-foreground');
    expect(screen.queryByRole('button', { name: 'Ver QR' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Ver inscrição' })).toHaveAttribute('href', '/events/react-go/signup');
  });

  it('sem slug, os links usam o id do evento', () => {
    render(<SignupRow signup={{ ...signup, event: { ...signup.event, slug: null } }} past={false} />);
    expect(screen.getByRole('link', { name: 'React Goiânia' })).toHaveAttribute('href', '/events/e');
  });

  it('nenhum texto abaixo de 13 px', () => {
    const { container } = render(<SignupRow signup={{ ...signup, certificate_code: 'X' }} past />);
    expect(container.innerHTML).not.toMatch(/text-xs|text-\[1[0-2]px\]/);
  });
});
