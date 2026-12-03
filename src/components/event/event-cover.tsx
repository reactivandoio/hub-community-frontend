import Image from 'next/image';

import { cn } from '@/lib/utils';

export const PLACEHOLDER = '/placeholder.svg';

interface EventCoverProps {
  src: string;
  sizes: string;
  /** Classes for the art itself (hover motion, dimming of finished events). */
  imageClassName?: string;
  className?: string;
}

/**
 * The event cover, whole (REA-112). The box has the cover's own aspect (the admin crops it to 1200×630)
 * and the art is `object-contain`, so nothing is cut: an art drawn edge to edge (speakers' faces, the
 * signup link) shows entirely. A cover of another shape (older uploads, logos) gets the bands filled
 * with a blurred copy of itself instead of empty bars. Nothing goes over the art: the date and the
 * status badges live outside this box.
 */
export function EventCover({ src, sizes, imageClassName, className }: EventCoverProps) {
  // No cover: the neutral placeholder pattern just fills the box (nothing to cut, nothing to blur).
  const placeholder = src === PLACEHOLDER;
  return (
    <div data-event-cover className={cn('relative aspect-[1200/630] overflow-hidden bg-muted', className)}>
      {!placeholder && (
        <div aria-hidden className="absolute inset-0">
          <Image src={src} alt="" fill unoptimized sizes={sizes} className="scale-110 object-cover opacity-60 blur-2xl" />
        </div>
      )}
      {/* Decorative: the title is right next to it. */}
      <Image
        src={src}
        alt=""
        fill
        unoptimized
        sizes={sizes}
        className={cn(placeholder ? 'object-cover' : 'object-contain', imageClassName)}
      />
    </div>
  );
}
