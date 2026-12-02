import { readFileSync } from 'node:fs';
import path from 'node:path';

import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import MarcaPage, { metadata } from '@/app/marca/page';
import { THEME_TOKENS, TOKEN_NAMES } from '@/lib/brand';

describe('/marca', () => {
  it('tem as 9 seções na ordem da spec', () => {
    render(<MarcaPage />);
    const ids = [...document.querySelectorAll('main section')].map((s) => s.id);
    expect(ids).toEqual(['topo', 'logo', 'protecao', 'usos', 'cores', 'tipografia', 'tom', 'aplicacoes', 'citar']);
  });

  it('o openGraph da página repete título, descrição, url e imagem', () => {
    const og = metadata.openGraph!;
    expect(og.title).toBe('Marca Hub Community');
    expect(og.description).toBeTruthy();
    expect(og.url).toBe('/marca');
    expect(og.images).toEqual(['/brand/escuro/hub-og-padrao-escuro-1200x630.png']);
    expect((metadata.twitter as { card: string }).card).toBe('summary_large_image');
  });

  it('baixa o kit completo', () => {
    render(<MarcaPage />);
    const link = screen.getByRole('link', { name: 'Baixar kit completo (.zip)' });
    expect(link).toHaveAttribute('href', '/brand/hub-community-marca.zip');
    expect(link).toHaveAttribute('download');
  });

  it('aplicações aparecem nos dois temas, lado a lado', () => {
    render(<MarcaPage />);
    const apps = document.getElementById('aplicacoes')!;
    expect(apps.querySelector('.light')).not.toBeNull();
    expect(apps.querySelector('.dark')).not.toBeNull();
    // Os exemplos são ilustrações: o "Quero ir" aparece nos dois temas, mas não é link nem botão.
    expect(within(apps).getAllByText('Quero ir')).toHaveLength(2);
    expect(within(apps).queryAllByRole('link', { name: 'Quero ir' })).toHaveLength(0);
    expect(within(apps).queryAllByRole('button', { name: 'Quero ir' })).toHaveLength(0);
    expect(apps.querySelectorAll('a[href*="/events/exemplo"]')).toHaveLength(0);
  });

  it('aplicações mostram o card real, o mini topo e a barra de inscrição nos dois temas', () => {
    render(<MarcaPage />);
    for (const theme of ['light', 'dark']) {
      const half = within(screen.getByTestId(`app-${theme}`));
      expect(half.getAllByText('Encontro de comunidades').length).toBeGreaterThan(0);
      expect(half.getAllByText(/^Exemplo:/)).toHaveLength(3);
      expect(half.getByTestId('mini-topo')).toBeInTheDocument();
      expect(half.getByRole('region', { name: 'Inscrição' })).toBeInTheDocument();
    }
    // Nenhum h1 a mais: a página só tem o seu.
    expect(document.querySelectorAll('h1')).toHaveLength(1);
  });

  it('tem metadados próprios', () => {
    expect(metadata.title).toBe('Marca Hub Community');
  });

  it('cita o contato do rodapé como texto visível', () => {
    render(<MarcaPage />);
    expect(within(document.getElementById('citar')!).getByText(/contato@8020digital\.com\.br/)).toBeInTheDocument();
  });
});

describe('isolamento de tema nas metades', () => {
  const css = readFileSync(path.resolve(__dirname, '../../globals.css'), 'utf8');
  const block = (sel: string) => css.match(new RegExp(`\\n {2}${sel} \\{[\\s\\S]*?\\n {2}\\}`))![0];

  it.each([
    ['light', '\\.light'],
    ['dark', '\\.dark'],
  ] as const)('o bloco .%s redefine todos os tokens com os valores do tema', (theme, sel) => {
    const b = block(sel);
    for (const name of TOKEN_NAMES) {
      expect(b, `--${name}`).toContain(`--${name}: ${THEME_TOKENS[theme][name]};`);
    }
  });

  it('dentro das metades não há variantes dark: (casariam com html.dark mesmo no bloco .light)', () => {
    render(<MarcaPage />);
    const halves = document.querySelectorAll('main .light, main .dark');
    expect(halves.length).toBeGreaterThanOrEqual(10);
    halves.forEach((h) => {
      [h, ...h.querySelectorAll('*')].forEach((el) => {
        expect(el.getAttribute('class') ?? '').not.toMatch(/(^|[\s:])dark:/);
      });
    });
  });

  it('as metades escuras e claras não aninham o tema oposto', () => {
    render(<MarcaPage />);
    expect(document.querySelectorAll('.light .dark, .dark .light')).toHaveLength(0);
  });
});
