// REA-101 Etapa 6: o perfil mostrava a agenda salva, não as inscrições.
import type { PaymentStatus } from './types';

export interface MySignupEvent {
  id: string;
  slug?: string | null;
  title: string;
  start_date: string;
  end_date: string;
  images?: string[] | null;
  is_online?: boolean | null;
  location?: { id: string; city?: string | null } | null;
}

export interface MySignup {
  id: string;
  code?: string | null;
  product_name?: string | null;
  payment_status?: PaymentStatus | string | null;
  holds_place?: boolean | null;
  certificate_code?: string | null;
  event: MySignupEvent;
}

export interface GroupedMySignups {
  upcoming: MySignup[];
  past: MySignup[];
  pending: MySignup[];
}

/** The status the BFF really sends for an unpaid charge (the typo is in the API, see `PaymentStatus`). */
const PENDING_STATUSES: ReadonlySet<string> = new Set<PaymentStatus>(['PEDING_PAYMENT']);

/** Unpaid and not holding a place yet: the participant still has to pay. */
export function isPendingPayment(signup: Pick<MySignup, 'payment_status' | 'holds_place'>): boolean {
  return PENDING_STATUSES.has(String(signup.payment_status)) && signup.holds_place === false;
}

export function groupMySignups(list: readonly MySignup[], now: Date): GroupedMySignups {
  const t = now.getTime();
  const start = (x: MySignup) => new Date(x.event.start_date).getTime();
  const end = (x: MySignup) => new Date(x.event.end_date).getTime();
  const upcoming: MySignup[] = [];
  const past: MySignup[] = [];
  const pending: MySignup[] = [];
  for (const x of list) {
    if (end(x) < t) past.push(x);
    else if (isPendingPayment(x)) pending.push(x);
    else upcoming.push(x);
  }
  return {
    upcoming: upcoming.sort((a, b) => start(a) - start(b)),
    past: past.sort((a, b) => start(b) - start(a)),
    pending: pending.sort((a, b) => start(a) - start(b)),
  };
}
