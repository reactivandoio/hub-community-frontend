'use client';

import { useQuery } from '@apollo/client';
import { ArrowRight, Calendar, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

import { StaggerContainer, StaggerItem } from '@/components/animations';
import { CommunityGridSkeleton } from '@/components/community-grid-skeleton';
import { LoadError } from '@/components/load-error';
import { Badge } from '@/components/ui/badge';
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
            <Link href={`/communities/${community.slug}`} className="block group h-full">
              <div className="relative flex flex-col h-full rounded-2xl border border-border/50 bg-card overflow-hidden hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
                {/* Image with overlay gradient */}
                <div className="relative h-44 overflow-hidden bg-muted">
                  {imageSrc ? (
                    <Image
                      src={imageSrc}
                      alt={
                        typeof community.title === 'string'
                          ? community.title
                          : 'Community'
                      }
                      width={400}
                      height={176}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      unoptimized
                      suppressHydrationWarning
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-muted">
                      <Users className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
                    </div>
                  )}
                  {/* Subtle bottom gradient for image-to-content transition */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

                  {/* Members badge overlaid on image */}
                  <div className="absolute bottom-3 left-3">
                    <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md text-white text-xs font-medium px-2.5 py-1 rounded-full">
                      <Users className="h-3 w-3" />
                      {typeof community.members_quantity === 'number'
                        ? `${community.members_quantity} membros`
                        : '0 membros'}
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-col flex-1 p-4">
                  <h3 className="text-base font-semibold text-foreground mb-1 group-hover:text-primary-text transition-colors line-clamp-1">
                    {typeof community.title === 'string'
                      ? community.title
                      : 'Título não disponível'}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2 leading-relaxed">
                    {typeof community.short_description === 'string'
                      ? community.short_description
                      : 'Descrição não disponível'}
                  </p>

                  {/* Tags */}
                  {community.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {community.tags.slice(0, 3).map((tag: Tag) => (
                        <Badge key={tag.id} variant="secondary" className="text-[10px] px-2 py-0.5 rounded-full font-medium">
                          {typeof tag.value === 'string' ? tag.value : 'Tag'}
                        </Badge>
                      ))}
                      {community.tags.length > 3 && (
                        <span className="text-[10px] text-muted-foreground self-center">
                          +{community.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Footer with next event + arrow */}
                  <div className="mt-auto flex items-center justify-between pt-3 border-t border-border/40">
                    {!!communityNextEvents?.length ? (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5 text-primary-text" />
                        <span>
                          Próximo:{' '}
                          {adjustToBrazilTimezone(
                            new Date(communityNextEvents[0].start_date)
                          ).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: 'short',
                          })}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Sem eventos próximos
                      </span>
                    )}
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary-text group-hover:translate-x-0.5 transition-all duration-200" />
                  </div>
                </div>
              </div>
            </Link>
          </StaggerItem>
        );
      })}
    </StaggerContainer>
  );
}
