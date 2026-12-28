import { describe, expect, it } from 'vitest';
import { createSearcher, normalize, typos } from './rank';
import type { SearchItem, TextIndex } from './types';

const items: SearchItem[] = [
    { kind: 'verktoy', title: 'Studio', path: '/musikk/studio', keywords: ['lage musikk'] },
    { kind: 'verktoy', title: 'Gitarstudio', path: '/musikk/gitarstudio' },
    { kind: 'verktoy', title: 'Retorikk-spillet', path: '/oving/retorikk' },
    { kind: 'artikkel', title: 'Studiet av runer', path: '/historie/a/runer' },
    { kind: 'emne', title: 'Første verdenskrig', path: '/historie/ww1' },
    { kind: 'artikkel', title: 'Vikingskip', path: '/historie/v/skip', headings: ['Seil og årer'] },
    { kind: 'artikkel', title: 'Terroren', path: '/historie/f/terror' },
];

const text: TextIndex = {
    paths: ['/historie/a/runer', '/historie/f/terror'],
    headings: [[], []],
    words: { giljotinen: '1' },
    extras: [],
};

const searcher = createSearcher(items, text);
const titles = (query: string) => searcher.search(query).map((hit) => hit.item.title);

describe('søk', () => {
    it('setter det nøyaktige navnet øverst', () => {
        expect(titles('studio').slice(0, 2)).toEqual(['Studio', 'Gitarstudio']);
    });
    it('finner sammensatte ord og ord skrevet sammen', () => {
        expect(titles('krig')).toContain('Første verdenskrig');
        expect(titles('retorikkspill')[0]).toBe('Retorikk-spillet');
    });
    it('tåler skrivefeil og bøyningsformer', () => {
        expect(titles('studoi')[0]).toBe('Studio');
        expect(titles('vikingskipene')[0]).toBe('Vikingskip');
    });
    it('krever at alle ordene finnes', () => {
        expect(titles('første verdenskrig')).toEqual(['Første verdenskrig']);
        expect(titles('studio krig')).toEqual([]);
    });
    it('søker i søkeord, mellomtitler og brødtekst', () => {
        expect(titles('lage musikk')[0]).toBe('Studio');
        expect(searcher.search('seil')[0].heading).toBe('Seil og årer');
        expect(titles('giljotin')).toEqual(['Terroren']);
    });
    it('beholder å, men fjerner andre aksenter', () => {
        expect(normalize('År i Perú')).toBe('år i peru');
        expect(typos('studio', 'stduio', 2)).toBe(1);
    });
});
