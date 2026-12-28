/**
 * Søket selv: ren tekstbehandling uten React og uten nett.
 *
 * Regelen er enkel nok til å forklare: hvert ord eleven skriver må finnes et
 * sted, og navnet teller alltid mer enn teksten inni. Skrivefeil prøves bare
 * når ordet ikke finnes i navnet slik det er skrevet.
 */
import type { SearchHit, SearchItem, SearchKind, TextIndex } from './types';

const STOPWORDS = new Set(
    'i og det som er til en av på for at å med de har den ikke et om fra var hva hvem hvor'.split(
        ' '
    )
);

/** Ved lik tekstmatch vinner det eleven oftest leter etter. */
const KIND_BOOST: Record<SearchKind, number> = {
    fag: 30,
    verktoy: 20,
    emne: 18,
    spill: 6,
    sti: 8,
    artikkel: 6,
    person: 4,
    tekst: 2,
    begrep: 0,
};

/** Endelser som skiller «viking» fra «vikingene». */
const ENDINGS = new Set([
    'a',
    'e',
    'n',
    'r',
    't',
    's',
    'en',
    'et',
    'er',
    'ar',
    'ene',
    'ane',
    'ens',
]);

/** Små bokstaver uten aksenter. Ringen i å beholdes, ellers ble «får» til «far». */
export function normalize(text: string): string {
    return text
        .toLowerCase()
        .replace(/\u00ad/g, '')
        .normalize('NFD')
        .replace(/[\u0300-\u0309\u030b-\u036f]/g, '')
        .normalize('NFC');
}

const split = (text: string): string[] => normalize(text).match(/[\p{L}\p{N}]+/gu) ?? [];

/** Antall tastefeil mellom to ord (bytte, mangle, ekstra, ombytte), stopper over `max`. */
export function typos(a: string, b: string, max: number): number {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let before: number[] = [];
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        const row = [i];
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
                row[j] = Math.min(row[j], before[j - 2] + 1);
            }
        }
        if (Math.min(...row) > max) return max + 1;
        before = prev;
        prev = row;
    }
    return prev[b.length];
}

interface Prepared {
    item: SearchItem;
    title: string;
    squashed: string;
    titleWords: string[];
    keywords: string[];
    description: string[];
    headings: { text: string; words: string[] }[];
}

export interface Searcher {
    search: (query: string) => SearchHit[];
}

const isForm = (token: string, word: string) =>
    word.length >= 4 && token.startsWith(word) && ENDINGS.has(token.slice(word.length));

function scoreWords(token: string, words: string[], exact: number, prefix: number, inside: number) {
    let best = 0;
    for (const word of words) {
        if (word === token) return exact;
        if (word.startsWith(token)) best = Math.max(best, prefix);
        else if (isForm(token, word)) best = Math.max(best, prefix - 10);
        // Sammensatte ord: «krig» skal treffe «verdenskrig».
        else if (token.length >= 4 && word.includes(token)) best = Math.max(best, inside);
    }
    return best;
}

function scoreTypo(token: string, words: string[]): number {
    if (token.length < 4) return 0;
    const max = token.length >= 8 ? 2 : 1;
    let best = 0;
    for (const word of words) {
        const whole = typos(token, word, max);
        // Også mot starten av ordet, så feilen fanges mens eleven fortsatt skriver.
        const start =
            token.length >= 5
                ? typos(token, word.slice(0, token.length), 1)
                : Number.MAX_SAFE_INTEGER;
        if (whole <= max) best = Math.max(best, 45 - whole * 8);
        else if (start <= 1) best = Math.max(best, 30);
    }
    return best;
}

export function createSearcher(items: SearchItem[], text?: TextIndex): Searcher {
    const prepared: Prepared[] = items.map((item) => {
        const title = split(item.title).join(' ');
        return {
            item,
            title,
            squashed: title.replace(/ /g, ''),
            titleWords: title.split(' '),
            keywords: (item.keywords ?? []).flatMap(split),
            description: split(item.description ?? ''),
            headings: (item.headings ?? []).map((h) => ({ text: h, words: split(h) })),
        };
    });
    const vocabulary = text ? Object.keys(text.words).map((w) => [normalize(w), w]) : [];

    /** Artiklene der brødteksten har et ord som begynner slik. Verdien er poengene. */
    const bodyHits = (token: string): Map<string, number> => {
        const hits = new Map<string, number>();
        if (!text || token.length < 3) return hits;
        for (const [word, original] of vocabulary) {
            if (!word.startsWith(token) && !isForm(token, word)) continue;
            const points = word === token ? 14 : 10;
            let index = 0;
            for (const step of text.words[original].split(',')) {
                index += Number(step);
                const path = text.paths[index];
                hits.set(path, Math.max(hits.get(path) ?? 0, points));
            }
        }
        return hits;
    };

    return {
        search(query) {
            const all = split(query);
            const meaningful = all.filter((t) => !STOPWORDS.has(t));
            const tokens = meaningful.length ? meaningful : all;
            if (!tokens.length) return [];

            const phrase = all.join(' ');
            const squashed = all.join('');
            const bodies = tokens.map(bodyHits);
            const hits: SearchHit[] = [];

            for (const p of prepared) {
                let total = 0;
                let heading: string | undefined;
                const matched = tokens.every((token, i) => {
                    let score = Math.max(
                        scoreWords(token, p.titleWords, 100, 80, 55),
                        scoreWords(token, p.keywords, 70, 55, 35)
                    );
                    if (!score) {
                        score = Math.max(
                            scoreTypo(token, p.titleWords),
                            scoreTypo(token, p.keywords) - 10
                        );
                    }
                    if (score < 30) {
                        const found = p.headings.find((h) => scoreWords(token, h.words, 1, 1, 0));
                        if (found) {
                            heading ??= found.text;
                            score = Math.max(score, 28);
                        }
                        score = Math.max(
                            score,
                            scoreWords(token, p.description, 26, 22, 0),
                            // Begreper deler adresse med artikkelen de forklares i.
                            p.item.kind === 'begrep' ? 0 : (bodies[i].get(p.item.path) ?? 0)
                        );
                    }
                    total += Math.max(score, 0);
                    return score > 0;
                });
                // Flere ord kan også stå sammen i ett: «retorikkspill».
                const glued = squashed.length >= 4 && p.squashed.startsWith(squashed);
                if (!matched && !glued) continue;

                let score = (matched ? total / tokens.length : 60) + KIND_BOOST[p.item.kind];
                if (p.title === phrase || p.squashed === squashed) score += 200;
                else if (p.title.startsWith(phrase) || glued) score += 60;
                else if (phrase.length >= 4 && p.title.includes(phrase)) score += 30;
                hits.push({ item: p.item, score, heading });
            }

            return hits.sort(
                (a, b) => b.score - a.score || a.item.title.length - b.item.title.length
            );
        },
    };
}
