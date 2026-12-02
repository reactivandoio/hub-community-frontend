// REA-101: a busca e as tags de /communities não filtravam nada (filtro fixo 'over'); agora filtram no cliente.
import type { Community } from '@/lib/types';

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

function plain(value: unknown): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(plain).join(' ');
  if (value && typeof value === 'object') {
    const v = value as { text?: string; children?: unknown };
    return [v.text ?? '', plain(v.children)].join(' ');
  }
  return '';
}

export function filterCommunities(list: Community[], q: string, tags: string[]): Community[] {
  const query = norm(q.trim());
  return list.filter((c) => {
    if (query && !norm(`${c.title} ${plain(c.short_description)}`).includes(query)) return false;
    const values = new Set((c.tags || []).map((t) => t.value.toLowerCase()));
    return tags.every((t) => values.has(t.toLowerCase()));
  });
}
