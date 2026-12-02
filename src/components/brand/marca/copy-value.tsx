'use client';

import { Copy } from 'lucide-react';
import { toast } from 'sonner';

export function CopyValue({ value }: { value: string }) {
  return (
    <button
      type="button"
      aria-label={`Copiar ${value}`}
      className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-mono text-sm hover:bg-secondary"
      onClick={() => {
        const fail = () => toast.error('Não deu para copiar. Selecione e copie à mão.');
        if (!navigator.clipboard) {
          fail();
          return;
        }
        navigator.clipboard
          .writeText(value)
          .then(() => toast.success(`${value} copiado`))
          .catch(fail);
      }}
    >
      {value}
      <Copy className="h-3.5 w-3.5" aria-hidden />
    </button>
  );
}
