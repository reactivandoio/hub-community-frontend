import { describe, expect, it } from 'vitest';

import { filterCommunities } from '@/lib/community-filters';
import type { Community } from '@/lib/types';

const c = (title: string, tags: string[], short = ''): Community =>
  ({ id: title, title, short_description: short, full_description: '', members_quantity: 0, organizers: [], events: [], tags: tags.map((v, i) => ({ id: String(i), value: v })) }) as Community;

const list = [c('Reactivando', ['react', 'frontend'], 'Comunidade de React em Goiás'), c('Python Anápolis', ['python']), c('DevOps GO', ['devops', 'cloud'])];

describe('filterCommunities', () => {
  it('sem filtro devolve tudo', () => {
    expect(filterCommunities(list, '', [])).toHaveLength(3);
  });
  it('busca no título e na descrição curta, sem acento', () => {
    expect(filterCommunities(list, 'anapolis', []).map((x) => x.title)).toEqual(['Python Anápolis']);
    expect(filterCommunities(list, 'goias', []).map((x) => x.title)).toEqual(['Reactivando']);
  });
  it('tags: a comunidade precisa ter todas as selecionadas', () => {
    expect(filterCommunities(list, '', ['devops']).map((x) => x.title)).toEqual(['DevOps GO']);
    expect(filterCommunities(list, '', ['devops', 'react'])).toEqual([]);
  });
  it('título sem diferença de maiúsculas', () => {
    expect(filterCommunities(list, 'PYTHON', []).map((x) => x.title)).toEqual(['Python Anápolis']);
  });
  it('tags sem diferença de maiúsculas, combinadas com a busca', () => {
    expect(filterCommunities(list, 'react', ['FrontEnd']).map((x) => x.title)).toEqual(['Reactivando']);
    expect(filterCommunities(list, 'python', ['FrontEnd'])).toEqual([]);
  });
  it('descrição em blocos (rich text) não quebra', () => {
    const rich = { ...c('Rich', []), short_description: [{ type: 'paragraph', children: [{ type: 'text', text: 'Flutter' }] }] } as never;
    expect(filterCommunities([rich], 'flutter', [])).toHaveLength(1);
  });
});
