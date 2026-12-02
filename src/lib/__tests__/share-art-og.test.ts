// @vitest-environment node
import { describe, expect, it } from 'vitest';

import type { ShareArtConfig, ShareArtFormatConfig } from '../share-art-config';
import {
  artOgImageUrl,
  artOgLayout,
  artOgTexts,
  artOgVersion,
  artPageMetadata,
  pickArtOgSource,
  pickOgArt,
} from '../share-art-og';

const format = (over: Partial<ShareArtFormatConfig> = {}): ShareArtFormatConfig => ({
  background: 'https://manager.hubcommunity.io/uploads/feed.png',
  background_id: '1',
  background_width: 1080,
  background_height: 1350,
  photo_area: { x: 0.1, y: 0.2, width: 0.8, height: 0.6, radius: 0.5 },
  ...over,
});

const event = { slug: 'sw-goiania', title: 'Startup Weekend Summit - Goiânia', images: ['https://manager.hubcommunity.io/uploads/cover.jpg'] };

describe('pickOgArt', () => {
  it('prefers the feed art', () => {
    const story = format({ background: 'story.png', background_width: 1080, background_height: 1920 });
    const config: ShareArtConfig = { story, feed: format() };
    expect(pickOgArt(config)?.format).toBe('feed');
  });

  it('falls back to the story art', () => {
    const story = format({ background: 'story.png' });
    expect(pickOgArt({ story, feed: null })).toEqual({ format: 'story', config: story });
  });

  it('skips a retired format and an incomplete one', () => {
    const config: ShareArtConfig = {
      feed: format(),
      story: { ...format(), photo_area: null as never },
      retired_formats: ['feed'],
    };
    expect(pickOgArt(config)).toBeNull();
  });

  it('is null without a config', () => {
    expect(pickOgArt(null)).toBeNull();
  });
});

describe('pickArtOgSource', () => {
  it('custom art first', () => {
    expect(pickArtOgSource(event, { story: null, feed: format() }).kind).toBe('art');
  });

  it('the cover when there is no custom art', () => {
    expect(pickArtOgSource(event, { story: null, feed: null })).toEqual({
      kind: 'cover',
      url: 'https://manager.hubcommunity.io/uploads/cover.jpg',
    });
  });

  it('the default preview last', () => {
    expect(pickArtOgSource({ ...event, images: [] }, null)).toEqual({ kind: 'logo' });
    expect(pickArtOgSource({ ...event, images: [''] }, null)).toEqual({ kind: 'logo' });
    expect(pickArtOgSource(null, null)).toEqual({ kind: 'logo' });
  });
});

describe('artOgVersion', () => {
  const art = { format: 'feed' as const, config: format() };

  it('is stable', () => {
    expect(artOgVersion(art, 'A')).toBe(artOgVersion(art, 'A'));
  });

  it('changes with the background, the photo area or the title', () => {
    const base = artOgVersion(art, 'A');
    expect(artOgVersion({ ...art, config: format({ background: 'other.png' }) }, 'A')).not.toBe(base);
    expect(
      artOgVersion({ ...art, config: format({ photo_area: { x: 0, y: 0, width: 1, height: 1, radius: 0 } }) }, 'A')
    ).not.toBe(base);
    expect(artOgVersion(art, 'B')).not.toBe(base);
  });
});

describe('artOgImageUrl', () => {
  it('is absolute, with the event and the version', () => {
    expect(artOgImageUrl('https://hubcommunity.io/', 'sw-goiania', 'abc')).toBe(
      'https://hubcommunity.io/api/og/event-art?event=sw-goiania&v=abc'
    );
  });
});

describe('artOgTexts', () => {
  it('names the event', () => {
    const { title, description } = artOgTexts(' Startup Weekend Summit - Goiânia ');
    expect(title).toBe('Startup Weekend Summit - Goiânia · Gere sua arte');
    expect(description).toContain('do evento Startup Weekend Summit - Goiânia');
  });
});

describe('artOgLayout', () => {
  it('fits the feed art to the card height and maps the photo area', () => {
    const layout = artOgLayout({ format: 'feed', config: format() });
    expect(layout.art).toEqual({ width: 504, height: 630 });
    expect(layout.photo).toEqual({ left: 50, top: 126, width: 403, height: 378, radius: 95 });
  });

  it('uses the format ratio when the size is unknown', () => {
    const config = format({ background_width: null, background_height: null });
    expect(artOgLayout({ format: 'story', config }).art.width).toBe(354);
  });
});

describe('artPageMetadata', () => {
  const site = 'https://hubcommunity.io';

  it('with custom art: the art card, the event name, noindex', () => {
    const meta = artPageMetadata(site, 'sw-goiania', event, { story: null, feed: format() });
    expect(meta.title).toBe('Startup Weekend Summit - Goiânia · Gere sua arte');
    expect(meta.robots).toEqual({ index: false, follow: false });
    const og = meta.openGraph as { url: string; images: Array<{ url: string; width: number; height: number }> };
    expect(og.url).toBe('https://hubcommunity.io/events/sw-goiania/arte');
    expect(og.images[0].url).toMatch(/^https:\/\/hubcommunity\.io\/api\/og\/event-art\?event=sw-goiania&v=\w+$/);
    expect(og.images[0]).toMatchObject({ width: 1200, height: 630 });
    const tw = meta.twitter as { card: string; images: Array<{ url: string }> };
    expect(tw.card).toBe('summary_large_image');
    expect(tw.images[0].url).toBe(og.images[0].url);
  });

  it('without custom art: the cover through the proxy', () => {
    const meta = artPageMetadata(site, 'sw-goiania', event, null);
    const og = meta.openGraph as { images: Array<{ url: string; alt: string }> };
    expect(og.images[0]).toEqual({
      url:
        'https://hubcommunity.io/api/og-image?url=' +
        encodeURIComponent('https://manager.hubcommunity.io/uploads/cover.jpg'),
      alt: 'Capa do evento Startup Weekend Summit - Goiânia',
    });
    expect((meta.twitter as { card: string }).card).toBe('summary_large_image');
  });

  it('without art nor cover: the brand default preview', () => {
    const meta = artPageMetadata(site, 'sw-goiania', { ...event, images: null }, null);
    const og = meta.openGraph as { images: Array<{ url: string }> };
    expect(og.images[0]).toEqual({
      url: 'https://hubcommunity.io/brand/escuro/hub-og-padrao-escuro-1200x630.png',
      width: 1200,
      height: 630,
      alt: 'Hub Community',
    });
    expect((meta.twitter as { card: string }).card).toBe('summary_large_image');
  });

  it('unknown event: generic title, still noindex', () => {
    expect(artPageMetadata(site, 'x', null, null)).toEqual({
      title: 'Gerar arte | Hub Community',
      robots: { index: false, follow: false },
    });
  });
});
