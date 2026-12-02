import { Calendar, CheckCircle2, ExternalLink } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import type { PriceSummary } from '@/lib/event-price';
import { signupPriceLine, type SignupCta } from '@/lib/signup-cta';
import { cn } from '@/lib/utils';

// estado, não marca (REA-101): "inscrito" keeps the status green, like the rest of the app.
const SIGNED_UP_CLASS = 'bg-green-700 text-white hover:bg-green-800';

interface SignupCtaButtonProps {
  cta: SignupCta;
  /** Called before leaving the page (analytics). */
  onNavigate?: () => void;
  className?: string;
  showIcon?: boolean;
  /** Illustration only (the /marca page): the same look, but not a link or a button. */
  preview?: boolean;
}

/** The one signup button. Its label, target and state come from `signupCta`. */
export function SignupCtaButton({ cta, onNavigate, className, showIcon = true, preview = false }: SignupCtaButtonProps) {
  const classes = cn('rounded-full font-semibold', cta.kind === 'signed-up' && SIGNED_UP_CLASS, className);
  const Icon = cta.kind === 'signed-up' ? CheckCircle2 : Calendar;
  const icon = showIcon ? <Icon className="h-4 w-4" aria-hidden /> : null;

  if (preview) {
    return (
      <Button asChild size="lg" className={cn(classes, 'cursor-default')}>
        <span>
          {icon}
          {cta.label}
        </span>
      </Button>
    );
  }
  if (!cta.href) {
    return (
      <Button size="lg" className={classes} disabled>
        {cta.label}
      </Button>
    );
  }
  if (cta.external) {
    return (
      <Button asChild size="lg" className={classes}>
        <a href={cta.href} target="_blank" rel="noopener noreferrer" onClick={onNavigate}>
          {icon}
          {cta.label}
          {showIcon && <ExternalLink className="h-3.5 w-3.5" aria-hidden />}
        </a>
      </Button>
    );
  }
  return (
    <Button asChild size="lg" className={classes}>
      <Link href={cta.href} onClick={onNavigate}>
        {icon}
        {cta.label}
      </Link>
    </Button>
  );
}

interface SignupBarProps {
  summary: PriceSummary;
  slotsLeft?: number | null;
  cta: SignupCta;
  ended: boolean;
  /** Event start; the mobile bar shows it when there is no price line. */
  start_date: string;
  /** `static` is the mobile look rendered inline everywhere: no `lg:hidden`, no `dark:` class (the /marca samples). */
  variant: 'mobile' | 'aside' | 'static';
  onNavigate?: () => void;
  /** Illustration only: the button is not a link. */
  preview?: boolean;
}

/**
 * Whether the bar, the side card and the repeated button after the description exist. Not once the
 * event is over, and not when there is no signup at all: the top button alone says "indisponível".
 */
export function signupBarVisible(cta: SignupCta, ended: boolean): boolean {
  return !ended && cta.kind !== 'closed';
}

const TZ = 'America/Sao_Paulo';

/** "Seg, 25 jan · 18:30", in São Paulo time. */
export function shortDateTime(iso: string): string {
  const d = new Date(iso);
  const part = (o: Intl.DateTimeFormatOptions) => d.toLocaleString('pt-BR', { timeZone: TZ, ...o }).replace('.', '');
  const weekday = part({ weekday: 'short' });
  const time = d.toLocaleTimeString('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${part({ day: 'numeric' })} ${part({ month: 'short' })} · ${time}`;
}

/**
 * Price, slots and the signup button: a bar fixed at the bottom on phones (rendered through
 * `BottomSlotPortal`, stacked above the navigation) and a sticky side card from `lg` up.
 * Nothing once the event is over. Not animated: it must never delay the action.
 */
export function SignupBar({ summary, slotsLeft, cta, ended, start_date, variant, onNavigate, preview }: SignupBarProps) {
  if (!signupBarVisible(cta, ended)) return null;

  // Never the button's own label again, and never "encerradas" beside an active button.
  const price = signupPriceLine(summary) ?? (summary === null && cta.href ? 'Inscrições abertas' : null);
  // On a phone the left side is never blank: without a price, the date and time.
  const headline = price ?? (variant === 'mobile' && slotsLeft == null ? shortDateTime(start_date) : null);
  const info = (headline || slotsLeft != null) && (
    <div className="min-w-0 leading-tight">
      {headline && <p className="font-display text-base font-semibold text-foreground">{headline}</p>}
      {slotsLeft != null && (
        <p className="mt-0.5 text-sm text-muted-foreground">
          {slotsLeft} {slotsLeft === 1 ? 'vaga' : 'vagas'}
        </p>
      )}
    </div>
  );

  if (variant === 'aside') {
    return (
      <aside
        aria-label="Inscrição"
        className="sticky top-24 hidden space-y-4 self-start rounded-2xl border border-border bg-card p-5 text-card-foreground lg:block"
      >
        {info}
        <SignupCtaButton cta={cta} onNavigate={onNavigate} className="w-full" />
      </aside>
    );
  }
  return (
    <div
      role="region"
      aria-label="Inscrição"
      className={cn(
        'flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 shadow-lg shadow-black/5',
        variant === 'mobile' && 'dark:shadow-black/20 lg:hidden',
      )}
    >
      {info}
      <SignupCtaButton cta={cta} onNavigate={onNavigate} preview={preview} showIcon={false} className="ml-auto h-11 shrink-0 px-6" />
    </div>
  );
}
