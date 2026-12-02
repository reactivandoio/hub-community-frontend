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

describe('foto grande demais', () => {
  it('413 ou "File too large" contam; outros erros não', async () => {
    const { isPhotoTooLarge } = await import('@/lib/profile-errors');
    expect(isPhotoTooLarge(413)).toBe(true);
    expect(isPhotoTooLarge(400, 'File too large')).toBe(true);
    expect(isPhotoTooLarge(500, 'boom')).toBe(false);
  });
  it('a mensagem só muda para o erro de tamanho', async () => {
    const { PhotoTooLargeError, photoUploadMessage, PHOTO_TOO_LARGE } = await import('@/lib/profile-errors');
    expect(photoUploadMessage(new PhotoTooLargeError(), 'avatar')).toBe(PHOTO_TOO_LARGE);
    expect(photoUploadMessage(new Error('x'), 'cover')).toBe(PROFILE_ERRORS.cover);
  });
});
