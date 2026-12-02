import { CopyValue } from '@/components/brand/marca/copy-value';
import { BRAND_COLORS, CONTRAST_PAIRS, THEME_TOKENS, TOKEN_NAMES, hslToHex, tokenContrast } from '@/lib/brand';

const grade = (r: number) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA grande' : 'reprova');

export function ColorsSection() {
  return (
    <section id="cores" aria-labelledby="cores-title" className="space-y-8">
      <h2 id="cores-title" className="font-display text-3xl font-bold tracking-tight">Cores</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {BRAND_COLORS.map((c) => (
          <li key={c.key} className="overflow-hidden rounded-2xl border border-border">
            {/* amostra de cor: valor dinâmico (REA-101) */}
            <div className="h-24" style={{ background: c.hex }} />
            <div className="space-y-1 p-4">
              <p className="font-semibold">{c.name}</p>
              <CopyValue value={c.hex} />
              <CopyValue value={`hsl(${c.hsl})`} />
              <p className="text-sm text-muted-foreground">{c.use}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="rounded-2xl bg-secondary p-4 text-sm">
        <strong>Regras:</strong> Sol nunca é cor de texto no tema claro. Jade vivo nunca leva texto branco. Texto na
        cor da marca usa Jade escuro no claro e Jade vivo no escuro.
      </div>

      <h3 className="font-display text-xl font-semibold">Tokens nos dois temas</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th scope="col" className="text-left">Token</th>
              <th scope="col" className="text-left">Claro</th>
              <th scope="col" className="text-left">Escuro</th>
            </tr>
          </thead>
          <tbody>
            {TOKEN_NAMES.filter((t) => !t.startsWith('sidebar') && !t.startsWith('chart')).map((t) => (
              <tr key={t} className="border-t border-border">
                <td className="py-2 font-mono">--{t}</td>
                {(['light', 'dark'] as const).map((theme) => (
                  <td key={theme} className="py-2">
                    {/* amostra de cor: valor dinâmico (REA-101) */}
                    <span className="mr-2 inline-block h-4 w-4 rounded border border-border align-middle" style={{ background: `hsl(${THEME_TOKENS[theme][t]})` }} />
                    <span className="font-mono">{hslToHex(THEME_TOKENS[theme][t])}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="font-display text-xl font-semibold">Contraste (WCAG AA)</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th scope="col" className="text-left">Par</th>
              <th scope="col" className="text-left">Tema claro</th>
              <th scope="col" className="text-left">Tema escuro</th>
            </tr>
          </thead>
          <tbody>
            {CONTRAST_PAIRS.map((p) => (
              <tr key={p.label} data-testid="contrast-row" className="border-t border-border">
                <td className="py-2">{p.label}</td>
                {(['light', 'dark'] as const).map((theme) => {
                  const r = tokenContrast(theme, p.fg, p.bg);
                  return (
                    <td key={theme} className="py-2 tabular-nums">
                      {r.toFixed(1).replace('.', ',')}:1 · {grade(r)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
