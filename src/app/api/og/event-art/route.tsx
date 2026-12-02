import { ImageResponse } from 'next/og';
import { type NextRequest, NextResponse } from 'next/server';

import {
  EVENT_ART_OG_QUERY,
  type EventArtOgResponse,
  fetchGraphQL,
  siteUrl,
} from '@/lib/graphql-fetch';
import {
  ART_OG_HEIGHT,
  ART_OG_WIDTH,
  artOgImage,
  artOgLayout,
  LOGO_OG_PATH,
  pickOgArt,
} from '@/lib/share-art-og';

/**
 * REA-100 — the link preview of `/events/[id]/arte` for an event with custom "eu vou" art: a
 * 1200×630 card with the art (its photo area shown empty, "Sua foto") on the left and the event's
 * name on the right. `?event=<slug or id>&v=<version>`; `v` only busts the crawlers' cache.
 *
 * When the event has no custom art (or its image cannot be read) it redirects to the cover or the
 * brand's default preview, the same fallback the page's metadata uses.
 */
export const runtime = 'nodejs';

const ALLOWED_HOSTS = ['manager.hubcommunity.io', 'hubcommunity.io'];
const MAX_BACKGROUND_BYTES = 8 * 1024 * 1024;

const CACHE_HEADER = 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800';

export async function GET(request: NextRequest) {
  const slugOrId = request.nextUrl.searchParams.get('event')?.trim();
  if (!slugOrId) {
    return new NextResponse('Missing event parameter', { status: 400 });
  }

  const data = await fetchGraphQL<EventArtOgResponse>(EVENT_ART_OG_QUERY, { slugOrId });
  const event = data?.eventBySlugOrId;
  const config = data?.shareArtConfig;
  const site = siteUrl();

  if (!event) {
    return redirectTo(`${site}${LOGO_OG_PATH}`);
  }

  const art = pickOgArt(config);
  const background = art ? await loadBackground(art.config.background) : null;
  if (!art || !background) {
    // No art (or unreadable): cover, else logo.
    return redirectTo(artOgImage(site, slugOrId, event, { story: null, feed: null }).url);
  }

  const layout = artOgLayout(art);
  const title = event.title.trim();
  const titleSize = title.length > 60 ? 44 : title.length > 36 ? 52 : 60;

  const image = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#0B1220',
          color: '#ffffff',
        }}
      >
        <div
          style={{
            position: 'relative',
            display: 'flex',
            width: layout.art.width,
            height: layout.art.height,
            background: '#ffffff',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={background}
            width={layout.art.width}
            height={layout.art.height}
            alt=""
            style={{ position: 'absolute', left: 0, top: 0 }}
          />
          <div
            style={{
              position: 'absolute',
              left: layout.photo.left,
              top: layout.photo.top,
              width: layout.photo.width,
              height: layout.photo.height,
              borderRadius: layout.photo.radius,
              background: 'rgba(15, 23, 42, 0.6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'rgba(255, 255, 255, 0.85)',
              fontSize: Math.max(18, Math.round(layout.photo.width / 9)),
            }}
          >
            Sua foto
          </div>
        </div>
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '56px 56px 48px',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: 26,
              letterSpacing: 2,
              color: '#00C27C',
              textTransform: 'uppercase',
            }}
          >
            Gere sua arte
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                display: 'flex',
                fontSize: titleSize,
                fontWeight: 700,
                lineHeight: 1.1,
              }}
            >
              {title}
            </div>
            <div
              style={{
                display: 'flex',
                marginTop: 24,
                fontSize: 28,
                lineHeight: 1.3,
                color: '#C9D3E0',
              }}
            >
              Escolha uma foto e o seu papel e compartilhe que você vai.
            </div>
          </div>
          <div style={{ display: 'flex', fontSize: 24, color: '#FFB800' }}>
            hubcommunity.io
          </div>
        </div>
      </div>
    ),
    { width: ART_OG_WIDTH, height: ART_OG_HEIGHT }
  );

  image.headers.set('Cache-Control', CACHE_HEADER);
  return image;
}

function redirectTo(url: string) {
  const response = NextResponse.redirect(url, 302);
  response.headers.set('Cache-Control', 'public, max-age=300, s-maxage=300');
  return response;
}

/** The art's background as a data URL (only from our hosts), or null when it cannot be read. */
async function loadBackground(url: string): Promise<string | null> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const allowed = ALLOWED_HOSTS.some(
    host => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`)
  );
  if (!allowed || parsed.protocol !== 'https:') return null;
  try {
    const response = await fetch(parsed, {
      headers: { Accept: 'image/png,image/jpeg,image/*' },
      next: { revalidate: 3600 },
    });
    if (!response.ok) return null;
    const type = response.headers.get('content-type') || 'image/png';
    if (!/^image\/(png|jpe?g)/.test(type)) return null;
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength > MAX_BACKGROUND_BYTES) return null;
    return `data:${type.split(';')[0]};base64,${Buffer.from(buffer).toString('base64')}`;
  } catch (error) {
    console.error('Art OG background fetch error:', error);
    return null;
  }
}
