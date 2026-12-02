'use client';

import { useQuery } from '@apollo/client';
import { Calendar, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

import { StaggerContainer, StaggerItem } from '@/components/animations';
import { CommunityGridSkeleton } from '@/components/community-grid-skeleton';
import { LoadError } from '@/components/load-error';
import { useFilters } from '@/contexts/filter-context';
import { filterCommunities } from '@/lib/community-filters';
import { COMMUNITIES_VARIABLES, GET_COMMUNITIES } from '@/lib/queries';
import { CommunitiesResponse, Community, Tag } from '@/lib/types';

import { adjustToBrazilTimezone, getNextFutureEvents } from '../utils/event';

export function CommunityGrid({
  onCountChange,
  featured,
}: {
  onCountChange?: (count: number) => void;
  /** Home: the first N communities, ignoring the /communities search and tags. */
  featured?: number;
}) {
  const filters = useFilters();
  const debouncedSearchTerm = featured ? '' : filters.debouncedSearchTerm;
  const selectedTags = featured ? [] : filters.selectedTags;

  const { data, loading, error, refetch } = useQuery<CommunitiesResponse>(GET_COMMUNITIES, {
    variables: COMMUNITIES_VARIABLES,
    fetchPolicy: 'network-only',
  });

  const filtered = filterCommunities(
    data?.communities?.data || [],
    debouncedSearchTerm,
    selectedTags,
  );
  const communities = featured ? filtered.slice(0, featured) : filtered;

  // Call the onCountChange callback if provided
  React.useEffect(() => {
    if (onCountChange) {
      onCountChange(communities.length);
    }
  }, [onCountChange, communities.length]);

  if (error) {
    console.error('Error loading communities:', error);
    return (
      <div className="py-16 max-w-md mx-auto">
        <LoadError what="as comunidades" onRetry={() => refetch()} />
      </div>
    );
  }

  // Without this the empty message flashed while the list loaded (the query does not suspend).
  if (loading && !data) return <CommunityGridSkeleton />;

  if (communities.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
          <Users className="h-8 w-8 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground text-lg font-medium">
          {debouncedSearchTerm
            ? 'Nenhuma comunidade encontrada'
            : 'Nenhuma comunidade disponível'}
        </p>
        {debouncedSearchTerm && (
          <p className="text-muted-foreground text-sm mt-1">
            Tente buscar com outros termos
          </p>
        )}
      </div>
    );
  }

  return (
    <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {communities?.map((community: Community) => {
        const imageSrc = community.images?.[0];
        const communityNextEvents = getNextFutureEvents(community.events || []);

        return (
          <StaggerItem key={community.id}>
            {/* Same shell as EventCard: radius, border, 4:3 cover, Sora title and hover. */}
            <Link
              href={`/communities/${community.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-card text-card-foreground transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                {imageSrc ? (
                  // Decorative: the title is right below.
                  <Image
                    src={imageSrc}
                    alt=""
                    fill
                    unoptimized
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.02]"
                    suppressHydrationWarning
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Users className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
                  </div>
                )}
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-0.5 text-[13px] font-medium text-white">
                  <Users className="h-4 w-4" aria-hidden="true" />
                  {typeof community.members_quantity === 'number' ? community.members_quantity : 0} membros
                </span>
              </div>

              <div className="flex flex-1 flex-col space-y-2 p-4">
                {community.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 text-[13px] font-medium">
                    {community.tags.slice(0, 3).map((tag: Tag) => (
                      <span key={tag.id} className="rounded-full bg-secondary px-2.5 py-0.5 text-secondary-foreground">
                        {typeof tag.value === 'string' ? tag.value : 'Tag'}
                      </span>
                    ))}
                    {community.tags.length > 3 && (
                      <span className="self-center text-muted-foreground">+{community.tags.length - 3}</span>
                    )}
                  </div>
                )}
                <h3 className="font-display text-lg font-semibold leading-snug text-foreground line-clamp-2">
                  {typeof community.title === 'string' ? community.title : 'Título não disponível'}
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {typeof community.short_description === 'string'
                    ? community.short_description
                    : 'Descrição não disponível'}
                </p>
                <p className="mt-auto flex items-center gap-1.5 pt-1 text-sm text-foreground">
                  <Calendar className="h-4 w-4 text-primary-text" aria-hidden="true" />
                  {communityNextEvents?.length
                    ? `Próximo: ${adjustToBrazilTimezone(new Date(communityNextEvents[0].start_date)).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}`
                    : 'Sem eventos próximos'}
                </p>
              </div>
            </Link>
          </StaggerItem>
        );
      })}
    </StaggerContainer>
  );
}
