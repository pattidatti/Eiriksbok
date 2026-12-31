/**
 * Samler alt det går an å søke etter. Verktøy, spill og tekster leses fra de
 * samme listene som sidene deres tegnes av, så et nytt verktøy på Øving- eller
 * Spill-siden blir søkbart uten at noen må huske på søket.
 *
 * Lastes først når eleven åpner søket (se useSearch.ts).
 */
import type { Manifest, ManifestLesson } from '../../types';
import type { PeopleData } from '../../types/people';
import { PRACTICE_GROUPS, type PracticeItem } from '../../data/practice';
import { ALL_GAMES } from '../../data/games';
import { MICRO_GAMES } from '../../components/microgames/registry';
import { textLibraryData } from '../../data/textLibraryData';
import { learningPathsData } from '../../data/learningPathsHelper';
import type { SearchItem, SearchKind, TextIndex } from './types';

export interface Concept {
    term: string;
    definition: string;
    subject?: string;
    aliases?: string[];
}

/** `public/data/glossary-articles.json`. */
export interface TermArticles {
    articles: string[];
    titles: string[];
    terms: Record<string, number[]>;
}

export interface SearchSources {
    manifest: Manifest;
    people?: PeopleData;
    concepts?: Concept[];
    termArticles?: TermArticles;
    text?: TextIndex;
}

/** Andre ord eleven kan bruke om et verktøy eller spill, per adresse. */
const SYNONYMS: Record<string, string[]> = {
    '/musikk/studio': [
        'lage musikk',
        'daw',
        'beat',
        'låt',
        'innspilling',
        'mikse',
        'synth',
        'trommer',
    ],
    '/musikk/latverksted': ['lage musikk', 'sang', 'komponere', 'band'],
    '/musikk/komposisjon': ['noter', 'komponere', 'notesett'],
    '/musikk/gitarstudio': ['gitar', 'solo'],
    '/musikk/trommeskolen': ['trommer', 'trommis', 'slagverk', 'beat', 'metronom', 'groove'],
    '/musikk/oppslag/akkordbank': ['akkorder', 'grep', 'piano', 'gitar', 'ukulele'],
    '/musikk/oppslag/rytmebank': ['trommer', 'beat', 'takt'],
    '/oving/flashcards': ['gloser', 'kort', 'pugge', 'begreper'],
    '/oving/quiz': ['prøve', 'test', 'spørsmål'],
    '/quiz-battle': ['kahoot', 'klassequiz', 'konkurranse'],
    '/tidslinje': ['årstall', 'kronologi'],
    '/atlas': ['kart', 'verdenskart'],
    '/persongalleri': ['personer', 'biografi'],
    '/oving/sudoku': ['tall', 'logikk', 'hjernetrim', 'gåte', 'tallkryss'],
    '/oving/hansaen': ['hansa', 'hanseatene', 'handel', 'strategi'],
    '/oving/feltherren': ['krig', 'slag', 'strategi'],
    '/oving/rpg': ['viking', 'rpg'],
    '/oving/pengeliv': ['økonomi', 'penger', 'budsjett', 'sparing', 'lån'],
    '/oving/auditoriet': ['forelesning', 'universitet'],
    '/oving/virkemidler': ['metafor', 'symbol', 'språklige virkemidler'],
    '/oving/arkade': ['minispill', 'mikrospill', 'småspill'],
    '/norsk/bibliotek': ['dikt', 'novelle', 'tekster'],
};

