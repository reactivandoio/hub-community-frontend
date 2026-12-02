/** The link as an absolute http(s) URL, or null: never `javascript:`, `data:`, relative paths… */
export function safeHttpUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : null;
  } catch {
    return null;
  }
}

// REA-101: "Participar da comunidade" só abria um link externo; o botão diz para onde leva.
// Null when there is no usable link: then there is no button.
export function joinLabel(url: string | undefined): string | null {
  const safe = safeHttpUrl(url);
  if (!safe) return null;
  const host = new URL(safe).hostname.replace(/^www\./, '');
  // wa.me opens a one-to-one chat, not a group.
  if (host === 'wa.me') return 'Falar no WhatsApp';
  if (host === 'chat.whatsapp.com' || host.endsWith('whatsapp.com')) return 'Entrar no grupo do WhatsApp';
  if (host === 't.me' || host.endsWith('telegram.org') || host.endsWith('telegram.me')) return 'Entrar no grupo do Telegram';
  if (host === 'discord.gg' || host.endsWith('discord.com')) return 'Entrar no Discord';
  return 'Acessar a comunidade';
}
