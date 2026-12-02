// src/lib/event-price.ts
// REA-101 §8 Etapa 3: o que a página do evento mostra de preço antes de entrar na inscrição.
import { formatCents } from '@/lib/money';
import type { Product } from '@/lib/types';

export type PriceSummary =
  | { kind: 'free' }
  | { kind: 'paid'; fromCents: number; batchNumber: number }
  | { kind: 'closed' }
  | null;

export function eventPriceSummary(products: Product[] | undefined, now: Date): PriceSummary {
  if (!products || products.length === 0) return null;
  const t = now.getTime();
  const open = products
    .filter((p) => p.enabled)
    .flatMap((p) => p.batches || [])
    .filter((b) => b.enabled && new Date(b.valid_from).getTime() <= t && t < new Date(b.valid_until).getTime());
  if (open.length === 0) return { kind: 'closed' };
  const cheapest = open.reduce((min, b) => (b.value < min.value ? b : min));
  return cheapest.value === 0 ? { kind: 'free' } : { kind: 'paid', fromCents: cheapest.value, batchNumber: cheapest.batch_number };
}

export function priceLabel(s: PriceSummary): string | null {
  if (!s) return null;
  if (s.kind === 'free') return 'Gratuito';
  if (s.kind === 'closed') return 'Inscrições encerradas';
  return `A partir de ${formatCents(s.fromCents)} · ${s.batchNumber}º lote`;
}
