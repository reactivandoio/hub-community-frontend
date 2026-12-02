'use client';

import { Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { canonicalUrl, shareTargets } from '@/lib/share';
import { cn } from '@/lib/utils';

export type ShareChannel = 'native' | 'copy' | 'whatsapp' | 'linkedin';

interface ShareMenuProps {
  /** Se omitido, compartilha a URL canônica da página (sem query nem hash). */
  url?: string;
  title: string;
  label?: string;
  className?: string;
  /** Chamado só quando um compartilhamento de fato acontece. */
  onShare?: (channel: ShareChannel) => void;
}

const COPY_ERROR = 'Não deu para copiar. Selecione o endereço na barra e copie.';

export function ShareMenu({ url, title, label = 'Compartilhar', className, onShare }: ShareMenuProps) {
  // Começa em false para o servidor e o primeiro render do cliente coincidirem.
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [pageUrl, setPageUrl] = useState('');

  useEffect(() => {
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
    setPageUrl(canonicalUrl());
  }, []);

  const resolveUrl = () => url ?? canonicalUrl();
  const t = shareTargets(url ?? pageUrl, title);
  const buttonClass = cn('rounded-full', className);

  const copy = async (): Promise<boolean> => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard indisponível');
      await navigator.clipboard.writeText(resolveUrl());
      toast.success('Link copiado');
      return true;
    } catch {
      toast.error(COPY_ERROR);
      return false;
    }
  };

  const handleCopy = async () => {
    if (await copy()) onShare?.('copy');
  };

  const handleNative = async () => {
    try {
      await navigator.share({ title, url: resolveUrl() });
      onShare?.('native');
    } catch (err) {
      if ((err as { name?: string } | null)?.name === 'AbortError') return;
      await handleCopy();
    }
  };

  if (canNativeShare) {
    return (
      <Button size="lg" variant="outline" className={buttonClass} onClick={handleNative}>
        <Share2 className="mr-2 h-4 w-4" aria-hidden />
        {label}
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="lg" variant="outline" className={buttonClass}>
          <Share2 className="mr-2 h-4 w-4" aria-hidden />
          {label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={handleCopy}>Copiar link</DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={t.whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => onShare?.('whatsapp')}>
            WhatsApp
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={t.linkedin} target="_blank" rel="noopener noreferrer" onClick={() => onShare?.('linkedin')}>
            LinkedIn
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
