import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';

import AboutPage from '@/app/about/page';

// framer-motion's whileInView needs IntersectionObserver, which jsdom lacks.
beforeAll(() => {
  class IO {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  globalThis.IntersectionObserver = IO as unknown as typeof IntersectionObserver;
});

describe('Sobre: seção da marca', () => {
  it('fala da marca e leva para /marca e para o kit', () => {
    render(<AboutPage />);
    expect(screen.getByRole('heading', { name: 'Use a marca do Hub' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver a página da marca' })).toHaveAttribute('href', '/marca');
    const kit = screen.getByRole('link', { name: /Baixar kit completo/ });
    expect(kit).toHaveAttribute('href', '/brand/hub-community-marca.zip');
    expect(kit).toHaveAttribute('download');
  });
});
