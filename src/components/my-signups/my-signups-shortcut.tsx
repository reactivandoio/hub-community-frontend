'use client';

import { useQuery } from '@apollo/client';
import { ChevronRight, Ticket } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

import { MY_SIGNUPS_ENABLED } from '@/lib/features';
import { groupMySignups, type MySignup } from '@/lib/my-signups';
import { MY_SIGNUPS_LIST } from '@/lib/queries';

/** "Minhas inscrições (N)" at the top of /profile; N = upcoming signups. Hidden while the BFF lacks `mySignups`. */
export function MySignupsShortcut() {
  if (!MY_SIGNUPS_ENABLED) return null;
  return <Shortcut />;
}

function Shortcut() {
  // Shallow `event`: never written to the normalized cache (Apollo lesson 2026-12-02).
  const { data } = useQuery<{ mySignups: MySignup[] }>(MY_SIGNUPS_LIST, { fetchPolicy: 'no-cache' });
  const count = useMemo(() => (data?.mySignups ? groupMySignups(data.mySignups, new Date()).upcoming.length : null), [data]);

  return (
    <Link
      href="/minhas-inscricoes"
      className="flex items-center gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-lg transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-6"
    >
      <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-text">
        <Ticket className="h-5 w-5" aria-hidden />
      </span>
      <span className="flex-1">
        <span className="block text-sm font-semibold text-foreground">
          Minhas inscrições{count !== null && ` (${count})`}
        </span>
        <span className="block text-[13px] text-muted-foreground">QR de entrada, agenda e certificados</span>
      </span>
      <ChevronRight className="h-4 w-4 flex-shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
}
