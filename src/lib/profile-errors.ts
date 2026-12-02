/**
 * What /profile and /profile/edit say when a save fails (REA-101 Etapa 6). The server's message
 * (GraphQL, upload service) never reaches the participant; it stays in the console.
 */
export const PROFILE_ERRORS = {
  phone: 'Não conseguimos salvar seu telefone agora. Tente de novo em instantes.',
  profile: 'Não conseguimos salvar seu perfil agora. Tente de novo em instantes.',
  avatar: 'Não conseguimos enviar sua foto de perfil agora. Tente de novo em instantes.',
  cover: 'Não conseguimos enviar sua foto de capa agora. Tente de novo em instantes.',
} as const;

/** Largest photo the upload accepts (the BFF answers 413 / "File too large" above it). */
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
export const PHOTO_TOO_LARGE = 'A foto precisa ter até 10 MB.';

export class PhotoTooLargeError extends Error {
  constructor() {
    super(PHOTO_TOO_LARGE);
    this.name = 'PhotoTooLargeError';
  }
}

export function isPhotoTooLarge(status: number, serverMessage?: string | null): boolean {
  return status === 413 || /file too large/i.test(serverMessage || '');
}

/** What the participant reads when a profile or cover photo upload fails. */
export function photoUploadMessage(err: unknown, kind: 'avatar' | 'cover'): string {
  return err instanceof PhotoTooLargeError ? PHOTO_TOO_LARGE : PROFILE_ERRORS[kind];
}
