'use client';

import { Button } from '@/components/ui/button';

export function LoadError({ what, onRetry }: { what: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-border bg-card p-6 text-center">
      <p className="text-muted-foreground">Não conseguimos carregar {what} agora. Tente de novo em instantes.</p>
      {onRetry && (
        <Button variant="outline" className="mt-4 rounded-full" onClick={onRetry}>
          Tentar de novo
        </Button>
      )}
    </div>
  );
}
