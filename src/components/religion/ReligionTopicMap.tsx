import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useComparisonManifest } from '../../features/comparison/manifest';
import { profileHref, topicHref, useLens } from '../../features/religion-nav/links';

/**
 * Hele religionsstoffet på én skjerm: religionene nedover, temaene bortover,
 * og hver artikkel som en celle du kan klikke rett inn i. Radoverskriften går
 * til religionsprofilen, kolonneoverskriften til tema-sammenligningen.
 *
 * Dette er kartet resten av krysslenkingen henger på, og det er samtidig et
 * greit projektorbilde når læreren skal vise hva klassen har foran seg.
 */
export const ReligionTopicMap: React.FC = () => {
    const { data } = useComparisonManifest();
    const { dim } = useLens();

    const grid = useMemo(() => {
        if (!data) return null;
        // religionId -> topicSlug -> artikkel
        const byReligion = new Map<string, Map<string, { title: string; link: string }>>();
        for (const topic of data.topics) {
            for (const entry of topic.entries) {
                if (!byReligion.has(entry.religion)) byReligion.set(entry.religion, new Map());
                byReligion
                    .get(entry.religion)!
                    .set(topic.slug, { title: entry.title, link: entry.link });
            }
        }
        return byReligion;
    }, [data]);

    if (!data || !grid || data.topics.length === 0) return null;

    const religions = data.religions.filter((r) => grid.has(r.id));
    if (religions.length === 0) return null;

    return (
        <div className="overflow-x-auto pb-2">
            <table className="border-separate border-spacing-1 text-left">
                <thead>
                    <tr>
                        <th className="sticky left-0 z-10 bg-side w-36">
                            <span className="sr-only">Religion</span>
                        </th>
                        {data.topics.map((topic) => (
                            <th key={topic.slug} className="min-w-32 align-bottom p-0">
                                <Link
                                    to={topicHref(topic.slug, { dim })}
                                    className="block px-2 py-1.5 rounded-lg text-sm font-bold text-blekk no-underline hover:underline"
                                >
                                    {topic.short ?? topic.label}
                                </Link>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {religions.map((religion) => {
                        const row = grid.get(religion.id)!;
                        return (
                            <tr key={religion.id}>
                                <th
                                    scope="row"
                                    className="sticky left-0 z-10 bg-side p-0 align-middle"
                                >
                                    <Link
                                        to={profileHref(religion.id, {
                                            dim,
                                            visning: 'profil',
                                        })}
                                        className="flex items-center gap-2 px-2 py-2 rounded-lg text-under font-bold text-blekk no-underline hover:underline"
                                    >
                                        {religion.name}
                                    </Link>
                                </th>
                                {data.topics.map((topic) => {
                                    const cell = row.get(topic.slug);
                                    if (!cell) {
                                        return (
                                            <td
                                                key={topic.slug}
                                                className="rounded-mini border border-dashed border-linje"
                                            >
                                                <span className="sr-only">
                                                    Ingen artikkel om {topic.label} i{' '}
                                                    {religion.name}
                                                </span>
                                            </td>
                                        );
                                    }
                                    return (
                                        <td key={topic.slug} className="p-0 align-top">
                                            <Link
                                                to={cell.link}
                                                title={`${religion.name}: ${cell.title}`}
                                                className="block h-full min-h-[3.25rem] px-2 py-1.5 rounded-mini bg-band text-sm leading-tight text-blekk no-underline transition-colors hover:bg-valgt"
                                            >
                                                <span className="line-clamp-3">{cell.title}</span>
                                            </Link>
                                        </td>
                                    );
                                })}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};
