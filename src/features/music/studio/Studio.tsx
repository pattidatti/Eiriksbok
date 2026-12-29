import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { ChevronDown, ChevronUp, Search, Target } from 'lucide-react';
import { stop } from './actions';
import { BlockPanel } from './blocks/BlockPanel';
import { resetBlocks } from './blocks/place';
import { Browser } from './Browser';
import { ClipPanel } from './ClipPanel';
import { DeviceView } from './DeviceView';
import { ExportDialog, HelpDialog, RenameDialog } from './Dialogs';
import { stopPlayback, patchOf } from './engine';
import { ArrangeDialog } from './ArrangeDialog';
import { MissionDialog, MissionStrip, TaskStrip } from './MissionStrip';
import { Finder } from './Finder';
import { FollowDialog } from './FollowDialog';
import { EffectPicker } from './EffectPicker';
import { drag } from './hooks';
import { allUp, disconnectMidi, keyUp } from './keyboard';
import { KeysPanel } from './KeysPanel';
import { Menu } from './Menu';
import { clamp, findClip, MASTER, type Project } from './model';
import { MobileBar } from './MobileBar';
import { MobileNav, SelectionBar, type Pane } from './MobileNav';
import { useBackCloses, useLayoutKind, type Layout } from './screen';
import { PrismeWindow } from './prisme/PrismeWindow';
import { SessionView } from './SessionView';
import { onShortcut } from './shortcuts';
import { resizePart, useRootScale, useSizes } from './size';
import { get, saveNow, set, useStudio, type PanelId } from './store';
import { useStudioTheme } from './theme';
import { Timeline } from './Timeline';
import { useTip } from './hints';
import { Tips } from './Tips';
import { TopBar } from './TopBar';
import { useFingers } from './touch';

const PANELS: { id: PanelId; label: string }[] = [
    { id: 'klosser', label: 'Klosser' },
    { id: 'klipp', label: 'Klipp' },
    { id: 'enheter', label: 'Lyd og effekter' },
    { id: 'tangenter', label: 'Tangenter' },
];

/** Så høyt må feltet nederst være for at innholdet skal få plass. */
const LOWEST = { synth: 280, vanlig: 214 };