/** Sider som ikke står i noen annen liste. */
const PAGES: SearchItem[] = [
    page('Øving', '/oving', 'Alt du kan øve med', ['verktøy', 'øve']),
    page('Spill', '/spill', 'De beste spillene samlet', ['games']),
    page('Min læring', '/min-laering', 'XP, merker og hva du har gjort', [
        'fremgang',
        'poeng',
        'badges',
    ]),
    page('Dagens økt', '/oving/dagens-okt', 'Dagens repetisjon', ['repetere']),
    page('Læringsstier', '/laeringsstier', 'Gå gjennom et emne steg for steg', ['sti']),
    page('Filmer', '/oving/filmer', 'Se artiklene som film', ['video', 'youtube']),
    page('Biblioteket', '/norsk/bibliotek', 'Les dikt, noveller og andre tekster', []),
    page('Komposisjon', '/musikk/komposisjon', 'Skriv noter og hør dem', []),
    page('Ordklassesortering', '/norsk/ordklasser/sortering', 'Dra ordene til riktig klasse', [
        'grammatikk',
    ]),
    page('Religionsrommet', '/krle/religionsrommet', 'Utforsk religionene', ['religion']),
    page('Sammenlign religioner', '/krle/sammenlign', 'Se religionene side om side', []),
    page('Sammenlign filosofer', '/krle/filosofi/sammenlign', 'Se filosofene side om side', []),
    page('Filosofireisen', '/krle/filosofi/odyssey', 'Reis gjennom filosofiens historie', [
        'filosofi',
    ]),
    page('Infrastruktur-atlas', '/infrastruktur-atlas', 'Kabler, havner og veier på kart', [
        'internett',
        'strøm',
    ]),
    page('Koloniseringskart', '/colonization', 'Se hvem som tok hvilke land', ['kolonier']),
    page('Demografi-utforsker', '/samfunnskunnskap/demografi/utforsker', 'Befolkning i tall', [
        'befolkning',
    ]),
    page(
        'Katedralbyggeren',
        '/oving/spill/katedralbyggeren',
        'Bygg en katedral',
        ['3d', 'kirke'],
        'spill'
    ),
];

function page(
    title: string,
    path: string,
    description: string,
    keywords: string[],
    kind: SearchKind = 'verktoy'
): SearchItem {
    return { kind, title, path, description, keywords };
}

function fromCard(card: PracticeItem, kind: SearchKind, keywords: string[]): SearchItem {
    return {
        kind,
        title: card.title.replace(/\u00ad/g, ''),
        path: card.to,
        description: card.text,
        image: card.image,
        keywords,
    };
}

/** Titler som «Bønn» og «Etikk» sier ingenting uten emnet bak. */
const VAGUE_TITLES = new Set([
    'Bønn',
    'Sentrale trekk',
    'Introduksjon',
    'Overgangsriter',
    'Gudsbilde',
    'Frelse',
    'Hellige tekster',
    'Grunnleggere',
    'Etikk',
    'Arkitektur',
    'Kunst',
    'Bakgrunn',
    'Oversikt',
    'Konsekvenser',
]);

