'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import type { EventLocation } from '@/lib/types';

// O iframe do Google Maps grava cookies: só carrega depois do clique (consentimento, REA-101 §8).
export function MapOnDemand({ location }: { location: EventLocation }) {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const query = location.full_address || location.title || '';
  const q = encodeURIComponent(query);
  return (
    <div className="space-y-3">
      {open ? (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          <iframe
            title={`Mapa de ${location.title ?? 'local do evento'}`}
            src={`https://maps.google.com/maps?q=${q}&output=embed`}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-64 w-full rounded-2xl border border-border"
          />
        </motion.div>
      ) : (
        query && (
          <Button variant="outline" className="rounded-full" onClick={() => setOpen(true)}>
            Ver no mapa
          </Button>
        )
      )}
      {location.google_maps_url && (
        <a
          href={location.google_maps_url}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-sm text-primary-text underline"
        >
          Abrir no Google Maps
        </a>
      )}
    </div>
  );
}
