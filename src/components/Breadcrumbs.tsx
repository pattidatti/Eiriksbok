import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { fetchManifest } from '../utils/contentLoader';
import type { Manifest } from '../types';
import { isGamePath } from '../data/games';
import { findPractice } from '../data/practice';

export const Breadcrumbs: React.FC = () => {
    const location = useLocation();
    const [manifest, setManifest] = useState<Manifest | null>(null);

    useEffect(() => {
        fetchManifest().then(setManifest);
    }, []);

    if (location.pathname === '/') return null;
    if (location.pathname.startsWith('/sim')) return null;

    const pathSegments = location.pathname.split('/').filter(Boolean);
    // Rett under forsiden sier toppmenyen og tittelen det samme.
    if (pathSegments.length < 2) return null;
    // Rommene i Quiz Battle vises på storskjerm, og stien peker på sider som ikke finnes.
    if (pathSegments[0] === 'quiz-battle') return null;

    // Spillene ligger under /oving i adressen, men hører til Spill-siden
    const inGames = isGamePath(location.pathname);

    // Helper to find title for an ID
    const getTitle = (id: string, index: number): string => {
        // Manual overrides - Check these first!
        if (id === 'oving') return inGames ? 'Spill' : 'Øving';
        if (id === 'filmer') return 'Filmer';
        if (id === 'dagens-okt') return 'Dagens økt';
        if (id === 'gitarstudio') return 'Gitarstudio';
        if (id === 'latverksted') return 'Låtverksted';
        if (id === 'gehortrening') return 'Gehørtrening';
        if (id === 'rytme') return 'Rytmetrening';
        if (id === 'odyssey') return 'Den filosofiske odysseen';
        // Verktøyene på Øving-siden heter det samme her som der
        const tool = findPractice(`/${pathSegments.slice(0, index + 1).join('/')}`);
        if (tool) return tool.title.replace(/\u00ad/g, '');
        // KRLE-religionsrommet er ruter uten emne i manifestet
        if (id === 'religionsrommet') return 'Religionsrommet';
        if (id === 'sammenlign') return 'Sammenlign';
        if (id === 'tema') return 'Temaer';

        if (!manifest) return id;

        // Subject (Index 0)
        if (index === 0) {
            const subject = manifest.subjects.find((s) => s.id === id);
            return subject ? subject.title : id;
        }

        // Topic (Index 1)
        if (index === 1) {
            const subjectId = pathSegments[0];
            const subject = manifest.subjects.find((s) => s.id === subjectId);
            const topic = subject?.topics.find((t) => t.id === id);
            return topic ? topic.title : id;
        }

        // Underemne, artikkel eller læringssti
        const topic = manifest.subjects
            .find((s) => s.id === pathSegments[0])
            ?.topics.find((t) => t.id === pathSegments[1]);
        const subTopic = topic?.subTopics?.find((s) => s.id === pathSegments[2]);
        const parent = subTopic && index > 2 ? subTopic : topic;
        const match = (index === 2 && subTopic) || parent?.lessons?.find((l) => l.id === id);
        if (match) return match.title;
        if (id.endsWith('-sti')) return 'Læringssti';

        return id.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
    };

    return (
        <nav
            data-brodsmuler
            className="flex items-center space-x-2 text-sm text-dempet mb-2 overflow-x-auto whitespace-nowrap py-2"
        >
            <Link to="/" className="flex items-center hover:text-slate-900 transition-colors">
                <Home className="w-4 h-4" />
            </Link>

            {pathSegments.map((segment, index) => {
                const path =
                    inGames && index === 0
                        ? '/spill'
                        : `/${pathSegments.slice(0, index + 1).join('/')}`;
                const isLast = index === pathSegments.length - 1;
                const title = getTitle(segment, index);

                return (
                    <React.Fragment key={path}>
                        <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
                        {isLast ? (
                            <span className="font-medium text-slate-900">{title}</span>
                        ) : (
                            <Link to={path} className="hover:text-slate-900 transition-colors">
                                {title}
                            </Link>
                        )}
                    </React.Fragment>
                );
            })}
        </nav>
    );
};