export function buildItems({
    manifest,
    people,
    concepts,
    termArticles,
    text,
}: SearchSources): SearchItem[] {
    const pages = new Map<string, SearchItem>();
    // Samme adresse fra to lister blir ett treff. Den første vinner navnet.
    const add = (item: SearchItem) => {
        const extra = SYNONYMS[item.path] ?? [];
        const old = pages.get(item.path);
        if (old) {
            old.keywords = [...(old.keywords ?? []), item.title, ...(item.keywords ?? [])];
            old.image ??= item.image;
        } else {
            pages.set(item.path, { ...item, keywords: [...(item.keywords ?? []), ...extra] });
        }
    };

    PRACTICE_GROUPS.forEach((group) =>
        group.items.forEach((card) => add(fromCard(card, 'verktoy', [group.title])))
    );
    ALL_GAMES.forEach((card) => add(fromCard(card, 'spill', ['spill'])));
    PAGES.forEach(add);

    // «Krigens løp» finnes i flere emner, så slike får emnet bak seg.
    const seen = new Set<string>();
    const repeated = new Set<string>();
    manifest.subjects
        .flatMap((subject) => subject.topics)
        .flatMap((topic) => [
            ...(topic.lessons ?? []),
            ...(topic.subTopics ?? []).flatMap((sub) => sub.lessons),
        ])
        .forEach(({ title }) => (seen.has(title) ? repeated : seen).add(title));

    const headings = new Map(text?.paths.map((path, i) => [path, text.headings[i]]) ?? []);

    manifest.subjects.forEach((subject) => {
        add({
            kind: 'fag',
            title: subject.title,
            path: `/${subject.id}`,
            description: 'Fag',
            image: subject.image,
            subjectId: subject.id,
        });

        subject.topics.forEach((topic) => {
            const addLesson = (lesson: ManifestLesson, base: string, context: string) => {
                const path = `${base}/${lesson.id}`;
                add({
                    kind: 'artikkel',
                    title:
                        VAGUE_TITLES.has(lesson.title) || repeated.has(lesson.title)
                            ? `${lesson.title} - ${context}`
                            : lesson.title,
                    path,
                    description: lesson.description || `Artikkel i ${context}`,
                    image: lesson.image,
                    keywords: [...(lesson.tags ?? []), context, subject.title],
                    headings: headings.get(path),
                    subjectId: subject.id,
                });
            };

            const topicPath = `/${subject.id}/${topic.id}`;
            add({
                kind: 'emne',
                title: topic.title,
                path: topicPath,
                description: `Emne i ${subject.title}`,
                image: topic.image,
                subjectId: subject.id,
            });

            topic.tools?.forEach((tool) =>
                add({
                    kind: tool.link.endsWith('-sti') ? 'sti' : 'verktoy',
                    title: tool.title,
                    path: tool.link,
                    description: tool.description,
                    keywords: [topic.title],
                    subjectId: subject.id,
                })
            );

            topic.lessons?.forEach((lesson) => addLesson(lesson, topicPath, topic.title));
            topic.subTopics?.forEach((sub) => {
                const subPath = `${topicPath}/${sub.id}`;
                add({
                    kind: 'emne',
                    title: sub.title,
                    path: subPath,
                    description: `${topic.title} i ${subject.title}`,
                    image: sub.image,
                    subjectId: subject.id,
                });
                sub.lessons.forEach((lesson) => addLesson(lesson, subPath, sub.title));
            });
        });
    });

    learningPathsData.paths.forEach((path) =>
        add({
            kind: 'sti',
            title: path.title,
            path: path.path,
            description: path.description,
            image: path.image,
            keywords: [path.subjectName],
            subjectId: path.subjectId,
        })
    );

    Object.values(MICRO_GAMES).forEach((game) =>
        add({
            kind: 'spill',
            title: game.title,
            path: `/mikrospill/${game.id}`,
            description: game.hook ?? game.description,
            image: game.cover,
            keywords: ['spill', game.id.replace(/-(3d)?/g, ' ')],
        })
    );

    text?.extras.forEach((extra) => add({ ...extra, kind: 'spill' }));

    textLibraryData.forEach((entry) =>
        add({
            kind: 'tekst',
            title: entry.title,
            path: `/norsk/bibliotek/${entry.id}`,
            description: `${entry.genre} av ${entry.author}`,
            keywords: [entry.author, entry.genre, ...(entry.theme ?? [])],
            subjectId: 'norsk',
        })
    );

    people?.people.forEach((person) =>
        add({
            kind: 'person',
            title: person.name,
            path: `/persongalleri/${person.slug}`,
            description: person.lifespan
                ? `${person.lifespan} - ${person.definition}`
                : person.definition,
            keywords: [...person.tags, ...person.aliases],
        })
    );

    // Et begrep har ingen egen side. Treffet viser forklaringen og går til
    // artikkelen som handler mest om ordet.
    const begreper = (concepts ?? []).flatMap((concept): SearchItem[] => {
        const first = termArticles?.terms[concept.term]?.[0];
        if (first === undefined) return [];
        return [
            {
                kind: 'begrep',
                title: concept.term,
                path: `/${termArticles!.articles[first]}`,
                description: concept.definition,
                keywords: concept.aliases,
                subjectId: concept.subject,
            },
        ];
    });

    return [...pages.values(), ...begreper];
}
