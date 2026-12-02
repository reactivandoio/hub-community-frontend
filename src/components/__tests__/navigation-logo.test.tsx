import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ usePathname: () => '/', useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/contexts/auth-context', () => ({
  useAuth: () => ({ user: null, isAuthenticated: false, signOut: vi.fn() }),
}));
vi.mock('@/contexts/login-prompt-context', () => ({ useLoginPrompt: () => ({ requestLogin: vi.fn() }) }));
vi.mock('@/components/mode-toggle', () => ({ ModeToggle: () => null }));

import { Footer } from '@/components/footer';
import { Navigation } from '@/components/navigation';

describe('Navigation', () => {
  it('usa o HubLogo vetorial, não o PNG antigo', () => {
    const { container } = render(<Navigation />);
    expect(screen.getAllByRole('img', { name: 'Hub Community' }).length).toBeGreaterThan(0);
    expect(container.innerHTML).not.toContain('logo-horizontal-raw');
  });
});

describe('Footer', () => {
  it('usa o HubLogo vetorial', () => {
    render(<Footer />);
    expect(screen.getByRole('img', { name: 'Hub Community' })).toBeTruthy();
  });
});
