import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StepIndicator, stepTotalPaid } from '@/components/signup/step-indicator';

describe('StepIndicator', () => {
  it.each([
    ['select', false, 'Etapa 1 de 3'],
    ['confirm', false, 'Etapa 2 de 3'],
    ['success', false, 'Etapa 3 de 3'],
    ['select', true, 'Etapa 1 de 4'],
    ['payment', true, 'Etapa 3 de 4'],
    ['success', true, 'Etapa 4 de 4'],
  ] as const)('%s (pago=%s) → %s', (step, paid, text) => {
    render(<StepIndicator step={step} paid={paid} />);
    expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', text);
  });

  it('deixa espaço antes do título da etapa', () => {
    render(<StepIndicator step="select" paid={false} />);
    expect(screen.getByTestId('step-indicator')).toHaveClass('mb-4');
  });

  it('etapa de pagamento num evento gratuito não passa do fim', () => {
    render(<StepIndicator step="payment" paid={false} />);
    expect(screen.getByText('Etapa 1 de 3')).toBeInTheDocument();
  });
});

describe('stepTotalPaid', () => {
  it('pago quando o preço final é maior que zero', () => {
    expect(stepTotalPaid('select', 10)).toBe(true);
    expect(stepTotalPaid('confirm', 0)).toBe(false);
  });
  it('na etapa de pagamento conta como pago mesmo com preço zero', () => {
    expect(stepTotalPaid('payment', 0)).toBe(true);
  });
});
