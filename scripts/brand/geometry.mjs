// scripts/brand/geometry.mjs
// REA-101: símbolo "Ponto de encontro" (spec §4.2) como paths PREENCHIDOS, sem stroke.
// viewBox 0 0 84 84, centro (42,42), raio 28, espessura 11, ponto r 9.
// Ajuste óptico permitido só nestes números, conferindo lado a lado com o conceito aprovado
// (https://claude.ai/artifact/Ds9EyCf2km2FV8AC2C4kme).
export const SYMBOL_GEOMETRY = {
  cx: 42, cy: 42, r: 28, w: 11, dot: 9,
  // ângulos em graus no sistema do SVG (0° = direita, 90° = baixo)
  left: { from: 252, to: 128 }, // arco esquerdo, de cima para baixo, passando por 180°
  tail: { a: [-6, 10], b: [16, -5] }, // cauda do balão no fim do arco esquerdo (deslocamentos do conceito aprovado)
};

const rad = (d) => (d * Math.PI) / 180;
const pt = (cx, cy, r, d) => [cx + r * Math.cos(rad(d)), cy + r * Math.sin(rad(d))];
const f = (n) => Number(n.toFixed(2));

/** Faixa de arco com pontas arredondadas, desenhada no sentido anti-horário de `from` até `to`. */
export function arcBand({ cx, cy, r, w }, from, to) {
  const ro = r + w / 2;
  const ri = r - w / 2;
  const sweep = (from - to + 360) % 360;
  const large = sweep > 180 ? 1 : 0;
  const [ox1, oy1] = pt(cx, cy, ro, from);
  const [ox2, oy2] = pt(cx, cy, ro, to);
  const [ix2, iy2] = pt(cx, cy, ri, to);
  const [ix1, iy1] = pt(cx, cy, ri, from);
  const cap = w / 2;
  return [
    `M${f(ox1)} ${f(oy1)}`,
    `A${f(ro)} ${f(ro)} 0 ${large} 0 ${f(ox2)} ${f(oy2)}`,
    `A${f(cap)} ${f(cap)} 0 0 0 ${f(ix2)} ${f(iy2)}`,
    `A${f(ri)} ${f(ri)} 0 ${large} 1 ${f(ix1)} ${f(iy1)}`,
    `A${f(cap)} ${f(cap)} 0 0 0 ${f(ox1)} ${f(oy1)}`,
    'Z',
  ].join(' ');
}

/** Cápsula (segmento com pontas semicirculares) de p a q, mesmo sentido de desenho de arcBand (anti-horário na tela). */
function capsule([px, py], [qx, qy], w) {
  const h = w / 2;
  const len = Math.hypot(qx - px, qy - py);
  const rx = (-(qy - py) / len) * h;
  const ry = ((qx - px) / len) * h;
  return [
    `M${f(px + rx)} ${f(py + ry)}`,
    `L${f(qx + rx)} ${f(qy + ry)}`,
    `A${f(h)} ${f(h)} 0 0 0 ${f(qx - rx)} ${f(qy - ry)}`,
    `L${f(px - rx)} ${f(py - ry)}`,
    `A${f(h)} ${f(h)} 0 0 0 ${f(px + rx)} ${f(py + ry)}`,
    'Z',
  ].join(' ');
}

/**
 * Cauda do balão: poligonal E -> E+a -> E+a+b engrossada pela espessura da faixa (junta redonda),
 * como no conceito aprovado ("l-6 10 16-5"). Sobreposta à faixa; o preenchimento nonzero une as formas.
 */
export function tail({ cx, cy, r, w }, at, { a, b }, turn = 0) {
  const rot = ([x, y]) => (turn ? [2 * cx - x, 2 * cy - y] : [x, y]);
  const e = pt(cx, cy, r, at);
  const p1 = [e[0] + a[0], e[1] + a[1]];
  const p2 = [p1[0] + b[0], p1[1] + b[1]];
  return capsule(rot(e), rot(p1), w) + ' ' + capsule(rot(p1), rot(p2), w);
}

/** Um balão: faixa de arco + cauda. `turn` = 180 gira tudo meia volta em torno do centro (arcos explícitos +180°, sem regex). */
function bubble(g, turn) {
  const d = turn ? 180 : 0;
  return arcBand(g, g.left.from + d, g.left.to + d) + ' ' + tail(g, g.left.to, g.tail, turn);
}

export function symbolPaths(g = SYMBOL_GEOMETRY) {
  return { arcs: [bubble(g, 0), bubble(g, 180)], dot: { cx: g.cx, cy: g.cy, r: g.dot } };
}
