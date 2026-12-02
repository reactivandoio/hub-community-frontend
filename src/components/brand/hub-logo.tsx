import { cn } from '@/lib/utils';

import { SYMBOL_ARCS, SYMBOL_DOT, WORDMARK_BOX, WORDMARK_PATH } from './symbol-paths';

type Variant = 'horizontal' | 'symbol' | 'vertical';
type Tone = 'auto' | 'light' | 'dark' | 'mono';

const FIXED: Record<Exclude<Tone, 'auto'>, { arcs: string; dot: string; text: string }> = {
  light: { arcs: '#00875A', dot: '#FFB800', text: '#0E1A2B' },
  dark: { arcs: '#00C27C', dot: '#FFB800', text: '#FFFFFF' },
  mono: { arcs: 'currentColor', dot: 'currentColor', text: 'currentColor' },
};

export function HubLogo({
  variant = 'horizontal',
  tone = 'auto',
  className,
  title = 'Hub Community',
}: {
  variant?: Variant;
  tone?: Tone;
  className?: string;
  title?: string;
}) {
  const c = tone === 'auto' ? null : FIXED[tone];
  const symbol = (
    <>
      {SYMBOL_ARCS.map((d) => (
        <path key={d} data-arc d={d} fill={c ? c.arcs : undefined} className={c ? undefined : 'fill-primary'} />
      ))}
      <circle cx={SYMBOL_DOT.cx} cy={SYMBOL_DOT.cy} r={SYMBOL_DOT.r} fill={c ? c.dot : '#FFB800'} />
    </>
  );
  const text = c ? c.text : 'currentColor';

  if (variant === 'symbol') {
    return (
      <svg role="img" aria-label={title} viewBox="0 0 84 84" className={cn('h-8 w-auto', className)}>
        {symbol}
      </svg>
    );
  }
  if (variant === 'vertical') {
    const w = Math.max(84, WORDMARK_BOX.width);
    return (
      <svg
        role="img"
        aria-label={title}
        viewBox={`0 0 ${w} ${84 + 21 + WORDMARK_BOX.height}`}
        className={cn('h-24 w-auto', className)}
      >
        <g transform={`translate(${(w - 84) / 2} 0)`}>{symbol}</g>
        <path
          data-wordmark
          d={WORDMARK_PATH}
          fill={text}
          transform={`translate(${(w - WORDMARK_BOX.width) / 2 - WORDMARK_BOX.x1} ${105 - WORDMARK_BOX.y1})`}
        />
      </svg>
    );
  }
  const w = 84 + 21 + WORDMARK_BOX.width;
  return (
    <svg role="img" aria-label={title} viewBox={`0 0 ${w} 84`} className={cn('h-8 w-auto', className)}>
      {symbol}
      <path
        data-wordmark
        d={WORDMARK_PATH}
        fill={text}
        transform={`translate(${105 - WORDMARK_BOX.x1} ${42 - WORDMARK_BOX.height / 2 - WORDMARK_BOX.y1})`}
      />
    </svg>
  );
}
