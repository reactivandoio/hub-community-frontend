import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { UserProfileDetails } from '../user-profile-details';

const user = {
  username: 'ana',
  name: 'Ana Souza',
  agenda: [],
  github: 'https://github.com/ana',
  linkedin: 'javascript:alert(1)',
  instagram: 'instagram.com/ana',
};

vi.mock('next/image', () => ({ default: () => null }));
vi.mock('@apollo/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@apollo/client')>();
  return { ...actual, useQuery: () => ({ data: { userByUsername: user }, loading: false }) };
});

// REA-101 Etapa 7: the public profile header follows the theme and only links http(s) socials.
describe('UserProfileDetails (REA-101 Etapa 7)', () => {
  it('só vira botão a rede com link http(s)', () => {
    const { container } = render(<UserProfileDetails username="ana" />);
    expect(container.querySelector('a[title="GitHub"]')).toHaveAttribute('href', 'https://github.com/ana');
    expect(container.querySelector('a[title="LinkedIn"]')).toBeNull();
    expect(container.querySelector('a[title="Instagram"]')).toBeNull();
    expect(container.querySelector('a[href^="javascript:"]')).toBeNull();
  });

  it('topo nos tokens do tema, sem preto chapado nem branco solto', () => {
    const { container } = render(<UserProfileDetails username="ana" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Ana Souza' })).toHaveClass('text-foreground');
    expect(container.innerHTML).not.toMatch(/bg-black|white\//);
  });
});
