import type { MouseEvent, ReactNode } from 'react';
import {
    Blocks,
    ChartNoAxesGantt,
    Copy,
    Ellipsis,
    Grid3x3,
    Library,
    Pencil,
    Piano,
    Plus,
    Repeat,
    Scissors,
    SlidersHorizontal,
    SquarePen,
    Trash2,
} from 'lucide-react';
import {
    duplicate,
    duplicateTrack,
    emptyClip,
    loopSelection,
    remove,
    split,
    trackOf,
} from './actions';
import { clipMenu, renameTrack, trackMenu } from './menus';
import { findClip, type Project } from './model';
import type { Layout } from './screen';
import { set, showPanel, useStudio, type PanelId } from './store';

export type Pane = PanelId | 'bibliotek' | null;

const PANES: { id: Exclude<Pane, null>; name: string; Icon: typeof Piano }[] = [
    { id: 'klosser', name: 'Klosser', Icon: Blocks },
    { id: 'bibliotek', name: 'Bibliotek', Icon: Library },
    { id: 'klipp', name: 'Klipp', Icon: SquarePen },
    { id: 'enheter', name: 'Lyd', Icon: SlidersHorizontal },
    { id: 'tangenter', name: 'Tangenter', Icon: Piano },
];
const VIEWS = [
    { id: 'rute', name: 'Rutenett', Icon: Grid3x3 },
    { id: 'tid', name: 'Tidslinje', Icon: ChartNoAxesGantt },
] as const;

/** Menyen nederst, eller til venstre når mobilen ligger. */
export function MobileNav({ layout, pane }: { layout: Layout; pane: Pane }) {
    const view = useStudio((s) => s.view);
    // På Fold er låta synlig hele tida, så der viser vi både visningen og feltet under.
    const both = layout === 'fold';
    const rail = layout === 'liggende';
    const item = (name: string, Icon: typeof Piano, on: boolean, run: () => void) => (
        <button
            key={name}
            type="button"
            aria-pressed={on}
            onClick={run}
            className={`focus-ring flex flex-auto flex-col items-center justify-center gap-0.5 text-[max(var(--minst,13px),0.8125rem)] font-bold tracking-tight transition-colors ${on ? 'bg-blekk text-white' : 'text-blekk'} ${rail ? 'w-full rounded-lg' : 'rounded-rad'}`}
        >
            <Icon className="size-5 shrink-0" aria-hidden />
            {name}
        </button>
    );
    return (
        <nav
            aria-label="Studio"
            className={`flex shrink-0 gap-0.5 bg-band p-1 ${rail ? 'w-19 flex-col border-r border-linje' : 'h-15 border-t border-linje'}`}
        >
            {VIEWS.map(({ id, name, Icon }) =>
                item(name, Icon, view === id && (both || !pane), () =>
                    set({
                        ...(view !== id && { view: id, clipId: null, range: null }),
                        ...(!both && { browser: false, panel: null }),
                        aim: null,
                    })
                )
            )}
            {/* På mobil er det plass til seks. Klossene åpnes fra rutene der. */}
            {PANES.filter(({ id }) => both || id !== 'klosser').map(({ id, name, Icon }) =>
                item(name, Icon, pane === id, () => {
                    const open = both && pane === id ? null : id;
                    set({
                        browser: open === 'bibliotek',
                        panel: open === 'bibliotek' ? null : open,
                        aim: null,
                    });
                })
            )}
        </nav>
    );
}

/** Det eleven kan gjøre med det som er valgt. Erstatter høyreklikk og hurtigtaster på mobil. */
export function SelectionBar({ project, layout }: { project: Project; layout: Layout }) {
    const clipId = useStudio((s) => s.clipId);
    const trackId = useStudio((s) => s.trackId);
    const range = useStudio((s) => s.range);
    const view = useStudio((s) => s.view);
    const found = findClip(project, clipId);
    const track = found?.track ?? project.tracks.find(({ id }) => id === trackId);
    const low = layout === 'liggende';
    if (!track) return null;

    const button = (name: string, icon: ReactNode, run: (event: MouseEvent) => void) => (
        <button
            key={name}
            type="button"
            onClick={run}
            className={`pressable focus-ring flex min-w-0 flex-1 items-center justify-center rounded-rad text-[max(var(--minst,13px),0.8125rem)] font-bold text-blekk ${low ? 'gap-1.5' : 'flex-col'}`}
        >
            {icon}
            {name}
        </button>
    );
    const size = 'size-5 shrink-0';
    const time = view === 'tid';
    const marked = !found && time && range;
    return (
        <div
            role="toolbar"
            aria-label={found ? 'Klippet du har valgt' : 'Sporet du har valgt'}
            className={`flex shrink-0 border-t border-linje bg-side px-1 ${low ? 'h-11' : 'h-13'}`}
        >
            {(found || marked) && [
                found &&
                    !found.clip.audio &&
                    button('Bytt', <Blocks className={size} />, () => showPanel('klosser')),
                found && button('Endre', <SquarePen className={size} />, () => showPanel('klipp')),
                button('Kopi', <Copy className={size} />, duplicate),
                time && button('Del', <Scissors className={size} />, split),
                time && button('I ring', <Repeat className={size} />, loopSelection),
                button('Slett', <Trash2 className={size} />, remove),
                found &&
                    button('Mer', <Ellipsis className={size} />, (e) =>
                        clipMenu(e, track, found.clip, found.scene)
                    ),
            ]}
            {!found &&
                !marked && [
                    track.kind !== 'audio' &&
                        button('Klosser', <Blocks className={size} />, () => showPanel('klosser')),
                    track.kind !== 'audio' &&
                        button('Nytt klipp', <Plus className={size} />, () => emptyClip(track.id)),
                    button('Gi navn', <Pencil className={size} />, () => renameTrack(track)),
                    button('Kopi', <Copy className={size} />, () => duplicateTrack(track.id)),
                    button('Mer', <Ellipsis className={size} />, (e) =>
                        trackMenu(e, trackOf(track.id)!)
                    ),
                ]}
        </div>
    );
}
