// REA-101: "Participar da comunidade" só abria um link externo; o botão diz para onde leva.
export function joinLabel(url: string | undefined): string | null {
  if (!url) return null;
  let host = '';
  try {
    host = new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'Acessar a comunidade';
  }
  if (host === 'chat.whatsapp.com' || host === 'wa.me' || host.endsWith('whatsapp.com')) return 'Entrar no grupo do WhatsApp';
  if (host === 't.me' || host.endsWith('telegram.org') || host.endsWith('telegram.me')) return 'Entrar no grupo do Telegram';
  if (host === 'discord.gg' || host.endsWith('discord.com')) return 'Entrar no Discord';
  return 'Acessar a comunidade';
}
