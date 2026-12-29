import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Dices, Library, Play, Square } from 'lucide-react';
import { launchScene, stop, trackOf } from '../actions';
import { isRunning, liveTracks } from '../engine';
import { TRACK_COLORS, type Project } from '../model';
import { SmallButton } from '../parts';
import { onPulse } from '../pulse';
import { useLayoutKind } from '../screen';
import { set, useStudio, type ShelfId } from '../store';
import { findInstrument } from '../sounds';
import {
    type Block,
    type Role,
    relatives,
    blocksFor,
    findBlock,
    plainId,
    roleColor,
    ROLES,
    roleOf,
    STYLES,
} from './blocks';
import { BlockCard } from './BlockCard';
import {
    chooseRole,
    clipHere,
    genreOf,
    placeBlock,
    progressionNames,
    roleNow,
    rollBlock,
    rollScene,
    rollSong,
    setProgression,
    toggleFill,
    useBlocks,
    wearSound,
} from './place';

const SELECT =
    'focus-ring h-9 min-w-0 rounded-lg border-2 border-linje bg-side px-1.5 text-under font-bold text-blekk pointer-coarse:h-11';

/** Hylla i biblioteket som har mer av det samme. */
const SHELF: Record<Role, ShelfId> = {
    trommer: 'beats',
    perk: 'beats',
    bass: 'bass',
    akkorder: 'akkorder',
    melodi: 'melodi',
    pynt: 'melodi',
};

/** Høres klippet nå? Ser etter noen ganger i sekundet. */
function useHeard(trackId: string | undefined, clipId: string | undefined): boolean {
    const [heard, setHeard] = useState(false);
    useEffect(() => {
        const look = () =>
            setHeard(
                Boolean(trackId && clipId) &&
                    isRunning() &&
                    liveTracks().get(trackId!)?.now?.clipId === clipId
            );
        look();
        return onPulse(look);
    }, [trackId, clipId]);
    return heard;
}

