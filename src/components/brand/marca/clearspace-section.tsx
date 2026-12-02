import { BRAND_COLORS } from '@/lib/brand';
import { SYMBOL_ARCS, SYMBOL_DOT, WORDMARK_BOX, WORDMARK_PATH } from '@/components/brand/symbol-paths';

// Ilustração com as medidas da spec §4.3: o desenho usa o próprio contorno do logo
// e cotas tracejadas (stroke aqui é desenho técnico, não logo).
const SUN = BRAND_COLORS.find((c) => c.key === 'sol')!.hex;
const SYMBOL = 84;
const GAP = SYMBOL / 4;
const DOT_D = SYMBOL_DOT.r * 2;
const PAD = DOT_D * 2; // área de proteção = diâmetro do ponto × 2
const LOGO_W = SYMBOL + GAP + WORDMARK_BOX.width;

export function ClearspaceSection() {
  const w = LOGO_W + PAD * 2;
  const h = SYMBOL + PAD * 2;
  return (
    <section id="protecao" aria-labelledby="protecao-title" className="space-y-6">
      <h2 id="protecao-title" className="font-display text-3xl font-bold tracking-tight">
        Área de proteção e tamanho mínimo
      </h2>
      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        {/* O SVG encolhe com a largura da coluna (viewBox ~500 de largura, ~340px no celular), então
            texto SVG de 11 renderizaria perto de 7px. O rótulo "2×" é HTML (text-sm = 14px), posicionado em %. */}
        <div className="relative">
        <svg
          role="img"
          aria-label="Logo horizontal com a área de proteção tracejada, igual a duas vezes o diâmetro do ponto"
          viewBox={`0 0 ${w} ${h}`}
          className="w-full rounded-2xl border border-border bg-card text-foreground"
        >
          <rect x="1" y="1" width={w - 2} height={h - 2} fill="none" className="stroke-primary-text" strokeWidth="1.5" strokeDasharray="6 4" />
          <rect x={PAD} y={PAD} width={LOGO_W} height={SYMBOL} fill="none" className="stroke-border" strokeWidth="1" />
          <g transform={`translate(${PAD} ${PAD})`}>
            {SYMBOL_ARCS.map((d) => (
              <path key={d} d={d} className="fill-primary" />
            ))}
            <circle cx={SYMBOL_DOT.cx} cy={SYMBOL_DOT.cy} r={SYMBOL_DOT.r} fill={SUN} />
            <path
              d={WORDMARK_PATH}
              fill="currentColor"
              transform={`translate(${SYMBOL + GAP - WORDMARK_BOX.x1} ${SYMBOL / 2 - WORDMARK_BOX.height / 2 - WORDMARK_BOX.y1})`}
            />
          </g>
          {/* cota: 2 × diâmetro do ponto */}
          <line x1="1" y1={h / 2} x2={PAD} y2={h / 2} className="stroke-primary-text" strokeWidth="1.5" />
          <circle cx={PAD + SYMBOL_DOT.cx} cy={PAD + SYMBOL_DOT.cy} r={SYMBOL_DOT.r} fill="none" className="stroke-primary-text" strokeWidth="1" strokeDasharray="2 2" />
        </svg>
        <span
          aria-hidden
          className="absolute -translate-x-1/2 -translate-y-full text-sm font-semibold text-primary-text"
          style={{ left: `${((PAD / 2) / w) * 100}%`, top: `${((h / 2 - 2) / h) * 100}%` }}
        >
          2×
        </span>
        </div>
        <div className="space-y-3 text-sm">
          <p>
            <strong>Área de proteção:</strong> em volta da assinatura, deixe livre um espaço igual ao diâmetro do
            ponto × 2.
          </p>
          <p><strong>Tamanho mínimo do símbolo:</strong> 16 px na tela (favicon) ou 6 mm impresso.</p>
          <p><strong>Tamanho mínimo da assinatura horizontal:</strong> 96 px de largura ou 25 mm.</p>
        </div>
      </div>
    </section>
  );
}
