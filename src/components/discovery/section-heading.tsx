import Link from 'next/link';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  id: string;
  children: ReactNode;
  /** "Ver todas" / "Ver todos" link on the right. */
  more?: { href: string; label: string };
  className?: string;
}

export function SectionHeading({ id, children, more, className }: SectionHeadingProps) {
  return (
    <div className={cn('mb-6 flex items-end justify-between gap-4', className)}>
      <h2 id={id} className="flex items-center gap-2 font-display text-2xl font-semibold text-foreground md:text-3xl">
        {children}
      </h2>
      {more && (
        <Link
          href={more.href}
          className="shrink-0 rounded-sm text-sm font-medium text-primary-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {more.label}
        </Link>
      )}
    </div>
  );
}
