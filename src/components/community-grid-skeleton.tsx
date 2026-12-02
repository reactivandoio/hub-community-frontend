import { Skeleton } from '@/components/ui/skeleton';

export function CommunityGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col h-full rounded-2xl border border-border/60 bg-card overflow-hidden"
        >
          {/* Image skeleton */}
          <div className="relative aspect-[4/3]">
            <Skeleton className="w-full h-full rounded-none" />
            {/* Members badge skeleton */}
            <div className="absolute bottom-3 left-3">
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
          </div>

          {/* Content skeleton: tags, title, description, next event */}
          <div className="flex flex-col flex-1 space-y-2 p-4">
            <div className="flex flex-wrap gap-1.5">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
      ))}
    </div>
  );
}
