import { describe, expect, it } from 'vitest';

import { PROFILE_ERRORS } from '@/lib/profile-errors';

describe('PROFILE_ERRORS', () => {
  it('fala com você e não mostra detalhe técnico', () => {
    for (const msg of Object.values(PROFILE_ERRORS)) {
      expect(msg).toMatch(/^Não conseguimos .+ agora\. Tente de novo em instantes\.$/);
      expect(msg).not.toMatch(/GraphQL|Error|erro ao/i);
    }
  });
});
