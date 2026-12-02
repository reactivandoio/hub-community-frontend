// REA-101 §8 Etapa 3: one decision for every signup button on the event page (top, mobile bar,
// side card and the one after the description), so they can never disagree.
import { couponHash } from '@/lib/coupon-link';
import type { PriceSummary } from '@/lib/event-price';

export type SignupCtaKind = 'open' | 'signed-up' | 'external' | 'closed' | 'ended';

export interface SignupCta {
  kind: SignupCtaKind;
  label: string;
  /** Where the button goes; null means there is nowhere to go (disabled). */
  href: string | null;
  /** True for the organizer's own signup page, opened in a new tab. */
  external: boolean;
}

export interface SignupCtaInput {
  /** "/events/<slug or id>" */
  eventPath: string;
  /** Products with enabled batches: signup happens inside the Hub. */
  hasInternalRegistration: boolean;
  subscriptionLink?: string | null;
  signedUp: boolean;
  ended: boolean;
  summary: PriceSummary;
  /** Coupon from a ready-made link (REA-18); goes along in the fragment. */
  coupon?: string | null;
}

export function signupCta(i: SignupCtaInput): SignupCta {
  if (i.signedUp) {
    return { kind: 'signed-up', label: 'Ver minha inscrição', href: `${i.eventPath}/signup`, external: false };
  }
  if (i.ended) return { kind: 'ended', label: 'Evento encerrado', href: null, external: false };
  if (i.hasInternalRegistration && i.summary?.kind !== 'closed') {
    return { kind: 'open', label: 'Quero ir', href: `${i.eventPath}/signup${couponHash(i.coupon)}`, external: false };
  }
  if (!i.hasInternalRegistration && i.subscriptionLink) {
    return { kind: 'external', label: 'Quero ir', href: i.subscriptionLink, external: true };
  }
  return { kind: 'closed', label: 'Inscrições encerradas', href: null, external: false };
}

/** Slots still open, only when both the limit and the confirmed count are known. 0 slots = no limit. */
export function slotsLeft(maxSlots: number | null | undefined, signupsCount: number | null | undefined): number | null {
  if (!maxSlots || maxSlots <= 0 || signupsCount == null) return null;
  return Math.max(0, maxSlots - signupsCount);
}
