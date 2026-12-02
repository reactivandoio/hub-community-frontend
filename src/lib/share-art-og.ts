/**
 * REA-100 — link preview (og:image / twitter:image, title, description) of `/events/[id]/arte`.
 * Pure rules, no DOM, no fetch: the page's `generateMetadata` and the image route
 * (`/api/og/event-art`) both decide here.
 *
 * The image, in order:
 * 1. the event's custom "eu vou" art (REA-43), drawn by the route as a 1200×630 card: the art with an
 *    empty "Sua foto" area on the left and the event's name on the right (the raw art is 4:5 or 9:16
 *    and mostly the empty photo area, which WhatsApp would crop to the middle);
 * 2. the event's cover, through `/api/og-image`;
 * 3. the Hub's default preview image (the brand's 1200×630, REA-101).
 */
import type { Metadata } from 'next';

import { customFormatOf, type ShareArtConfig, type ShareArtFormatConfig } from '@/lib/share-art-config';
import type { ShareArtFormat } from '@/lib/share-art';

/** Size of the preview card the route draws (what WhatsApp, Facebook and X show in full). */
export const ART_OG_WIDTH = 1200;
export const ART_OG_HEIGHT = 630;

/** The feed art (4:5) fills the card's height better than the story (9:16), so it comes first. */
const OG_FORMATS: ShareArtFormat[] = ['feed', 'story'];

export interface ArtOgEvent {
  id?: string | null;
  slug?: string | null;
  title: string;
  images?: string[] | null;
}

export interface ArtOgArt {
  format: ShareArtFormat;
  config: ShareArtFormatConfig;
}

export type ArtOgSource =
  | { kind: 'art'; art: ArtOgArt }
  | { kind: 'cover'; url: string }
  | { kind: 'logo' };

/** The custom art the preview shows (feed, else story), or null when the event has none. */
export function pickOgArt(config: ShareArtConfig | null | undefined): ArtOgArt | null {
  for (const format of OG_FORMATS) {
    // A format in an old ratio is drawn as the default art by the generator, so it is not "the art".
    if (config?.retired_formats?.includes(format)) continue;
    const value = customFormatOf(config, format);
    if (value) return { format, config: value };
  }
  return null;
}

/** What the preview shows: the custom art, else the cover, else the logo. */
export function pickArtOgSource(
  event: ArtOgEvent | null | undefined,
  config: ShareArtConfig | null | undefined
): ArtOgSource {
  const art = pickOgArt(config);
  if (art) return { kind: 'art', art };
  const cover = event?.images?.find(url => typeof url === 'string' && url.trim() !== '');
  if (cover) return { kind: 'cover', url: cover };
  return { kind: 'logo' };
}

/**
 * Short hash of what the card is drawn from (the art's image and photo area, and the title), so the
 * image URL changes when the organizer changes the art — WhatsApp and Facebook cache by URL.
 */
export function artOgVersion(art: ArtOgArt, title: string): string {
  const seed = JSON.stringify([art.format, art.config.background, art.config.photo_area, title]);
  let hash = 5381;
  for (let i = 0; i < seed.length; i += 1) {
    hash = ((hash << 5) + hash + seed.charCodeAt(i)) | 0;
  }
  return (hash >>> 0).toString(36);
}

/** URL of the card the image route draws for an event with custom art. */
export function artOgImageUrl(siteUrl: string, slugOrId: string, version: string): string {
  const params = new URLSearchParams({ event: slugOrId, v: version });
  return `${trimSlash(siteUrl)}/api/og/event-art?${params.toString()}`;
}

/** Title and description of the preview, with the event's name. */
export function artOgTexts(eventTitle: string): { title: string; description: string } {
  const name = eventTitle.trim();
  return {
    title: `${name} · Gere sua arte`,
    description: `Escolha uma foto e o seu papel, gere a sua arte do evento ${name} e compartilhe nas redes.`,
  };
}

/** Where on the card (pixels) the art and its empty photo area go. */
export interface ArtOgLayout {
  art: { width: number; height: number };
  photo: { left: number; top: number; width: number; height: number; radius: number };
}

/**
 * The art fills the card's height on the left; its width follows the background's ratio (the
 * saved size, else the format's). The photo area keeps its fractions; the radius is a fraction of
 * half the smaller side, as in the generator.
 */
export function artOgLayout(art: ArtOgArt, height: number = ART_OG_HEIGHT): ArtOgLayout {
  const { background_width: bw, background_height: bh, photo_area: area } = art.config;
  const ratio = bw && bh ? bw / bh : art.format === 'feed' ? 4 / 5 : 9 / 16;
  const width = Math.round(height * ratio);
  const photoWidth = area.width * width;
  const photoHeight = area.height * height;
  return {
    art: { width, height },
    photo: {
      left: Math.round(area.x * width),
      top: Math.round(area.y * height),
      width: Math.round(photoWidth),
      height: Math.round(photoHeight),
      radius: Math.round((area.radius * Math.min(photoWidth, photoHeight)) / 2),
    },
  };
}

/** Proxied through our domain so crawlers reach it (same as the event page, `lib/graphql-fetch`). */
export function coverOgImageUrl(siteUrl: string, imageUrl: string): string {
  const base = trimSlash(siteUrl);
  const full = imageUrl.startsWith('http') ? imageUrl : `${base}${imageUrl}`;
  return `${base}/api/og-image?url=${encodeURIComponent(full)}`;
}

/** REA-101: the brand's default preview (same as the root layout and `getOgImageUrl`). */
export const LOGO_OG_PATH = '/brand/escuro/hub-og-padrao-escuro-1200x630.png';

/** The preview image: URL, size when known, and alt text. */
export function artOgImage(
  siteUrl: string,
  slugOrId: string,
  event: ArtOgEvent,
  config: ShareArtConfig | null | undefined
): { url: string; width?: number; height?: number; alt: string } {
  const source = pickArtOgSource(event, config);
  const name = event.title.trim();
  if (source.kind === 'art') {
    const alt = `Arte do evento ${name}`;
    const version = artOgVersion(source.art, event.title);
    return {
      url: artOgImageUrl(siteUrl, slugOrId, version),
      width: ART_OG_WIDTH,
      height: ART_OG_HEIGHT,
      alt,
    };
  }
  if (source.kind === 'cover') {
    return { url: coverOgImageUrl(siteUrl, source.url), alt: `Capa do evento ${name}` };
  }
  return {
    url: `${trimSlash(siteUrl)}${LOGO_OG_PATH}`,
    width: ART_OG_WIDTH,
    height: ART_OG_HEIGHT,
    alt: 'Hub Community',
  };
}

/**
 * Metadata of `/events/[id]/arte`. The page stays out of search engines (`noindex`) but its link
 * preview names the event and shows its art.
 */
export function artPageMetadata(
  siteUrl: string,
  slugOrId: string,
  event: ArtOgEvent | null | undefined,
  config: ShareArtConfig | null | undefined
): Metadata {
  const robots = { index: false, follow: false };
  if (!event?.title?.trim()) {
    return { title: 'Gerar arte | Hub Community', robots };
  }
  const { title, description } = artOgTexts(event.title);
  const image = artOgImage(siteUrl, slugOrId, event, config);
  const url = `${trimSlash(siteUrl)}/events/${encodeURIComponent(event.slug || slugOrId)}/arte`;
  return {
    title,
    description,
    robots,
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      siteName: 'Hub Community',
      locale: 'pt_BR',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}

function trimSlash(url: string): string {
  return url.replace(/\/+$/, '');
}
