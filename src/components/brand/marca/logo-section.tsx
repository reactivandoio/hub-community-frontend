import { HubLogo } from '@/components/brand/hub-logo';
import { BRAND_ASSETS, type BrandAsset } from '@/lib/brand';
import { cn } from '@/lib/utils';

const PIECES = [
  { id: 'hub-logo-horizontal', label: 'Logo horizontal', variant: 'horizontal' },
  { id: 'hub-logo-vertical', label: 'Logo vertical', variant: 'vertical' },
  { id: 'hub-simbolo', label: 'Símbolo', variant: 'symbol' },
  { id: 'hub-icone-app', label: 'Ícone do app', variant: 'symbol' },
] as const;

const nameOf = (asset: BrandAsset, ext: 'SVG' | 'PNG') => {
  const v = asset.variant === 'claro' ? 'clara' : asset.variant === 'escuro' ? 'escura' : asset.variant;
  return `Baixar ${asset.label}, versão ${v}, em ${ext}`;
};

function Downloads({ asset }: { asset: BrandAsset }) {
  const png = asset.png[asset.png.length - 1];
  return (
    <div className="flex gap-2">
      {asset.svg && (
        <a href={asset.svg} download aria-label={nameOf(asset, 'SVG')} className="rounded-full border border-border px-3 py-1 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          SVG
        </a>
      )}
      <a href={png} download aria-label={nameOf(asset, 'PNG')} className="rounded-full border border-border px-3 py-1 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        PNG
      </a>
    </div>
  );
}

export function LogoSection() {
  return (
    <section id="logo" aria-labelledby="logo-title" className="space-y-6">
      <h2 id="logo-title" className="font-display text-3xl font-bold tracking-tight">Logo</h2>
      <div className="grid gap-6 md:grid-cols-2">
        {PIECES.map((piece) => {
          const find = (v: 'claro' | 'escuro') => BRAND_ASSETS.find((a) => a.id === piece.id && a.variant === v)!;
          return (
            <article key={piece.id} data-testid={`logo-${piece.id}`} className="flex flex-col overflow-hidden rounded-2xl border border-border">
              <h3 className="px-4 pt-4 font-semibold">{piece.label}</h3>
              <div className="mt-3 grid flex-1 grid-cols-2">
                {/* Não coloque componente com classes dark: dentro de uma metade: com darkMode: 'class',
                    `dark:` casa com qualquer descendente de html.dark, inclusive dentro de .light (REA-101). */}
                {(['claro', 'escuro'] as const).map((v) => (
                  <div
                    key={v}
                    data-testid={`half-${v}`}
                    className={cn(v === 'claro' ? 'light' : 'dark', 'flex flex-col items-center gap-4 bg-background p-6 text-foreground')}
                  >
                    {piece.id === 'hub-icone-app' ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={find(v).svg!} alt={`Ícone do app, versão ${v === 'claro' ? 'clara' : 'escura'}`} className="h-20 w-20" />
                    ) : (
                      <HubLogo variant={piece.variant} tone={v === 'claro' ? 'light' : 'dark'} className="h-12 w-auto max-w-full" />
                    )}
                    <span className="text-sm text-muted-foreground">Para fundo {v}</span>
                    <Downloads asset={find(v)} />
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </div>
      <p className="text-sm text-muted-foreground">
        Versões de uma cor (Tinta ou branco) para impressão, carimbo e bordado:{' '}
        {BRAND_ASSETS.filter((a) => a.variant.startsWith('mono')).map((a) => (
          <span key={a.svg} className="mr-3 inline-block">
            {a.label} {a.variant.replace('mono-', '')}:{' '}
            <a href={a.svg!} download aria-label={nameOf(a, 'SVG')} className="text-primary-text underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
              SVG
            </a>{' '}
            <a href={a.png[a.png.length - 1]} download aria-label={nameOf(a, 'PNG')} className="text-primary-text underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
              PNG
            </a>
          </span>
        ))}
      </p>
    </section>
  );
}
