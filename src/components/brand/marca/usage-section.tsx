import { HubLogo } from '@/components/brand/hub-logo';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface Example {
  label: string;
  frame: string;
  logo: { tone: 'light' | 'dark' | 'mono'; className?: string };
}

// Não coloque componente com classes dark: dentro de um frame .light/.dark: com darkMode: 'class',
// `dark:` casa com qualquer descendente de html.dark, inclusive dentro de .light (REA-101).
const DOS: Example[] = [
  { label: 'Fundo claro: versão clara', frame: 'light bg-background text-foreground', logo: { tone: 'light' } },
  { label: 'Fundo escuro: versão escura', frame: 'dark bg-background text-foreground', logo: { tone: 'dark' } },
  { label: 'Uma cor só: versão mono', frame: 'light bg-secondary text-foreground', logo: { tone: 'mono' } },
];

const DONTS: Example[] = [
  { label: 'Esticar ou distorcer', frame: 'light bg-background', logo: { tone: 'light', className: 'scale-x-[1.4]' } },
  { label: 'Girar', frame: 'light bg-background', logo: { tone: 'light', className: 'rotate-[15deg]' } },
  { label: 'Pintar o ponto de outra cor', frame: 'light bg-background', logo: { tone: 'light', className: '[&_circle]:fill-destructive' } },
  { label: 'Aplicar sombra', frame: 'light bg-background', logo: { tone: 'light', className: 'drop-shadow-[0_6px_6px_rgba(0,0,0,0.5)]' } },
  { label: 'Recolocar o roxo antigo', frame: 'light bg-background', logo: { tone: 'light', className: '[&_path]:fill-[#8B5CF6]' } },
  { label: 'Colocar sobre foto sem contraste', frame: 'light bg-gradient-to-br from-sky-300 via-cyan-200 to-teal-300', logo: { tone: 'light' } },
];

function Tile({ ex, bad }: { ex: Example; bad?: boolean }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-border">
      <div className={cn(ex.frame, 'flex h-32 items-center justify-center overflow-hidden')}>
        <HubLogo variant="horizontal" tone={ex.logo.tone} className={cn('h-10', ex.logo.className)} />
      </div>
      <figcaption className="flex items-center gap-2 p-3 text-sm">
        {bad && <Badge variant="destructive">Não faça</Badge>}
        <span>{ex.label}</span>
      </figcaption>
    </figure>
  );
}

export function UsageSection() {
  return (
    <section id="usos" aria-labelledby="usos-title" className="space-y-6">
      <h2 id="usos-title" className="font-display text-3xl font-bold tracking-tight">Usos corretos e incorretos</h2>
      <h3 className="font-display text-xl font-semibold">Faça</h3>
      <div className="grid gap-4 md:grid-cols-3">
        {DOS.map((ex) => (
          <Tile key={ex.label} ex={ex} />
        ))}
      </div>
      <h3 className="font-display text-xl font-semibold">Não faça</h3>
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {DONTS.map((ex) => (
          <Tile key={ex.label} ex={ex} bad />
        ))}
      </div>
    </section>
  );
}
