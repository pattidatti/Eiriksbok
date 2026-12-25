import { describe, expect, it } from 'vitest';
import type { ManifestSubject, ManifestTopic } from '../types';
import { countLessons, resolveTopicGroups, shortTopicTitle } from './topicGroups';

const topic = (id: string) => ({ id, title: id }) as ManifestTopic;
const subject = (topicGroups?: ManifestSubject['topicGroups']): ManifestSubject => ({
    id: 'historie',
    title: 'Historie',
    topics: [topic('a'), topic('b'), topic('c')],
    topicGroups,
});
const ids = (s: ManifestSubject) =>
    resolveTopicGroups(s).map((g) => [g.title, g.topics.map((t) => t.id)]);

describe('resolveTopicGroups', () => {
    it('følger rekkefølgen i manifestet og samler resten til slutt', () => {
        expect(ids(subject([{ title: 'Første', topics: ['c', 'a'] }]))).toEqual([
            ['Første', ['c', 'a']],
            ['Flere emner', ['b']],
        ]);
    });

    it('hopper over ukjente emner og tomme grupper', () => {
        expect(
            ids(
                subject([
                    { title: 'Tom', topics: ['slettet'] },
                    { title: 'Alt', topics: ['a', 'b', 'c'] },
                ])
            )
        ).toEqual([['Alt', ['a', 'b', 'c']]]);
    });

    it('viser alle emner når faget ikke har grupper', () => {
        expect(ids(subject())).toEqual([['Flere emner', ['a', 'b', 'c']]]);
    });
});

it('korter ned titler med kolon', () => {
    expect(shortTopicTitle('Rettsstaten: Lov og straff')).toBe('Rettsstaten');
    expect(shortTopicTitle('Vikingtiden')).toBe('Vikingtiden');
});

it('teller artikler i emnet og underemnene', () => {
    const t = {
        ...topic('a'),
        lessons: [{}],
        subTopics: [{ lessons: [{}, {}] }],
    } as unknown as ManifestTopic;
    expect(countLessons(t)).toBe(3);
});
