import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { LoadError } from '@/components/load-error';

describe('LoadError', () => {
  it('fala com quem participa e oferece tentar de novo', () => {
    const retry = vi.fn();
    render(<LoadError what="os eventos" onRetry={retry} />);
    expect(screen.getByText('Não conseguimos carregar os eventos agora. Tente de novo em instantes.')).toBeInTheDocument();
    expect(screen.queryByText(/GraphQL/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(retry).toHaveBeenCalled();
  });
});
