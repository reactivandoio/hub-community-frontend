import type { Metadata } from 'next';

import { ApplicationsSection } from '@/components/brand/marca/applications-section';
import { CitationSection } from '@/components/brand/marca/citation-section';
import { ClearspaceSection } from '@/components/brand/marca/clearspace-section';
import { ColorsSection } from '@/components/brand/marca/colors-section';
import { HeroSection } from '@/components/brand/marca/hero-section';
import { LogoSection } from '@/components/brand/marca/logo-section';
import { TypographySection } from '@/components/brand/marca/typography-section';
import { UsageSection } from '@/components/brand/marca/usage-section';
import { VoiceSection } from '@/components/brand/marca/voice-section';

export const metadata: Metadata = {
  title: 'Marca Hub Community',
  description: 'Logo, cores, tipografia e regras para falar do Hub Community nos seus eventos, posts e materiais.',
  openGraph: { images: ['/brand/escuro/hub-og-padrao-escuro-1200x630.png'] },
};

export default function MarcaPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-20 px-4 py-12 md:px-8">
      <HeroSection />
      <LogoSection />
      <ClearspaceSection />
      <UsageSection />
      <ColorsSection />
      <TypographySection />
      <VoiceSection />
      <ApplicationsSection />
      <CitationSection />
    </main>
  );
}
