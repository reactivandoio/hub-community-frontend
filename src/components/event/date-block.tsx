import { cn } from '@/lib/utils';

const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', ...opts });

export function DateBlock({ start, className }: { start: string; className?: string }) {
  const d = new Date(start);
  const month = fmt({ month: 'short' }).format(d).replace('.', '');
  const weekday = fmt({ weekday: 'short' }).format(d).replace('.', '');
  const day = fmt({ day: 'numeric' }).format(d);
  return (
    <div
      className={cn('inline-flex flex-col items-center rounded-xl bg-background px-3 py-2 text-foreground shadow-sm', className)}
    >
      <span className="text-[13px] font-semibold uppercase">{month}</span>
      <span className="font-display text-2xl font-bold leading-none">{day}</span>
      <span className="text-[13px] uppercase text-muted-foreground">{weekday}</span>
    </div>
  );
}
