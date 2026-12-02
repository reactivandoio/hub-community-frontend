// scripts/brand/export.mjs
// Uso: pnpm brand:export — regrava public/brand, ícones do app e o kit .zip (REA-101, spec §6).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { Resvg } from '@resvg/resvg-js';
import JSZip from 'jszip';
import opentype from 'opentype.js';

import { symbolPaths } from './geometry.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const C = JSON.parse(readFileSync(path.join(root, 'scripts/brand/colors.json'), 'utf8'));
const soraBuf = readFileSync(require.resolve('@fontsource/sora/files/sora-latin-600-normal.woff'));
// Buffer do Node pode ser uma fatia de um ArrayBuffer maior: recorte antes de passar ao opentype.
const sora = opentype.parse(soraBuf.buffer.slice(soraBuf.byteOffset, soraBuf.byteOffset + soraBuf.byteLength));

const TONES = {
  claro: { arcs: C['jade'], dot: C['sol'], text: C['tinta'] },
  escuro: { arcs: C['jade-vivo'], dot: C['sol'], text: '#FFFFFF' },
  'mono-tinta': { arcs: C['tinta'], dot: C['tinta'], text: C['tinta'] },
  'mono-branco': { arcs: '#FFFFFF', dot: '#FFFFFF', text: '#FFFFFF' },
};

const sym = symbolPaths();
const symbolG = (t) =>
  sym.arcs.map((d) => `<path fill="${t.arcs}" d="${d}"/>`).join('') +
  `<circle fill="${t.dot}" cx="${sym.dot.cx}" cy="${sym.dot.cy}" r="${sym.dot.r}"/>`;

function wordmark(fill, size = 36) {
  const p = sora.getPath('hub community', 0, 0, size, { letterSpacing: -0.03 });
  const bb = p.getBoundingBox();
  return { d: p.toPathData(2), width: bb.x2 - bb.x1, x1: bb.x1, y1: bb.y1, height: bb.y2 - bb.y1, fill };
}

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;

function horizontal(t) {
  const wm = wordmark(t.text);
  const gap = 84 / 4; // ¼ da altura do símbolo (spec §4.3)
  const w = 84 + gap + wm.width;
  const y = 42 - wm.height / 2 - wm.y1;
  return svg(f2(w), 84, `${symbolG(t)}<path fill="${t.text}" transform="translate(${f2(84 + gap - wm.x1)} ${f2(y)})" d="${wm.d}"/>`);
}

function vertical(t) {
  const wm = wordmark(t.text);
  const w = Math.max(84, wm.width);
  const sx = (w - 84) / 2;
  return svg(f2(w), f2(84 + 21 + wm.height), `<g transform="translate(${f2(sx)} 0)">${symbolG(t)}</g><path fill="${t.text}" transform="translate(${f2((w - wm.width) / 2 - wm.x1)} ${f2(84 + 21 - wm.y1)})" d="${wm.d}"/>`);
}

function appIcon(variant, { maskable = false, fullBleed = false } = {}) {
  const bg = variant === 'escuro' ? C['noite'] : C['jade'];
  const t = variant === 'escuro' ? TONES.escuro : { arcs: '#FFFFFF', dot: C['sol'] };
  const scale = maskable ? 0.6 : 0.72; // maskable: símbolo ≤ 60% do lado (zona segura)
  const off = (84 - 84 * scale) / 2;
  const radius = maskable || fullBleed ? 0 : 84 * 0.225;
  return svg(84, 84, `<rect width="84" height="84" rx="${f2(radius)}" fill="${bg}"/><g transform="translate(${f2(off)} ${f2(off)}) scale(${scale})">${symbolG(t)}</g>`);
}

