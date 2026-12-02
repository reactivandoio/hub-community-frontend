// REA-101 Etapa 6: o perfil mostrava a agenda salva, não as inscrições.
import type { PaymentStatus } from './types';

export interface MySignupEvent {
  id: string;
  slug?: string | null;
  title: string;
  start_date?: string | null;
  end_date?: string | null;
  images?: string[] | null;
  is_online?: boolean | null;
  location?: { id: string; city?: string | null } | null;
}

export interface MySignup {
  /** Same id the ticket QR carries (BFF `signupIdOf`). */
  id: string;
  product_name?: string | null;
  payment_status?: PaymentStatus | string | null;
  holds_place?: boolean | null;
  certificate_code?: string | null;
  /** The pending charge, to resume the Pix through `/events/<slug>/signup?pagamento=<id>`. */
  payment_id?: string | null;
  event: MySignupEvent;
}

export interface GroupedMySignups {
  upcoming: MySignup[];
  past: MySignup[];
  pending: MySignup[];
}

/**
 * - confirmed: holds a place (`holds_place === true`); the only state that shows the QR.
 * - pending: unpaid charge (`PEDING_PAYMENT`, the API's own spelling) without a place held.
 * - inactive: expired, canceled or refunded; always listed with the past ones.
 * - unconfirmed: anything else (no place held yet, no known reason).
 */
export type SignupStatus = 'confirmed' | 'pending' | 'inactive' | 'unconfirmed';

type StatusInput = Pick<MySignup, 'payment_status' | 'holds_place'>;

const PENDING_STATUSES: ReadonlySet<string> = new Set<PaymentStatus>(['PEDING_PAYMENT']);
// `PaymentStatus` has EXPIRED, CANCELED and REFUND; the other spellings are accepted defensively.
const INACTIVE_STATUSES: ReadonlySet<string> = new Set(['EXPIRED', 'CANCELED', 'CANCELLED', 'REFUND', 'REFUNDED']);

export function isPendingPayment(signup: StatusInput): boolean {
  return PENDING_STATUSES.has(String(signup.payment_status)) && signup.holds_place !== true;
}

export function signupStatus(signup: StatusInput): SignupStatus {
  if (INACTIVE_STATUSES.has(String(signup.payment_status))) return 'inactive';
  if (isPendingPayment(signup)) return 'pending';
  if (signup.holds_place === true) return 'confirmed';
  return 'unconfirmed';
}

const time = (iso: string | null | undefined): number | null => {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  return Number.isNaN(t) ? null : t;
};

export function groupMySignups(list: readonly MySignup[], now: Date): GroupedMySignups {
  const t = now.getTime();
  const start = (x: MySignup) => time(x.event.start_date);
  // No end date: the start date stands in. Neither: undated, kept among the upcoming ones.
  const end = (x: MySignup) => time(x.event.end_date) ?? start(x);
  const asc = (a: MySignup, b: MySignup) => (start(a) ?? Infinity) - (start(b) ?? Infinity);
  const desc = (a: MySignup, b: MySignup) => (start(b) ?? -Infinity) - (start(a) ?? -Infinity);

  const upcoming: MySignup[] = [];
  const past: MySignup[] = [];
  const pending: MySignup[] = [];
  for (const x of list) {
    const e = end(x);
    const status = signupStatus(x);
    if (status === 'inactive' || (e !== null && e < t)) past.push(x);
    else if (status === 'pending') pending.push(x);
    else upcoming.push(x);
  }
  return { upcoming: upcoming.sort(asc), past: past.sort(desc), pending: pending.sort(asc) };
}
