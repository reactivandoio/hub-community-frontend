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
