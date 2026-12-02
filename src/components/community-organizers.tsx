'use client';

import { useState } from 'react';

import type { Organizer } from '@/lib/types';
import { cn } from '@/lib/utils';

/**
 * REA-54: the photo of a person is the avatar of their speaker profile (`speaker.avatar`, the one
 * edited in /profile/edit); the User itself has no avatar field in the BFF. `avatar` is kept for
 * older payloads.
 */
export function organizerAvatarUrl(organizer: Organizer): string | null {
  const url = organizer.speaker?.avatar || organizer.avatar;
  return url && url.trim() ? url : null;
}

export function organizerDisplayName(organizer: Organizer): string {
  return organizer.name?.trim() || organizer.speaker?.name?.trim() || organizer.username;
}

/** `decorative`: the name is written right beside it, so the photo needs no alt text. */
export function OrganizerAvatar({
  organizer,
  className,
  decorative = false,
}: {
  organizer: Organizer;
  className?: string;
  decorative?: boolean;
}) {
  const url = organizerAvatarUrl(organizer);
  const [failed, setFailed] = useState(false);
  const name = organizerDisplayName(organizer);

  if (url && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={decorative ? '' : name}
        className={cn('w-10 h-10 rounded-full object-cover shrink-0', className)}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        'w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary-text font-bold text-sm shrink-0',
        className,
      )}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}
