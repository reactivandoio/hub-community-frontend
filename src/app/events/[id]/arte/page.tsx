import type { Metadata } from 'next';

import { ShareArtPage } from '@/components/share-art/share-art-page';
import {
  EVENT_ART_OG_QUERY,
  type EventArtOgResponse,
  fetchGraphQL,
  siteUrl,
} from '@/lib/graphql-fetch';
import { artPageMetadata } from '@/lib/share-art-og';

interface ShareArtRouteProps {
  params: Promise<{ id: string }>;
}

/** REA-100: the link preview shows the event's art (else its cover, else the logo) and its name. */
export async function generateMetadata({
  params,
}: ShareArtRouteProps): Promise<Metadata> {
  const { id } = await params;
  const data = await fetchGraphQL<EventArtOgResponse>(EVENT_ART_OG_QUERY, {
    slugOrId: id,
  });
  return artPageMetadata(
    siteUrl(),
    id,
    data?.eventBySlugOrId,
    data?.shareArtConfig
  );
}

export default async function ShareArtRoute({ params }: ShareArtRouteProps) {
  const { id } = await params;
  return <ShareArtPage slugOrId={id} />;
}
