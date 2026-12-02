import { describe, expect, it } from 'vitest';

import { isActivePath } from '@/lib/nav';

describe('isActivePath', () => {
  it('início só na home; os outros valem para a subárvore', () => {
    expect(isActivePath('/', '/')).toBe(true);
    expect(isActivePath('/events', '/')).toBe(false);
    expect(isActivePath('/events', '/events')).toBe(true);
    expect(isActivePath('/events/abc', '/events')).toBe(true);
    expect(isActivePath('/eventsx', '/events')).toBe(false);
    expect(isActivePath(null, '/events')).toBe(false);
  });
});
