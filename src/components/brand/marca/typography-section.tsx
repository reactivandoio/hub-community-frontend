const SCALE = [
  { px: 40, use: 'Título de página', cls: 'text-[40px] leading-tight' },
  { px: 28, use: 'Título de seção', cls: 'text-[28px] leading-tight' },
  { px: 18, use: 'Subtítulo', cls: 'text-[18px]' },
  { px: 16, use: 'Texto', cls: 'text-[16px]' },
  { px: 14, use: 'Texto de apoio', cls: 'text-[14px]' },
  { px: 13, use: 'Legenda (mínimo)', cls: 'text-[13px]' },
] as const;

export function TypographySection() {
  return (
    <section id="tipografia" aria-labelledby="tipografia-title" className="space-y-6">
      <h2 id="tipografia-title" className="font-display text-3xl font-bold tracking-tight">Tipografia</h2>
      <div className="grid gap-6 md:grid-cols-2">
        <article className="space-y-3 rounded-2xl border border-border p-6">
          <p className="text-sm text-muted-foreground">Sora 700 · títulos e logotipo</p>
          <p className="font-display text-[40px] font-bold leading-tight">Encontre sua comunidade</p>
          <ul className="space-y-2">
            {SCALE.map((s) => (
              <li key={s.px} className="flex items-baseline gap-3">
                <span className="w-12 shrink-0 text-sm tabular-nums text-muted-foreground">{s.px} px</span>
                <span className={`font-display font-bold ${s.cls}`}>{s.use}</span>
              </li>
            ))}
          </ul>
          <a href="https://fonts.google.com/specimen/Sora" className="text-primary-text underline">Sora no Google Fonts</a>
        </article>
        <article className="space-y-3 rounded-2xl border border-border p-6">
          <p className="text-sm text-muted-foreground">Inter 400, 500 e 600 · texto</p>
          <p className="font-sans text-[16px]">
            Sábado, 13 de dezembro, em Anápolis. 42 pessoas já vão. Gratuito, com 18 vagas. Você vem?
          </p>
          <a href="https://fonts.google.com/specimen/Inter" className="text-primary-text underline">Inter no Google Fonts</a>
        </article>
      </div>
      <p className="text-sm text-muted-foreground">
        As duas fontes são livres, sob a licença SIL Open Font License (OFL). Nada abaixo de 13 px.
      </p>
    </section>
  );
}