export function Studio({ project, onClose }: { project: Project; onClose: () => void }) {
    const panel = useStudio((s) => s.panel);
    const height = useStudio((s) => s.panelHeight);
    const trackId = useStudio((s) => s.trackId);
    const chosen = project.tracks.find(({ id }) => id === trackId);
    const synth = chosen !== undefined && patchOf(chosen) !== null;
    const view = useStudio((s) => s.view);
    const browser = useStudio((s) => s.browser);
    const message = useStudio((s) => s.message);
    const tip = useTip(project);
    const menu = useStudio((s) => s.menu);
    const mission = useStudio((s) => s.mission !== null);
    const sheet = useStudio((s) => s.sheet);
    const picker = useStudio((s) => s.picker);
    const renaming = useStudio((s) => s.renaming);
    const clipId = useStudio((s) => s.clipId);
    const layout = useLayoutKind();
    const compact = layout !== 'bred';
    const root = useRef<HTMLDivElement>(null);
    useFingers(root);
    useStudioTheme();
    useRootScale();
    const { scale, devices } = useSizes();
    // Oppsettet byttes når en Fold åpnes. Da forsvinner tangentene fingrene lå på.
    useEffect(() => allUp, [layout]);
    const [dialog, setDialog] = useState<'ned' | 'hjelp' | null>(null);

    useEffect(() => resetBlocks, []);
    useEffect(() => {
        const up = (e: KeyboardEvent) => keyUp(e.code);
        const hide = () => document.hidden && void saveNow();
        const help = () => setDialog('hjelp');
        window.addEventListener('keydown', onShortcut);
        window.addEventListener('keyup', up);
        window.addEventListener('blur', allUp);
        window.addEventListener('studio-hjelp', help);
        document.addEventListener('visibilitychange', hide);
        return () => {
            window.removeEventListener('keydown', onShortcut);
            window.removeEventListener('keyup', up);
            window.removeEventListener('blur', allUp);
            window.removeEventListener('studio-hjelp', help);
            document.removeEventListener('visibilitychange', hide);
            allUp();
            disconnectMidi();
            stop();
            stopPlayback(get().project);
            void saveNow();
        };
    }, []);
    // En tangent som holdes mens eleven bytter spor, skal ikke bli hengende.
    useEffect(() => allUp, [trackId]);

    const lowest = (panel === 'enheter' && synth ? LOWEST.synth : LOWEST.vanlig) * scale;
    // Klippene får den høyden eleven har dratt fram. De andre er minst så høye som innholdet.
    const shown =
        panel === 'klipp' || panel === 'klosser'
            ? Math.min(height, window.innerHeight - 190 * scale)
            : Math.max(lowest, devices * scale);
    const strip = 36 * scale;
    const resize = (event: PointerEvent) => {
        const start = shown;
        drag(event, (_, dy) => {
            const size = clamp(start - dy, 180, window.innerHeight - 190 * scale);
            if (panel === 'klipp' || panel === 'klosser') set({ panelHeight: size });
            else resizePart('devices', size);
        });
    };
    const name =
        panel === 'klipp'
            ? findClip(project, clipId)?.clip.name
            : trackId === MASTER
              ? 'Hele låta'
              : project.tracks.find(({ id }) => id === trackId)?.name;

    const leave = () => {
        // Et opptak som går, skal legges i låta før eleven kan gå ut.
        if (get().mode === 'opptak') stop();
        else onClose();
    };
    const strips = (
        <>
            <MissionStrip project={project} />
            <TaskStrip project={project} />
        </>
    );
    const song =
        view === 'rute' ? (
            <>
                <SessionView project={project} />
                {strips}
                {!mission && <Tips project={project} />}
            </>
        ) : (
            <>
                <Timeline project={project} />
                {strips}
            </>
        );
    const bar = {
        project,
        onClose: leave,
        onExport: () => setDialog('ned'),
        onHelp: () => setDialog('hjelp'),
    };

    return (
        <div
            data-egne-taster
            ref={root}
            // Etter et museklikk skal mellomrom styre låta, ikke knappen som ble trykket.
            onClick={(e) => {
                if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur();
            }}
            onPointerUp={(e) => {
                if (e.target instanceof HTMLInputElement && e.target.type === 'range') {
                    e.target.blur();
                }
            }}
            onChange={(e) => {
                if (e.target instanceof HTMLSelectElement) e.target.blur();
            }}
            className="fixed inset-0 z-40 flex touch-pan-x touch-pan-y flex-col bg-side text-blekk select-none pointer-coarse:[&_input]:text-base pointer-coarse:[&_select]:text-base"
        >
            <h1 className="sr-only">Studio: {project.title || 'uten navn'}</h1>
            {compact ? (
                <SmallStudio
                    project={project}
                    layout={layout}
                    song={song}
                    bar={<MobileBar {...bar} layout={layout} />}
                />
            ) : (
                <>
                    <TopBar {...bar} />
                    <div className="relative flex min-h-0 flex-1">
                        <PrismeWindow project={project} />
                        {browser && <Browser project={project} />}
                        <div className="flex min-w-0 flex-1 flex-col">
                            <main
                                onPointerDownCapture={() => set({ focus: 'hoved' })}
                                className="flex min-h-0 flex-1 flex-col"
                            >
                                {song}
                            </main>
                            <section
                                aria-label="Verktøy"
                                onPointerDownCapture={() => set({ focus: 'panel' })}
                                className="relative flex shrink-0 flex-col border-t-2 studio-kant bg-side"
                                style={{ height: panel ? shown + strip : strip }}
                            >
                                {panel && (
                                    <span
                                        title="Dra for å endre høyden"
                                        onPointerDown={resize}
                                        className="absolute inset-x-0 -top-1 z-30 h-1.5 cursor-ns-resize touch-none transition-colors hover:bg-aksent/60"
                                    />
                                )}
                                <div className="flex h-9 shrink-0 items-center gap-1 border-b border-linje bg-band px-2">
                                    {PANELS.map(({ id, label }) => (
                                        <button
                                            key={id}
                                            type="button"
                                            aria-pressed={panel === id}
                                            onClick={() => set({ panel: panel === id ? null : id })}
                                            className={`focus-ring h-7 shrink-0 rounded-full px-3.5 text-under font-bold whitespace-nowrap ${panel === id ? 'bg-blekk text-white' : 'text-blekk hover:bg-valgt'}`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                    {panel && name && (
                                        <span className="ml-3 truncate text-under font-bold text-dempet">
                                            {name}
                                        </span>
                                    )}
                                    <button
                                        type="button"
                                        title="Skriv hva du vil gjøre (Ctrl + K)"
                                        onClick={() => set({ sheet: { id: 'finn' } })}
                                        className="focus-ring ml-auto flex h-7 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-under font-bold text-blekk hover:bg-valgt"
                                    >
                                        <Search className="size-4" /> Finn alt
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => set({ sheet: { id: 'oppdrag' } })}
                                        className="focus-ring flex h-7 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-under font-bold text-blekk hover:bg-valgt"
                                    >
                                        <Target className="size-4" /> Oppdrag
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={panel ? 'Skjul verktøyene' : 'Vis verktøyene'}
                                        onClick={() => set({ panel: panel ? null : 'klosser' })}
                                        className="focus-ring grid size-7 place-items-center rounded-full text-blekk hover:bg-valgt"
                                    >
                                        {panel ? (
                                            <ChevronDown className="size-5" />
                                        ) : (
                                            <ChevronUp className="size-5" />
                                        )}
                                    </button>
                                </div>
                                {panel === 'klosser' && <BlockPanel project={project} />}
                                {panel === 'klipp' && <ClipPanel project={project} />}
                                {panel === 'enheter' && <DeviceView project={project} />}
                                {panel === 'tangenter' && <KeysPanel project={project} />}
                            </section>
                        </div>
                    </div>
                </>
            )}
            {message && (mission || !tip) && (
                <p
                    role="alert"
                    className={`pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 studio-topp px-6 py-3 text-center shadow-lg ${compact ? 'bottom-32 w-max max-w-[92%] rounded-rad' : panel ? 'top-14 rounded-full' : 'bottom-12 rounded-full'}`}
                >
                    {message}
                </p>
            )}
            {sheet?.id === 'form' && <ArrangeDialog project={project} />}
            {sheet?.id === 'oppdrag' && <MissionDialog />}
            {sheet?.id === 'finn' && <Finder project={project} />}
            {sheet?.id === 'etter' && <FollowDialog project={project} at={sheet} />}
            {menu && <Menu {...menu} />}
            {picker && (
                <EffectPicker
                    key={`${picker.owner}/${picker.replace}/${picker.index}`}
                    project={project}
                    at={picker}
                />
            )}
            {renaming && <RenameDialog {...renaming} />}
            {dialog === 'ned' && <ExportDialog project={project} onClose={() => setDialog(null)} />}
            {dialog === 'hjelp' && <HelpDialog onClose={() => setDialog(null)} />}
        </div>
    );
}

interface SmallStudioProps {
    project: Project;
    layout: Layout;
    song: ReactNode;
    bar: ReactNode;
}

/** Mobil viser låta eller ett felt. En åpen Fold viser låta øverst og feltet under. */
function SmallStudio({ project, layout, song, bar }: SmallStudioProps) {
    const panel = useStudio((s) => s.panel);
    const browser = useStudio((s) => s.browser);
    const pane: Pane = browser ? 'bibliotek' : panel;
    const fold = layout === 'fold';
    const [share, setShare] = useState(0.52);
    const area = useRef<HTMLDivElement>(null);
    useBackCloses(pane !== null, () => set({ browser: false, panel: null, aim: null }));

    const resize = (event: PointerEvent) => {
        const whole = area.current!.clientHeight;
        drag(event, (_, dy) => setShare(clamp(share - dy / whole, 0.3, 0.75)));
    };
    const nav = <MobileNav layout={layout} pane={pane} />;
    return (
        <>
            {bar}
            <div className="relative flex min-h-0 flex-1">
                <PrismeWindow project={project} />
                {layout === 'liggende' && nav}
                <div ref={area} className="flex min-w-0 flex-1 flex-col">
                    {(fold || !pane) && (
                        <>
                            <main
                                onPointerDownCapture={() => set({ focus: 'hoved' })}
                                className="flex min-h-0 flex-1 flex-col"
                            >
                                {song}
                            </main>
                            <SelectionBar project={project} layout={layout} />
                        </>
                    )}
                    {pane && (
                        <section
                            aria-label="Verktøy"
                            onPointerDownCapture={() => set({ focus: 'panel' })}
                            className={`flex min-h-0 flex-col bg-side ${fold ? 'shrink-0' : 'flex-1'}`}
                            style={fold ? { height: `${share * 100}%` } : undefined}
                        >
                            {fold && (
                                <span
                                    onPointerDown={resize}
                                    className="grid h-6 shrink-0 cursor-ns-resize touch-none place-items-center border-t-2 studio-kant bg-band"
                                >
                                    <span className="h-1.5 w-14 rounded-full bg-slate-400" />
                                </span>
                            )}
                            {pane === 'bibliotek' && <Browser project={project} />}
                            {pane === 'klosser' && <BlockPanel project={project} />}
                            {pane === 'klipp' && <ClipPanel project={project} />}
                            {pane === 'enheter' && <DeviceView project={project} />}
                            {pane === 'tangenter' && <KeysPanel project={project} />}
                        </section>
                    )}
                </div>
            </div>
            {layout !== 'liggende' && nav}
        </>
    );
}
