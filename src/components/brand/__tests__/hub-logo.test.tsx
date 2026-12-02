import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { HubLogo } from '@/components/brand/hub-logo';

describe('HubLogo', () => {
  it('tem nome acessível', () => {
    render(<HubLogo />);
    expect(screen.getByRole('img', { name: 'Hub Community' })).toBeInTheDocument();
  });

  it('auto segue o tema por classes (arcos fill-primary, ponto Sol, texto currentColor)', () => {
    const { container } = render(<HubLogo variant="horizontal" />);
    const arcs = container.querySelectorAll('path[data-arc]');
    expect(arcs.length).toBeGreaterThan(0);
    expect(container.querySelectorAll('path.fill-primary')).toHaveLength(arcs.length);
    expect(container.querySelector('circle')?.getAttribute('fill')).toBe('#FFB800');
    expect(container.querySelector('path[data-wordmark]')?.getAttribute('fill')).toBe('currentColor');
  });

  it.each([
    ['light', '#00875A', '#0E1A2B'],
    ['dark', '#00C27C', '#FFFFFF'],
    ['mono', 'currentColor', 'currentColor'],
  ] as const)('tom %s fixa as cores', (tone, arcs, text) => {
    const { container } = render(<HubLogo variant="horizontal" tone={tone} />);
    container.querySelectorAll('path[data-arc]').forEach((p) => expect(p.getAttribute('fill')).toBe(arcs));
    expect(container.querySelector('path[data-wordmark]')?.getAttribute('fill')).toBe(text);
  });

  it('symbol não desenha o texto', () => {
    const { container } = render(<HubLogo variant="symbol" />);
    expect(container.querySelector('path[data-wordmark]')).toBeNull();
  });

  it('vertical desenha símbolo e texto', () => {
    const { container } = render(<HubLogo variant="vertical" />);
    expect(container.querySelector('path[data-wordmark]')).not.toBeNull();
    expect(container.querySelector('circle')).not.toBeNull();
  });
});
