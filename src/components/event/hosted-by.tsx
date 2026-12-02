import Link from 'next/link';

export function HostedBy({ communities }: { communities: { id: string; title: string; slug?: string }[] }) {
  if (!communities?.length) return null;
  return (
    <div className="rounded-2xl bg-secondary p-3">
      <p className="text-[13px] text-muted-foreground">Organizado por</p>
      <ul className="mt-1 space-y-1">
        {communities.map((c) => (
          <li key={c.id}>
            <Link href={`/communities/${c.slug ?? c.id}`} className="font-semibold text-secondary-foreground hover:underline">
              {c.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
