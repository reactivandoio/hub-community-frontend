'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { MouseEvent } from 'react';

import { HubLogo } from '@/components/brand/hub-logo';
import { ModeToggle } from '@/components/mode-toggle';
import { Button } from '@/components/ui/button';
import { UserMenu } from '@/components/user-menu';
import { useAuth } from '@/contexts/auth-context';
import { useLoginPrompt } from '@/contexts/login-prompt-context';
import { isActivePath } from '@/lib/nav';
import { cn } from '@/lib/utils';

const LINKS = [
  { href: '/events', label: 'Eventos' },
  { href: '/communities', label: 'Comunidades' },
  { href: '/about', label: 'Sobre' },
];

/** The search field on /events (DiscoveryBar) has this id; /events#busca lands with the focus on it. */
const SEARCH_ID = 'busca';

/**
 * Desktop (≥ lg) top header: logo, the search shortcut, Eventos/Comunidades/Sobre, the theme toggle and
 * "Entrar" or the user's menu. Below lg the bottom bar (Navigation) takes over. Links are not animated
 * (CLAUDE.md: "where not to animate").
 */
export function SiteHeader() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const { requestLogin } = useLoginPrompt();

  // Already on /events: the link would only change the hash, so put the focus on the field ourselves.
  const focusSearch = (e: MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== '/events') return;
    const field = document.getElementById(SEARCH_ID);
    if (!field) return;
    e.preventDefault();
    field.focus();
  };

  return (
    <header className="sticky top-0 z-40 hidden border-b border-border bg-background/90 backdrop-blur lg:block">
      <div className="container mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Link
          href="/"
          aria-current={pathname === '/' ? 'page' : undefined}
          className="flex shrink-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <HubLogo className="h-7" />
        </Link>

        <Button asChild variant="outline" size="sm" className="w-56 justify-start gap-2 rounded-full text-muted-foreground">
          <Link href={`/events#${SEARCH_ID}`} onClick={focusSearch}>
            <Search className="h-4 w-4" aria-hidden />
            Buscar
          </Link>
        </Button>

        <nav aria-label="Navegação principal" className="flex items-center gap-1">
          {LINKS.map(({ href, label }) => {
            const active = isActivePath(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  // Not by color alone: weight and an underline too, no transition.
                  active
                    ? 'font-semibold text-primary-text underline decoration-primary decoration-2 underline-offset-8'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ModeToggle />
          {isAuthenticated ? (
            <UserMenu />
          ) : (
            <Button size="sm" onClick={() => requestLogin()}>
              Entrar
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