function og(variant) {
  const bg = variant === 'escuro' ? C['noite'] : '#FFFFFF';
  const t = variant === 'escuro' ? TONES.escuro : TONES.claro;
  const full = horizontal(t);
  const logo = full.replace(/^<svg[^>]*>|<\/svg>$/g, '');
  const logoW = Number(full.match(/viewBox="0 0 ([\d.]+) /)[1]);
  const scale = 2.4;
  const x = f2((1200 - logoW * scale) / 2);
  const y = f2((630 - 84 * scale) / 2);
  return svg(1200, 630, `<rect width="1200" height="630" fill="${bg}"/><g transform="translate(${x} ${y}) scale(${scale})">${logo}</g>`);
}

// favicon adaptável: arcos trocam com o tema do sistema; o Sol não muda (spec §6).
const favicon = svg(84, 84, `<style>.a{fill:${C['jade']}}@media (prefers-color-scheme: dark){.a{fill:${C['jade-vivo']}}}</style>${sym.arcs.map((d) => `<path class="a" d="${d}"/>`).join('')}<circle fill="${C['sol']}" cx="42" cy="42" r="9"/>`);

const f2 = (n) => Number(Number(n).toFixed(2));
const png = (svgText, width) => new Resvg(svgText, { fitTo: { mode: 'width', value: width } }).render().asPng();
const out = (rel, data) => {
  const file = path.join(root, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, data);
  return rel;
};

const zip = new JSZip();
// Data e opções fixas: o .zip precisa sair idêntico a cada execução (sem diff espúrio no git).
const ZIP_DATE = new Date('2026-01-01T00:00:00Z');
const zipFile = (name, data) => zip.file(name, data, { date: ZIP_DATE, createFolders: false, unixPermissions: 0o644, dir: false });
const put = (rel, data) => {
  out(rel, data);
  if (rel.startsWith('public/brand/')) zipFile(rel.replace('public/brand/', ''), data);
};
const dir = (v) => (v.startsWith('mono') ? 'mono' : v);

for (const v of ['claro', 'escuro', 'mono-tinta', 'mono-branco']) {
  const s = svg(84, 84, symbolG(TONES[v]));
  put(`public/brand/${dir(v)}/hub-simbolo-${v}.svg`, s);
  for (const w of [512, 1024]) put(`public/brand/${dir(v)}/hub-simbolo-${v}-${w}.png`, png(s, w));
  const h = horizontal(TONES[v]);
  put(`public/brand/${dir(v)}/hub-logo-horizontal-${v}.svg`, h);
  put(`public/brand/${dir(v)}/hub-logo-horizontal-${v}-2000.png`, png(h, 2000));
}
for (const v of ['claro', 'escuro']) {
  const vt = vertical(TONES[v]);
  put(`public/brand/${v}/hub-logo-vertical-${v}.svg`, vt);
  put(`public/brand/${v}/hub-logo-vertical-${v}-1200.png`, png(vt, 1200));
  const ic = appIcon(v);
  put(`public/brand/${v}/hub-icone-app-${v}.svg`, ic);
  put(`public/brand/${v}/hub-icone-app-${v}-1024.png`, png(ic, 1024));
  put(`public/brand/${v}/hub-og-padrao-${v}-1200x630.png`, png(og(v), 1200));
}

out('src/app/icon.svg', favicon);
out('src/app/apple-icon.png', png(appIcon('claro', { fullBleed: true }), 180));
for (const w of [192, 512]) {
  out(`public/icons/icon-${w}.png`, png(appIcon('claro'), w));
  out(`public/icons/icon-maskable-${w}.png`, png(appIcon('claro', { maskable: true }), w));
}

// Tokens dos dois temas, lidos do globals.css (fonte da verdade do app).
const globals = readFileSync(path.join(root, 'src/app/globals.css'), 'utf8');
const INTERNAL_VARS = ['--admin-header-height']; // detalhe do app: não vai para o kit
const block = (sel) => globals.match(new RegExp(`${sel} \\{[\\s\\S]*?\\n {2}\\}`))[0];
const cleanBlock = (b) =>
  b
    .split('\n')
    .filter((l) => !INTERNAL_VARS.some((v) => l.includes(v)) && !/Admin: height shared/.test(l))
    .join('\n')
    .replace(/\n{2,}( {2}\})$/, '\n$1');
function hslToRgb(hsl) {
  const [h, s, l] = hsl.match(/[\d.]+/g).map(Number);
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const k = (n) => (n + h / 30) % 12;
  const f = (n) => l / 100 - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map((x) => Math.round(x * 255));
}
const tokensOf = (b) =>
  [...b.matchAll(/^\s*(--[\w-]+):\s*(\d[\d.]*\s+[\d.]+%\s+[\d.]+%);/gm)].map(([, name, hsl]) => {
    const rgb = hslToRgb(hsl);
    return { name, hex: '#' + rgb.map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase(), rgb: `rgb(${rgb.join(', ')})`, hsl };
  });
function hexToHsl(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return `0 0% ${Math.round(l * 100)}%`;
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return `${Math.round(h * 60)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}
const rgbOf = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
const names = { jade: 'Jade', 'jade-escuro': 'Jade escuro', 'jade-vivo': 'Jade vivo', sol: 'Sol', tinta: 'Tinta', nevoa: 'Névoa', noite: 'Noite', ceu: 'Céu' };
const cores = Object.entries(C).map(([key, hex]) => ({ key, name: names[key], hex, rgb: rgbOf(hex), hsl: hexToHsl(hex) }));
const rootBlock = cleanBlock(block(':root'));
zipFile('hub-cores.json', JSON.stringify({ cores, temas: { claro: tokensOf(rootBlock), escuro: tokensOf(block('\\.dark')) } }, null, 2));
zipFile('hub-cores.css', [rootBlock, cleanBlock(block('\\.dark'))].join('\n\n'));
zipFile('LEIA-ME.txt', readFileSync(path.join(root, 'scripts/brand/LEIA-ME.txt'), 'utf8'));
zipFile('OFL-Sora.txt', readFileSync(require.resolve('@fontsource/sora/LICENSE'), 'utf8'));
out('public/brand/hub-community-marca.zip', await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 9 }, platform: 'UNIX' }));
const wm = wordmark('currentColor');
out('src/components/brand/symbol-paths.ts', `// Gerado por scripts/brand/export.mjs — não edite à mão (REA-101).
export const SYMBOL_ARCS = ${JSON.stringify(sym.arcs)} as const;
export const SYMBOL_DOT = ${JSON.stringify(sym.dot)} as const;
export const WORDMARK_PATH = ${JSON.stringify(wm.d)};
export const WORDMARK_BOX = ${JSON.stringify({ x1: f2(wm.x1), y1: f2(wm.y1), width: f2(wm.width), height: f2(wm.height) })} as const;
`);
console.log('assets da marca gerados');
