import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, Search } from 'lucide-react';
import { PrefetchLink } from './PrefetchLink';
import { FeedbackWidget } from './FeedbackWidget';
import { ProgressChip } from '../features/progress/components/ProgressChip';
import { useSettings } from '../hooks/useSettings';

const FAG = [
    { to: '/norsk', label: 'Norsk' },
    { to: '/samfunnskunnskap', label: 'Samfunnskunnskap' },
    { to: '/historie', label: 'Historie' },
    { to: '/krle', label: 'KRLE' },
    { to: '/musikk', label: 'Musikk' },
];

/* `match` avgjør hvilken lenke som er markert. Spill og filmer ligger under /oving
   i adressen, så «Øving» må komme sist: den tar det de andre ikke har tatt. */
const HUBER = [
    { to: '/laeringsstier', label: 'Læringsstier', match: ['/laeringsstier'] },
    { to: '/oving', label: 'Øving', match: ['/oving', '/quiz', '/flashcards'] },
    { to: '/oving/filmer', label: 'Filmer', match: ['/oving/filmer', '/film/'] },
    {
        to: '/oving/arkade',
        label: 'Spill',
        match: ['/oving/arkade', '/oving/spill', '/oving/rpg', '/mikrospill'],
    },
];

const ICON_BUTTON =
    'pressable focus-ring flex h-11 w-11 items-center justify-center rounded-full text-dempet transition-colors hover:bg-band hover:text-blekk';
const LINK =
    'focus-ring flex min-h-11 items-center border-b-[3px] font-semibold whitespace-nowrap text-blekk no-underline transition-colors';

const under = (path: string, prefix: string) =>
    path === prefix || path.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`);

function aktivHub(path: string): string | undefined {
    const treff = HUBER.filter((h) => h.match.some((m) => under(path, m)));
    // «Øving» treffer også filmer og spill. Da vinner den mest presise.
    return (treff.find((h) => h.to !== '/oving') ?? treff[0])?.to;
}

/** «Fag»-knappen i menyen, med de fem fagene i en liten liste under. */
function FagMeny({ path }: { path: string }) {
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    const button = useRef<HTMLButtonElement>(null);
    const aktiv = FAG.find((f) => under(path, f.to));

    // Lukk når eleven har gått til en ny side. Justeres under render, så lista
    // ikke rekker å vises over den nye siden.
    const [prevPath, setPrevPath] = useState(path);
    if (path !== prevPath) {
        setPrevPath(path);
        setOpen(false);
    }

    useEffect(() => {
        if (!open) return;
        const onDown = (e: PointerEvent) => {
            if (!box.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            setOpen(false);
            button.current?.focus();
        };
        window.addEventListener('pointerdown', onDown);
        window.addEventListener('keydown', onKey);
        return () => {
            window.removeEventListener('pointerdown', onDown);
            window.removeEventListener('keydown', onKey);
        };
    }, [open]);

    return (
        <div ref={box} className="relative">
            <button
                ref={button}
                type="button"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className={`${LINK} gap-1 ${aktiv ? 'border-aksent' : 'border-transparent hover:border-linje'}`}
            >
                Fag
                <ChevronDown
                    aria-hidden
                    className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
                />
            </button>
            {open && (
                <ul className="absolute top-full left-0 mt-2 w-60 rounded-bilde border border-linje bg-side p-2 shadow-xl">
                    {FAG.map((f) => (
                        <li key={f.to}>
                            <PrefetchLink
                                to={f.to}
                                prefetchTarget="SubjectPage"
                                onClick={() => setOpen(false)}
                                aria-current={f === aktiv ? 'true' : undefined}
                                className={`focus-ring flex min-h-11 items-center rounded-xl px-3.5 text-blekk no-underline transition-colors ${
                                    f === aktiv ? 'bg-valgt font-bold' : 'font-medium hover:bg-band'
                                }`}
                            >
                                {f.label}
                            </PrefetchLink>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

interface SiteHeaderProps {
    onOpenMenu: () => void;
    onOpenSearch: () => void;
}

/** Toppen på alle sider. Forsiden er selv menyen, så der står bare logo og «Min læring». */
export function SiteHeader({ onOpenMenu, onOpenSearch }: SiteHeaderProps) {
    const { pathname } = useLocation();
    const { settings, toggleDyslexicMode } = useSettings();
    const erForside = pathname === '/';
    const hub = aktivHub(pathname);

    return (
        <header
            className={`sticky top-0 z-40 w-full bg-side/95 backdrop-blur-sm ${erForside ? '' : 'border-b border-slate-200'}`}
        >
            <div className="mx-auto flex h-16 max-w-side items-center gap-2 px-3 sm:px-6 lg:gap-7">
                <div className="flex shrink-0 items-center gap-1">
                    {!erForside && (
                        <button
                            type="button"
                            onClick={onOpenMenu}
                            className={`${ICON_BUTTON} md:hidden`}
                            aria-label="Åpne meny"
                        >
                            <Menu size={26} />
                        </button>
                    )}
                    <Link
                        to="/"
                        className="focus-ring flex min-h-11 items-center gap-2.5 rounded-lg text-[1.1875rem] font-extrabold text-blekk no-underline"
                        aria-label="Eiriksbok, til forsiden"
                    >
                        <img src="/logo.webp" alt="" className="h-8 w-8 object-contain" />
                        <span className={erForside ? '' : 'hidden sm:inline md:hidden lg:inline'}>
                            Eiriksbok
                        </span>
                    </Link>
                </div>

                {!erForside && (
                    <nav
                        aria-label="Hovedmeny"
                        className="hidden items-center gap-4 md:flex lg:gap-7"
                    >
                        <FagMeny path={pathname} />
                        {HUBER.map((h) => (
                            <PrefetchLink
                                key={h.to}
                                to={h.to}
                                aria-current={h.to === hub ? 'true' : undefined}
                                className={`${LINK} ${h.to === hub ? 'border-aksent' : 'border-transparent hover:border-linje'}`}
                            >
                                {h.label}
                            </PrefetchLink>
                        ))}
                    </nav>
                )}

                <div className="ml-auto flex shrink-0 items-center">
                    <FeedbackWidget />
                    <button
                        type="button"
                        onClick={toggleDyslexicMode}
                        aria-pressed={settings.dyslexicMode}
                        className={`${ICON_BUTTON} ${settings.dyslexicMode ? 'bg-valgt text-aksent' : ''}`}
                        aria-label="Dysleksivennlig modus"
                        title="Dysleksivennlig modus"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                            <circle cx="12" cy="12" r="3" />
                        </svg>
                    </button>
                    {!erForside && (
                        <button
                            type="button"
                            onClick={onOpenSearch}
                            className={ICON_BUTTON}
                            aria-label="Søk (Ctrl+K)"
                            title="Søk (Ctrl+K)"
                        >
                            <Search size={20} />
                        </button>
                    )}
                    <ProgressChip />
                </div>
            </div>
        </header>
    );
}
