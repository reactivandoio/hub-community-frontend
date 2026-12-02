import { FadeIn } from '@/components/animations/fade-in';
import { HubLogo } from '@/components/brand/hub-logo';
import { Button } from '@/components/ui/button';
import { BRAND_KIT_PATH } from '@/lib/brand';

export function HeroSection() {
  return (
    <section id="topo" aria-labelledby="topo-title">
      <FadeIn className="flex flex-col items-start gap-6">
        <HubLogo variant="symbol" className="h-20" />
        <h1 id="topo-title" className="font-display text-4xl font-bold tracking-tight md:text-5xl">
          Marca Hub Community
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          Assets e regras para falar do Hub nos seus eventos, posts e materiais
        </p>
        {/* Button é componente de cliente: buttonVariants() não pode ser chamado no servidor */}
        <Button asChild size="lg" className="rounded-full">
          <a href={BRAND_KIT_PATH} download>
            Baixar kit completo (.zip)
          </a>
        </Button>
      </FadeIn>
    </section>
  );
}
