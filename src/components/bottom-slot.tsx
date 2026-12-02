'use client';

import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

// REA-101 §8 Etapa 3: a slot right above the bottom navigation, inside the same fixed container
// (same safe area and `pwa-bottom-offset`), so a page's fixed bar stacks on top of the navigation
// instead of overlapping it. Pages fill it with `BottomSlotPortal`.

/** Body class that reserves room at the end of the page for the slot (see globals.css). */
export const BOTTOM_SLOT_BODY_CLASS = 'has-bottom-slot';

let slotElement: HTMLElement | null = null;
/** Mounted portals that reserve room; the body class stays while there is at least one. */
let activePortals = 0;
const listeners = new Set<() => void>();

function setSlotElement(el: HTMLElement | null) {
  if (slotElement === el) return;
  slotElement = el;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Rendered once, by the navigation. */
export function BottomSlotTarget({ className }: { className?: string }) {
  return <div id="bottom-slot" ref={setSlotElement} className={className} />;
}

/** Renders its children in the bottom slot, or nothing when the page has no public navigation. */
export function BottomSlotPortal({ children }: { children: ReactNode }) {
  const target = useSyncExternalStore(
    subscribe,
    () => slotElement,
    () => null,
  );

  useEffect(() => {
    if (!target) return;
    // Counted, so one portal unmounting does not remove the room another one still needs.
    if (activePortals++ === 0) document.body.classList.add(BOTTOM_SLOT_BODY_CLASS);
    return () => {
      if (--activePortals === 0) document.body.classList.remove(BOTTOM_SLOT_BODY_CLASS);
    };
  }, [target]);

  return target ? createPortal(children, target) : null;
}
