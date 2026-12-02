import { cn } from '@/lib/utils';

export type IndicatorStep = 'select' | 'confirm' | 'payment' | 'success';

const ORDER = {
  free: ['select', 'confirm', 'success'],
  paid: ['select', 'confirm', 'payment', 'success'],
} as const;

/** A flow with a payment step counts as paid even when the final price drops to zero (e.g. coupon). */
export function stepTotalPaid(step: IndicatorStep, finalPrice: number): boolean {
  return finalPrice > 0 || step === 'payment';
}

export function StepIndicator({ step, paid }: { step: IndicatorStep; paid: boolean }) {
  const steps: readonly string[] = paid ? ORDER.paid : ORDER.free;
  const index = Math.max(0, steps.indexOf(step));
  const text = `Etapa ${index + 1} de ${steps.length}`;
  return (
    <div className="mb-4 space-y-2" data-testid="step-indicator">
      <p className="text-sm text-muted-foreground">{text}</p>
      <div
        role="progressbar"
        aria-label="Etapas da inscrição"
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={index + 1}
        aria-valuetext={text}
        className="flex gap-1"
      >
        {steps.map((s, i) => (
          <span key={s} className={cn('h-1.5 flex-1 rounded-full', i <= index ? 'bg-primary' : 'bg-muted')} />
        ))}
      </div>
    </div>
  );
}
