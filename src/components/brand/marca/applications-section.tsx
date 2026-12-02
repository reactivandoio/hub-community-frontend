import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

// Só classes de token, sem variantes dark:. Com darkMode: 'class', `dark:` casa com qualquer
// descendente de html.dark, inclusive dentro de um bloco .light (REA-101).
const BLOCKS = [
  { theme: 'light', title: 'Tema claro' },
  { theme: 'dark', title: 'Tema escuro' },
] as const;

const SOFT = 'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary';
const SUN = 'border-transparent bg-highlight text-highlight-foreground hover:bg-highlight';

function Sample({ title, theme }: { title: string; theme: 'light' | 'dark' }) {
  return (
    <div
      data-testid={`app-${theme}`}
      className={cn(theme, 'space-y-5 rounded-2xl border border-border bg-background p-6 text-foreground')}
    >
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      <div className="flex flex-wrap gap-3">
        <Button className="h-11 rounded-full px-6">Quero ir</Button>
        <Button variant="outline" className="h-11 rounded-full px-6">Ver comunidade</Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge className={SUN}>Gratuito</Badge>
        <Badge className={SOFT}>Online</Badge>
        <Badge className={SOFT}>Presencial</Badge>
        <Badge className={SUN}>Últimas vagas</Badge>
      </div>
      <Card>
        <CardContent className="flex items-center gap-4 p-4">
          <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
            <span className="font-display text-2xl font-bold leading-none">13</span>
            <span className="text-[13px] font-semibold uppercase tracking-wide">dez</span>
          </div>
          <div className="min-w-0">
            <p className="font-display font-semibold">Encontro de comunidades</p>
            <p className="text-sm text-muted-foreground">por Reactivando</p>
            <p className="text-sm text-muted-foreground">Sábado · 9h · Anápolis</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function ApplicationsSection() {
  return (
    <section id="aplicacoes" aria-labelledby="aplicacoes-title" className="space-y-6">
      <h2 id="aplicacoes-title" className="font-display text-3xl font-bold tracking-tight">Aplicações</h2>
      <p className="text-muted-foreground">Os mesmos componentes do app, nos dois temas ao mesmo tempo.</p>
      <div className="grid gap-6 md:grid-cols-2">
        {BLOCKS.map((b) => (
          <Sample key={b.theme} {...b} />
        ))}
      </div>
    </section>
  );
}
