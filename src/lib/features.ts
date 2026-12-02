/**
 * Feature flags read at build time (NEXT_PUBLIC_*, inlined by Next).
 *
 * MY_SIGNUPS_ENABLED (REA-101 Etapa 6): the BFF has no `mySignups` query in production yet
 * (card "BFF: mySignups com code e certificate_code"). Off, "/minhas-inscricoes" shows "Em breve"
 * and no shortcut points to it (spec §8 Etapa 6). Turn it on once the BFF ships the query.
 */
export const MY_SIGNUPS_ENABLED = process.env.NEXT_PUBLIC_MY_SIGNUPS_ENABLED === 'true';
