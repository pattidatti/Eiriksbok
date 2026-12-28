import { create } from 'zustand';
import { addSound, copySound, dropSounds, loadIds } from './audioBank';
import { addTrack, touch, trackOf, type Target } from './actions';
import { getContext } from './engine';
import { DRUM_PLACE } from './instruments';
import { mapTrack, newId, readPads, type Pad, type Track } from './model';
import { DRUMS, findKit, KITS } from './sounds';
import { edit, get, say, set } from './store';

/* Egne trommesett. Hver tromme på et spor kan byttes ut, og hele settet kan lagres og brukes
   i andre prosjekter. Settene ligger i nettleseren på elevens maskin. */

export interface OwnKit {
    id: string;
    name: string;
    sound: string;
    pads: Record<number, Pad>;
}

const KEY = 'studio-trommesett';
const MAX_KITS = 60;
/** Foran navnet på egne sett i biblioteket. */
export const OWN = 'mitt-';

function read(): OwnKit[] {
    try {
        const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
        if (!Array.isArray(saved)) return [];
        return saved.slice(0, MAX_KITS).flatMap((kit): OwnKit[] => {
            if (typeof kit?.id !== 'string' || typeof kit.name !== 'string') return [];
            const sound = findKit(String(kit.sound)).id;
            return [{ id: kit.id, name: kit.name, sound, pads: readPads(kit.pads) ?? {} }];
        });
    } catch {
        return [];
    }
}

export const useOwnKits = create<{ kits: OwnKit[] }>(() => ({ kits: read() }));

function store(kits: OwnKit[]): boolean {
    try {
        localStorage.setItem(KEY, JSON.stringify(kits));
    } catch {
        return false;
    }
    useOwnKits.setState({ kits });
    return true;
}

export const findOwnKit = (id: string) =>
    useOwnKits.getState().kits.find((kit) => OWN + kit.id === id);

/** Trommene slik de er på sporet nå: byttet ut, eller fra settet. */
export const padOf = (track: Pick<Track, 'sound' | 'pads'>, drum: number): Pad =>
    track.pads?.[drum] ?? { kit: findKit(track.sound).id, drum, tune: 0, volume: 0.8, length: 1 };

/** Hvor trommen står, fra venstre til høyre. */
export const padPlace = (pad: Pad) => pad.pan ?? DRUM_PLACE[pad.drum] ?? 0;

/** Det trommen heter nå. En byttet tromme får navnet på lyden den fikk. */
export function padName(track: Track, drum: number): string {
    const pad = track.pads?.[drum];
    return pad ? (pad.sample?.name ?? DRUMS[pad.drum]) : DRUMS[drum];
}

export function setPad(track: Track, drum: number, part: Partial<Pad>, key = ''): void {
    edit(
        (p) =>
            mapTrack(p, track.id, (t) => ({
                ...t,
                pads: { ...t.pads, [drum]: { ...padOf(t, drum), ...part } },
            })),
        key && `${key}${drum}${track.id}`
    );
    hear(track.id, drum);
}

/** Spiller trommen etter at endringen er på plass. */
function hear(trackId: string, drum: number) {
    window.setTimeout(() => {
        const track = trackOf(trackId);
        // Går låta, høres endringen der. Et ekstra slag oppå ville bare gjort lyden hul.
        if (get().mode !== 'stopp') return;
        if (track && !document.querySelector('input:active')) touch(track, drum, 0.9);
    });
}

export function resetPad(track: Track, drum: number): void {
    edit((p) =>
        mapTrack(p, track.id, (t) => {
            const pads = { ...t.pads };
            delete pads[drum];
            return { ...t, pads: Object.keys(pads).length > 0 ? pads : undefined };
        })
    );
    hear(track.id, drum);
}

/** Samme tromme fra det neste settet i lista. */
export function nextKit(track: Track, drum: number, by: number): void {
    const pad = padOf(track, drum);
    const at = KITS.findIndex(({ id }) => id === pad.kit);
    const { id } = KITS[(at + by + KITS.length) % KITS.length];
    setPad(track, drum, { kit: id, sample: undefined });
}

