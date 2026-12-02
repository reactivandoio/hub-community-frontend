'use client';

import { Share2 } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { shareTargets } from '@/lib/share';

interface ShareMenuProps {
  url: string;
  title: string;
  label?: string;
  className?: string;
  /** Chamado quando a pessoa começa a compartilhar (analytics). */
  onShare?: () => void;
}

export function ShareMenu({
  url,
  title,
  label = 'Compartilhar',
  className,
  onShare,
}: ShareMenuProps) {
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const t = shareTargets(url, title);
  const buttonClass = cn('rounded-full', className);

  if (canNativeShare) {
    return (
      <Button
        size="lg"
        variant="outline"
        className={buttonClass}
        onClick={() => {
          onShare?.();
          navigator.share({ title, url }).catch(() => {});
        }}
      >
        <Share2 className="mr-2 h-4 w-4" aria-hidden />
        {label}
      </Button>
    );
  }

  return (
    <DropdownMenu onOpenChange={(open) => open && onShare?.()}>
      <DropdownMenuTrigger asChild>
        <Button size="lg" variant="outline" className={buttonClass}>
          <Share2 className="mr-2 h-4 w-4" aria-hidden />
          {label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem
          onSelect={() =>
            navigator.clipboard
              ?.writeText(url)
              .then(() => toast.success('Link copiado'))
              .catch(() => toast.error('Não deu para copiar. Selecione o endereço na barra e copie.'))
          }
        >
          Copiar link
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={t.whatsapp} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={t.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
