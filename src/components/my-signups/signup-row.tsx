'use client';

import { Award, CalendarDays, Image as ImageIcon, QrCode, Ticket } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { AddToCalendarButton } from '@/components/add-to-calendar-button';
import { SignupTicketQr } from '@/components/signup-ticket-qr';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { signupStatus, type MySignup, type SignupStatus } from '@/lib/my-signups';
import { paymentStatusLabel } from '@/lib/payment-status';
import { cn } from '@/lib/utils';

const fmt = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const fmtTime = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });

/** "sáb, 10 jan 2099 · 09:00" in Brasília time. */
function formatWhen(iso: string | null | undefined): string {
  if (!iso) return 'Data a confirmar';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Data a confirmar';
  return `${fmt.format(d).replace(/\./g, '').replace(/ de /g, ' ')} · ${fmtTime.format(d)}`;
}

const BADGE: Record<SignupStatus, string> = {
  confirmed: 'bg-secondary text-secondary-foreground',
  pending: 'bg-highlight text-highlight-foreground',
  inactive: 'bg-muted text-foreground',
  unconfirmed: 'bg-muted text-foreground',
};

const INACTIVE_LABELS: Record<string, string> = { CANCELLED: 'Cancelado', REFUNDED: 'Reembolsado' };

function badgeLabel(status: SignupStatus, paymentStatus: MySignup['payment_status']): string {
  if (status === 'confirmed') return 'Confirmada';
  if (status === 'pending') return 'Pagamento pendente';
  if (status === 'inactive') return INACTIVE_LABELS[String(paymentStatus)] ?? paymentStatusLabel(paymentStatus);
  return 'Aguardando confirmação';
}

const ACTION = 'rounded-full';

/** One of "my signups": the event, the date, the ticket batch, the payment and what can be done with it. */
export function SignupRow({ signup, past }: { signup: MySignup; past: boolean }) {
  const { event } = signup;
  const slug = event.slug || event.id;
  const eventHref = `/events/${slug}`;
  const status = signupStatus(signup);
  const cover = event.images?.[0];
  const label = badgeLabel(status, signup.payment_status);
  const place = event.is_online ? 'Online' : event.location?.city || undefined;

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-start">
      <div className="relative h-20 w-full flex-shrink-0 overflow-hidden rounded-xl bg-muted sm:h-20 sm:w-28">
        {cover ? (
          <Image src={cover} alt="" fill className="object-cover" unoptimized />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-secondary">
            <CalendarDays className="h-6 w-6 text-muted-foreground" aria-hidden />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="font-display text-base font-semibold leading-snug text-foreground">
            <Link href={eventHref} className="rounded hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {event.title}
            </Link>
          </h3>
          <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-[13px] font-medium', BADGE[status])}>
            {label}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {event.start_date ? (
            <time dateTime={event.start_date}>{formatWhen(event.start_date)}</time>
          ) : (
            formatWhen(null)
          )}
          {place && <> · {place}</>}
        </p>
        {signup.product_name && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Ticket className="h-4 w-4" aria-hidden />
            {signup.product_name}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {!past && status === 'confirmed' && (
            <>
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm" className={ACTION}>
                    <QrCode className="mr-1.5 h-4 w-4" aria-hidden />
                    Ver QR
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-sm text-center">
                  <DialogHeader>
                    <DialogTitle>{event.title}</DialogTitle>
                    <DialogDescription>Seu ingresso para a recepção do evento.</DialogDescription>
                  </DialogHeader>
                  <SignupTicketQr eventSlug={slug} signupId={signup.id} />
                </DialogContent>
              </Dialog>
              {event.start_date && (
                <AddToCalendarButton
                  title={event.title}
                  startDate={event.start_date}
                  endDate={event.end_date ?? undefined}
                  location={place}
                  isOnline={event.is_online ?? undefined}
                  size="sm"
                  className={ACTION}
                />
              )}
              <Button asChild size="sm" variant="outline" className={ACTION}>
                <Link href={`/events/${slug}/arte`}>
                  <ImageIcon className="mr-1.5 h-4 w-4" aria-hidden />
                  Gerar arte
                </Link>
              </Button>
            </>
          )}
          {/*
            Pending: resume the charge through ?pagamento= (the signup page's way back to the Pix).
            Without the payment id, only the event page: a bare /signup could create a second signup or charge.
          */}
          {!past && status === 'pending' && (
            <Button asChild size="sm" className={ACTION}>
              {signup.payment_id ? (
                <Link href={`/events/${slug}/signup?pagamento=${encodeURIComponent(signup.payment_id)}`}>Pagar agora</Link>
              ) : (
                <Link href={eventHref}>Ver evento</Link>
              )}
            </Button>
          )}
          {past && signup.certificate_code && (
            <Button asChild size="sm" variant="outline" className={ACTION}>
              <Link href={`/certificado/${encodeURIComponent(signup.certificate_code)}`}>
                <Award className="mr-1.5 h-4 w-4" aria-hidden />
                Certificado
              </Link>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

/** Loading placeholder with the row's shape. */
export function SignupRowSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row">
      <div className="h-20 w-full rounded-xl bg-muted animate-pulse motion-reduce:animate-none sm:w-28" />
      <div className="flex-1 space-y-2">
        <div className="h-5 w-2/3 rounded bg-muted animate-pulse motion-reduce:animate-none" />
        <div className="h-4 w-1/2 rounded bg-muted animate-pulse motion-reduce:animate-none" />
        <div className="flex gap-2 pt-2">
          <div className="h-9 w-24 rounded-full bg-muted animate-pulse motion-reduce:animate-none" />
          <div className="h-9 w-32 rounded-full bg-muted animate-pulse motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  );
}