/** Hver tromme fra et tilfeldig sett. */
export function shufflePads(track: Track): void {
    const pick = () => KITS[Math.floor(Math.random() * KITS.length)].id;
    // Lukket og åpen hi-hat er samme instrument, så de hører sammen.
    const hat = pick();
    const pads = Object.fromEntries(
        DRUMS.map((_, drum): [number, Pad] => [
            drum,
            {
                kit: drum === 4 || drum === 5 ? hat : pick(),
                drum,
                tune: Math.round(Math.random() * 6 - 3),
                volume: 0.8,
                length: 1,
            },
        ])
    );
    edit((p) => mapTrack(p, track.id, (t) => ({ ...t, pads })));
}

const MAX_PAD_MB = 10;

export async function padFromFile(track: Track, drum: number, file: File): Promise<void> {
    const { project } = get();
    if (!project) return;
    if (file.size > MAX_PAD_MB * 1_000_000) {
        return say(`Lydfila er for stor. En trommelyd kan være på ${MAX_PAD_MB} MB.`);
    }
    try {
        const buffer = await getContext().decodeAudioData(await file.arrayBuffer());
        const { id, saved } = await addSound(project.id, buffer);
        if (!saved) say('Lyden er her, men maskinen er full. Last ned prosjektfila.');
        const name = file.name.replace(/\.[^.]+$/, '').slice(0, 30) || 'Egen lyd';
        setPad(track, drum, { sample: { id, offset: 0, name } });
    } catch {
        say('Denne fila kan ikke åpnes. Prøv en MP3- eller WAV-fil.');
    }
}

/** Kopierer elevens egne lyder i settet, så settet virker selv om prosjektet slettes. */
async function copyPads(pads: Record<number, Pad>, home: string) {
    const out: Record<number, Pad> = {};
    for (const [drum, pad] of Object.entries(pads)) {
        const id = pad.sample && (await copySound(pad.sample.id, home));
        out[Number(drum)] = pad.sample
            ? { ...pad, sample: id ? { ...pad.sample, id } : undefined }
            : pad;
    }
    return out;
}

export function saveKit(track: Track): void {
    if (useOwnKits.getState().kits.length >= MAX_KITS) {
        return say(`Du kan ha ${MAX_KITS} egne sett. Slett et av dem først.`);
    }
    const save = async (name: string) => {
        const id = newId();
        const pads = await copyPads(track.pads ?? {}, OWN + id);
        const kit = { id, name, sound: findKit(track.sound).id, pads };
        if (!store([...useOwnKits.getState().kits, kit])) {
            return say('Settet kunne ikke lagres på denne maskinen.');
        }
        say(`${name} ligger under Sett i biblioteket.`);
    };
    set({
        renaming: {
            title: 'Hva skal settet hete?',
            name: 'Mitt trommesett',
            save: (name) => void save(name.trim() || 'Mitt trommesett'),
        },
    });
}

export function deleteKit(id: string): void {
    const kit = findOwnKit(id);
    if (!kit || !window.confirm(`Slette trommesettet «${kit.name}»?`)) return;
    const before = useOwnKits.getState().kits;
    store(before.filter((k) => k !== kit));
    void dropSounds(OWN + kit.id);
    say(`${kit.name} er slettet. Spor som bruker det, beholder lyden.`);
}

/** Henter lydene i et eget sett, så det kan prøves i biblioteket. */
export const readyKit = (kit: OwnKit) =>
    loadIds(Object.values(kit.pads).flatMap(({ sample }) => (sample ? [sample.id] : [])));

export async function loadOwnKit(id: string, target?: Target): Promise<void> {
    const kit = findOwnKit(id);
    const { project } = get();
    if (!kit || !project) return;
    await readyKit(kit);
    const pads = await copyPads(kit.pads, project.id);
    let track = trackOf(target?.trackId ?? get().trackId);
    if (track?.kind !== 'drums') {
        const before = project.tracks.length;
        addTrack('drums', kit.sound);
        track = trackOf(get().trackId);
        if (!track || get().project?.tracks.length === before) return;
    }
    const home = track.id;
    edit((p) =>
        mapTrack(p, home, (t) => ({ ...t, sound: kit.sound, pads, name: kit.name.slice(0, 40) }))
    );
    set({ trackId: home });
}
