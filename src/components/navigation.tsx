'use client';

import { CalendarDays, Home, LogIn, User, Users, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';

import { BottomSlotTarget } from '@/components/bottom-slot';
import { PhoneMissingDot } from '@/components/user-menu';
import { useAuth } from '@/contexts/auth-context';
import { useLoginPrompt } from '@/contexts/login-prompt-context';
import { isActivePath } from '@/lib/nav';
import { cn } from '@/lib/utils';

/*
  Equal columns (flex-1 basis-0) with no side padding and no gap: "Comunidades" at 13 px Inter 500 with
  tracking-tight is ~82 px, and each of the 4 columns is ~84 px at 360 px (8 px insets below sm). It must
  never truncate. A 5th item ("Inscrições", ~64 px) does NOT fit that way (~67 px per column at 360 px,
  "Comunidades" breaks at 360–390 px). REA-101 Etapa 6 therefore keeps 4 items: "Inscrições" lives in the
  avatar menu (desktop) and as the "Minhas inscrições (N)" shortcut at the top of /profile, both behind
  MY_SIGNUPS_ENABLED. OPEN QUESTION (spec §8 asks for it in this bar): drop a label, shorten
  "Comunidades", or two-line labels — decide before adding a 5th item here.
*/
const ITEM =
  'relative flex min-w-0 flex-1 basis-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function ItemBody({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children?: ReactNode }) {
  return (
    <>
      <span className="relative">
        <Icon className="h-6 w-6" aria-hidden />
        {children}
      </span>
      {/* 13 px, the floor for any text on the site (REA-101), even in the tab bar. */}
      <span className="whitespace-nowrap text-[13px] font-medium leading-4 tracking-tight">{label}</span>
    </>
  );
}

function NavItem({ href, icon, label, active, children }: {
  href: string;
  icon: LucideIcon;
  label: string;
  active: boolean;
  children?: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(ITEM, active ? 'bg-primary/10 text-primary-text' : 'text-muted-foreground')}
    >
      <ItemBody icon={icon} label={label}>
        {children}
      </ItemBody>
    </Link>
  );
}

function NavigationContent() {
  const pathname = usePathname();
  const { isAuthenticated, user } = useAuth();
  // Old ?login=true&redirect= links are handled by the LoginPrompt provider (REA-25).
  const { requestLogin } = useLoginPrompt();
  const active = (href: string) => isActivePath(pathname, href);

  return (
    /*
      One fixed container for everything at the bottom (REA-101): the page's slot (e.g. the event
      signup bar) sits right above the navigation, with the same offset, safe area and
      pwa-bottom-offset, so the two stack and never overlap. Only its children take clicks.
      From lg up the SiteHeader is the navigation; the slot's bars are lg:hidden too.
    */
    <div className="fixed bottom-4 left-2 right-2 sm:left-4 sm:right-4 z-50 flex flex-col gap-2 pointer-events-none pwa-bottom-offset">
      <BottomSlotTarget className="pointer-events-auto empty:hidden md:container md:mx-auto md:max-w-6xl md:px-0" />

      {/* Mobile and tablet: floating bottom tab bar, icon + label. */}
      <nav
        aria-label="Navegação inferior"
        className="lg:hidden pointer-events-auto bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70 border border-border/50 rounded-2xl shadow-lg shadow-black/5 dark:shadow-black/20 safe-area-bottom md:container md:mx-auto md:max-w-6xl"
      >
        <div className="flex h-16 items-stretch gap-0 px-0.5 py-1">
          <NavItem href="/" icon={Home} label="Início" active={active('/')} />
          <NavItem href="/events" icon={CalendarDays} label="Eventos" active={active('/events')} />
          <NavItem href="/communities" icon={Users} label="Comunidades" active={active('/communities')} />
          {isAuthenticated ? (
            <NavItem href="/profile" icon={User} label="Perfil" active={active('/profile')}>
              {!user?.phone && (
                <>
                  <PhoneMissingDot className="-right-1 -top-0.5" />
                  <span className="sr-only">(falta o telefone)</span>
                </>
              )}
            </NavItem>
          ) : (
            <button type="button" onClick={() => requestLogin()} className={cn(ITEM, 'text-muted-foreground')}>
              <ItemBody icon={LogIn} label="Entrar" />
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}

export function Navigation() {
  return (
    <Suspense>
      <NavigationContent />
    </Suspense>
  );
}
