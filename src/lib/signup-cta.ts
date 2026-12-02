// REA-101 §8 Etapa 3: one decision for every signup button on the event page (top, mobile bar,
// side card and the one after the description), so they can never disagree.
import { couponHash } from '@/lib/coupon-link';
import { priceLabel, type PriceSummary } from '@/lib/event-price';

export type SignupCtaKind = 'open' | 'signed-up' | 'external' | 'closed';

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
  /** Listed products with enabled batches: signup happens inside the Hub. */
  hasInternalRegistration: boolean;
  subscriptionLink?: string | null;
  signedUp: boolean;
  /** Only the price label; it never decides the button (see below). */
  summary: PriceSummary;
  /** Coupon from a ready-made link (REA-18); goes along in the fragment. */
  coupon?: string | null;
}

interface RegistrationProduct {
  enabled?: boolean | null;
  can_be_listed?: boolean | null;
  batches?: { enabled?: boolean | null }[] | null;
}

/**
 * Internal registration: listed products with enabled batches, the same filter as the signup page.
 * Hidden products (can_be_listed false) are not sold there, so they do not count.
 */
export function hasInternalRegistration(products: RegistrationProduct[] | null | undefined): boolean {
  return !!products?.some(p => p.enabled && p.can_be_listed !== false && p.batches?.some(b => b.enabled));
}

/**
 * Never blocks what the page allowed before REA-101:
 * - batch dates do not close anything: the signup page and the BFF ignore valid_from/valid_until
 *   (and the BFF fills them with defaults), so internal registration always means "open";
 * - a past event stays open too (late signups, guests resuming at /signup). `ended` only hides
 *   the bar, the side card and the repeated button (see signupBarVisible).
 * Only "no internal registration and no external link" is disabled, as before. That event never had
 * a signup, so it is "indisponível", never "encerradas", and only the top button shows it.
 */
export function signupCta(i: SignupCtaInput): SignupCta {
  if (i.signedUp) {
    return { kind: 'signed-up', label: 'Ver minha inscrição', href: `${i.eventPath}/signup`, external: false };
  }
  if (i.hasInternalRegistration) {
    return { kind: 'open', label: 'Quero ir', href: `${i.eventPath}/signup${couponHash(i.coupon)}`, external: false };
  }
  if (i.subscriptionLink) {
    return { kind: 'external', label: 'Quero ir', href: i.subscriptionLink, external: true };
  }
  return { kind: 'closed', label: 'Inscrição indisponível', href: null, external: false };
}

/** The signup click is the move toward signing up; "Ver minha inscrição" is not one. */
export function ctaTracksSignup(cta: SignupCta): boolean {
  return cta.kind === 'open' || cta.kind === 'external';
}

/**
 * Price line next to a signup button. A "closed" summary comes from batch dates that the signup
 * ignores, so it never shows: no "Inscrições encerradas" beside an active button.
 */
export function signupPriceLine(summary: PriceSummary): string | null {
  if (!summary || summary.kind === 'closed') return null;
  return priceLabel(summary);
}

/** Slots still open, only when both the limit and the confirmed count are known. 0 slots = no limit. */
export function slotsLeft(maxSlots: number | null | undefined, signupsCount: number | null | undefined): number | null {
  if (!maxSlots || maxSlots <= 0 || signupsCount == null) return null;
  return Math.max(0, maxSlots - signupsCount);
}
