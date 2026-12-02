import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Footer } from '@/components/footer';

describe('Footer', () => {
  it('não aponta para rotas inexistentes', () => {
    const { container } = render(<Footer />);
    const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/marca');
    expect(hrefs).not.toContain('/help');
    expect(hrefs).not.toContain('/contact');
    expect(hrefs.some((h) => h?.startsWith('mailto:'))).toBe(true);
  });
  it('tem o seletor de tema, que no celular não tem outro lugar', () => {
    render(<Footer />);
    expect(screen.getByRole('button', { name: 'Alternar tema' })).toBeInTheDocument();
  });
});