/** Bygg med klosser: velg en rute, og trykk deg fram til noe som låter bra. */
export function BlockPanel({ project }: { project: Project }) {
    const trackId = useStudio((s) => s.trackId);
    const clipId = useStudio((s) => s.clipId);
    const scene = useStudio((s) => s.scene);
    const view = useStudio((s) => s.view);
    const mode = useStudio((s) => s.mode);
    const progression = useStudio((s) => s.progression);
    const { genre: chosen, wanted, fill } = useBlocks();
    const layout = useLayoutKind();
    const list = useRef<HTMLDivElement>(null);

    const wide = layout === 'bred';
    const mobile = layout === 'mobil';
    const genre = genreOf(project, chosen);
    const picked = project.tracks.find(({ id }) => id === trackId);
    const role = roleNow(wanted, trackId, picked);
    // Velger eleven en rolle låta ikke har, er det ikke noe spor å vise fram ennå.
    const track = roleOf(picked) === role ? picked : undefined;
    const clip = clipHere(project, track, clipId);
    const current = plainId(clip?.kloss);
    const heard = useHeard(track?.id, clip?.id);
    const blocks = blocksFor(genre, role);
    const block = findBlock(current);
    const otherSound =
        track && block && role !== 'pynt' && block.kind === 'synth' && block.sound !== track.sound
            ? block
            : null;

    useEffect(() => {
        const card = current && list.current?.querySelector(`[data-kloss="${current}"]`);
        if (card) card.scrollIntoView({ block: 'nearest' });
    }, [current]);

    const row = project.scenes[scene] || `Rad ${scene + 1}`;
    const changeRow = (by: number) => {
        const next = scene + by;
        set({ scene: next, clipId: trackOf(trackId)?.slots[next]?.id ?? null });
    };

    const style = (
        <Field name="Stil" wide={wide}>
            <select
                aria-label="Stil"
                value={genre}
                onChange={(e) => useBlocks.setState({ genre: e.target.value })}
                className={`${SELECT} flex-1`}
            >
                {STYLES.map(({ id, name }) => (
                    <option key={id} value={id}>
                        {name}
                    </option>
                ))}
            </select>
        </Field>
    );
    const chords = (
        <Field name="Akkorder" wide={wide}>
            <select
                aria-label="Akkorder i hele låta"
                title="Alle klossene følger akkordene"
                value={progression}
                onChange={(e) => setProgression(e.target.value)}
                className={`${SELECT} flex-1`}
            >
                {progressionNames(project.key).map(({ id, name }) => (
                    <option key={id} value={id}>
                        {name}
                    </option>
                ))}
            </select>
        </Field>
    );
    const dice = (
        <>
            {view === 'rute' && (
                <SmallButton onClick={rollScene} title="Bytt alle klossene i raden">
                    <Dices className="size-4" /> Ny rad
                </SmallButton>
            )}
            <SmallButton onClick={rollSong} title="Lag en helt ny låt i denne stilen">
                <Dices className="size-4" /> Ny låt
            </SmallButton>
        </>
    );
    const tabs = (
        <div role="tablist" aria-label="Hva slags kloss" className="flex min-w-0 gap-1">
            {ROLES.map(({ id, name }) => {
                const on = id === role;
                const home = project.tracks.find((t) => roleOf(t) === id);
                return (
                    <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={on}
                        onClick={() => chooseRole(id)}
                        className={`focus-ring flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-under font-bold whitespace-nowrap pointer-coarse:h-11 ${on ? 'bg-blekk text-white' : 'text-blekk hover:bg-valgt'}`}
                    >
                        <span
                            className={`size-3 rounded-full ${home ? TRACK_COLORS[home.color] : 'border-2 border-slate-400'}`}
                        />
                        {name}
                    </button>
                );
            })}
        </div>
    );
    const tools = (
        <>
            <SmallButton onClick={rollBlock} title="Prøv en tilfeldig kloss i denne ruta">
                <Dices className="size-4" /> Prøv en
            </SmallButton>
            {role === 'trommer' && (
                <SmallButton
                    on={fill}
                    onClick={toggleFill}
                    title="Trommene leder inn i neste del i den siste takten"
                >
                    Fyll på slutten
                </SmallButton>
            )}
            {otherSound && (
                <SmallButton
                    onClick={() => wearSound(track!, otherSound)}
                    title="Sporet beholder lyden sin til du bytter"
                >
                    Bytt til lyden {findInstrument(otherSound.sound).name}
                </SmallButton>
            )}
        </>
    );
    const card = (b: Block) => (
        <BlockCard
            key={b.id}
            block={b}
            keyId={project.key}
            progression={progression}
            color={track?.color ?? roleColor(role)}
            on={b.id === current}
            live={b.id === current && heard}
            onPick={placeBlock}
        />
    );
    const cards = (
        <div
            ref={list}
            data-klosser
            className="grid min-h-0 flex-1 auto-rows-min grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-2 overflow-y-auto overscroll-contain p-2 pt-1"
        >
            {blocks.map(card)}
            {role !== 'pynt' &&
                relatives(genre).map((style) => [
                    <h3
                        key={style.id}
                        className="col-span-full pt-1 text-[max(var(--minst,13px),0.8125rem)] font-extrabold text-dempet"
                    >
                        Passer også: {style.name}
                    </h3>,
                    ...blocksFor(style.id, role).map(card),
                ])}
        </div>
    );

    if (wide) {
        return (
            <div className="flex min-h-0 flex-1">
                <div className="flex w-52 shrink-0 flex-col gap-2 overflow-y-auto border-r border-linje bg-band p-2.5">
                    {style}
                    {chords}
                    <div className="flex flex-wrap gap-1.5 *:flex-1 *:justify-center *:bg-side">
                        {dice}
                    </div>
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1 px-2 py-1.5">
                        {tabs}
                        {tools}
                        {!otherSound && (
                            <span className="ml-auto truncate text-[max(var(--minst,13px),0.8125rem)] text-dempet">
                                {view === 'rute' ? `${row}. ` : ''}Pil til siden blar
                            </span>
                        )}
                    </div>
                    {cards}
                </div>
            </div>
        );
    }
    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 items-center gap-1.5 px-2 pt-1.5">
                {mobile && view === 'rute' && (
                    <span className="flex min-w-0 flex-1 items-center rounded-full bg-pille">
                        <Step
                            name="Forrige rad"
                            disabled={scene === 0}
                            onClick={() => changeRow(-1)}
                        >
                            <ChevronLeft className="size-5" />
                        </Step>
                        <span className="min-w-0 flex-1 truncate text-center text-under font-bold">
                            {row}
                        </span>
                        <Step
                            name="Neste rad"
                            disabled={scene === project.scenes.length - 1}
                            onClick={() => changeRow(1)}
                        >
                            <ChevronRight className="size-5" />
                        </Step>
                    </span>
                )}
                {mobile && view === 'rute' && (
                    <button
                        type="button"
                        aria-label={mode === 'stopp' ? `Hør hele raden ${row}` : 'Stopp'}
                        onClick={() => (mode === 'stopp' ? launchScene(scene) : stop())}
                        className="pressable focus-ring grid size-11 shrink-0 place-items-center rounded-full bg-blekk text-white"
                    >
                        {mode === 'stopp' ? (
                            <Play className="size-5 fill-current" />
                        ) : (
                            <Square className="size-4 fill-current" />
                        )}
                    </button>
                )}
                {style}
                {!mobile && chords}
            </div>
            {/* Seks roller får ikke plass i bredden på en mobil. Raden kan dras sidelengs. */}
            <div className="shrink-0 overflow-x-auto px-2 py-1.5">{tabs}</div>
            {cards}
            <div className="flex shrink-0 gap-1.5 overflow-x-auto border-t border-linje bg-band px-2 py-1.5">
                {tools}
                {dice}
                {mobile && <div className="flex w-44 shrink-0">{chords}</div>}
                <SmallButton
                    onClick={() =>
                        set({
                            aim: track && { trackId: track.id, scene },
                            browser: true,
                            shelf: SHELF[role],
                            panel: null,
                        })
                    }
                >
                    <Library className="size-4" /> Bibliotek
                </SmallButton>
            </div>
        </div>
    );
}

function Field({ name, wide, children }: { name: string; wide: boolean; children: ReactNode }) {
    return (
        <label className={`flex min-w-0 ${wide ? 'flex-col' : 'flex-1 items-center'}`}>
            <span
                className={
                    wide
                        ? 'text-[max(var(--minst,13px),0.8125rem)] font-bold text-blekk'
                        : 'sr-only'
                }
            >
                {name}
            </span>
            {children}
        </label>
    );
}

interface StepProps {
    name: string;
    disabled: boolean;
    onClick: () => void;
    children: ReactNode;
}
const Step = ({ name, disabled, onClick, children }: StepProps) => (
    <button
        type="button"
        aria-label={name}
        disabled={disabled}
        onClick={onClick}
        className="pressable focus-ring grid size-11 shrink-0 place-items-center rounded-full disabled:opacity-30"
    >
        {children}
    </button>
);
