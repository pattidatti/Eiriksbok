import { create } from 'zustand';
import { findKey } from '../latverksted/theory';
import { energyOf } from './arrange';
import { roleOf, type Role } from './blocks/blocks';
import { songOfBlocks } from './blocks/song';
import { eqHertz } from './devices';
import {
    allClips,
    newProject,
    newTrack,
    projectEnd,
    scaleOf,
    type Clip,
    type Project,
    type Track,
} from './model';
import { chordsIn } from './noteTools';
import { get, say, set } from './store';

/* Korte oppdrag som lærer bort ett grep om gangen. Studio ser selv når hvert steg er gjort. */

export interface Step {
    /** Det som står på lista. */
    text: string;
    /** Hvordan eleven får det til. */
    how: string;
    done: (project: Project) => boolean;
}
export interface Mission {
    id: string;
    group: 'Rytme' | 'Toner' | 'Miks' | 'Form';
    name: string;
    text: string;
    /** Det eleven sitter igjen med. */
    learned: string;
    steps: Step[];
    /** En låt der oppdraget ikke er løst ennå. */
    start: () => Project;
}

/* --- Det stegene ser etter -------------------------------------------------------- */

const [KICK, SNARE, CLAP, HAT] = [0, 1, 2, 4];
const drumTracks = (p: Project) => p.tracks.filter((t) => t.kind === 'drums');
const withRole = (p: Project, ...roles: Role[]) =>
    p.tracks.filter((t) => roles.includes(roleOf(t) ?? 'pynt'));
const someClip = (tracks: Track[], test: (clip: Clip) => boolean) =>
    tracks.some((t) => allClips(t).some((c) => !c.off && !c.audio && test(c)));
const near = (a: number, b: number) => Math.abs(a - b) < 0.15;
const hits = (clip: Clip, drums: number[], beat: number) =>
    clip.notes.some((n) => drums.includes(n.pitch) && near(n.at, beat));

/** Rytmen i én takt av klippet, som plasser i sekstendedeler. */
const rhythm = (clip: Clip, bar: number) =>
    clip.notes
        .filter((n) => n.at >= bar * 4 - 0.1 && n.at < bar * 4 + 3.9)
        .map((n) => Math.round((n.at - bar * 4) * 4))
        .sort((a, b) => a - b);

/** Om bassen treffer sammen med basstromma i en av radene. */
const bassMeetsKick = (p: Project, share: number) =>
    p.scenes.some((_, row) => {
        const kicks = drumTracks(p)
            .flatMap((t) => (t.slots[row] ? [t.slots[row]] : []))
            .flatMap((c) => c.notes.filter((n) => n.pitch === KICK).map((n) => n.at % 4));
        const bass = withRole(p, 'bass').flatMap((t) => t.slots[row]?.notes ?? []);
        const met = bass.filter((n) => kicks.some((k) => near(k, n.at % 4)));
        return kicks.length > 0 && bass.length >= 3 && met.length / bass.length >= share;
    });

const cutsBottom = (t: Track) =>
    t.devices.some(
        (d) =>
            d.on &&
            ((d.type === 'eq8' && eqHertz(d.values['kutt.f'] ?? 0) >= 90) ||
                (d.type === 'filter' && d.values.type === 1 && d.values.frekvens > 0.15))
    );
const pumps = (t: Track) =>
    t.devices.some((d) => d.on && d.type === 'pump' && d.values.mengde >= 0.35);
const rows = (p: Project) =>
    p.scenes.map((_, i) => i).filter((i) => p.tracks.some((t) => t.slots[i]));
const levels = (p: Project) => rows(p).map((scene) => energyOf(p, { scene, out: [] }));
const moved = (curves: Track['curves'] | undefined) =>
    Object.values(curves ?? {}).some(
        (points) =>
            Math.max(...points.map((c) => c.v)) - Math.min(...points.map((c) => c.v)) >= 0.25
    );

/* --- Låtene oppdragene starter i -------------------------------------------------- */

const blank = (name: string): Project => ({
    ...newProject(name),
    tracks: [newTrack('drums', 'Trommer', 'band', 0), newTrack('synth', 'Piano', 'piano', 1)],
});
/** En låt i en stil, der noe er tatt bort så eleven kan legge det til selv. */
const without = (style: string, name: string, change: (track: Track) => Track | null): Project => {
    const song = songOfBlocks(style);
    return { ...song, title: name, tracks: song.tracks.flatMap((t) => change(t) ?? []) };
};

export const MISSIONS: Mission[] = [
    {
        id: 'beat',
        group: 'Rytme',
        name: 'Din første beat',
        text: 'Lag trommene som ligger under nesten all pop.',
        learned:
            'Basstromme på 1 og 3, skarptromme på 2 og 4. Den rytmen kan du legge under det meste.',
        steps: [
            {
                text: 'Basstromme på 1 og 3',
                how: 'Dobbeltklikk i en tom rute på trommesporet. Sett basstromma på slag 1 og slag 3.',
                done: (p) =>
                    someClip(drumTracks(p), (c) => hits(c, [KICK], 0) && hits(c, [KICK], 2)),
            },
            {
                text: 'Skarptromme på 2 og 4',
                how: 'Sett skarptromma eller klappet på slag 2 og 4.',
                done: (p) =>
                    someClip(
                        drumTracks(p),
                        (c) => hits(c, [SNARE, CLAP], 1) && hits(c, [SNARE, CLAP], 3)
                    ),
            },
            {
                text: 'Åtte slag på hi-haten',
                how: 'Dra bortover på raden til hi-haten, og fyll annenhver rute gjennom hele takta.',
                done: (p) =>
                    someClip(
                        drumTracks(p),
                        (c) => c.notes.filter((n) => n.pitch === HAT && n.at < 4).length >= 8
                    ),
            },
        ],
        start: () => blank('Din første beat'),
    },
    {
        id: 'levende',
        group: 'Rytme',
        name: 'Få trommene til å leve',
        text: 'En rytme der alle slag er like, høres ut som en maskin. Gjør noe med det.',
        learned: 'Små forskjeller i styrke og tid er det som får en rytme til å svinge.',
        steps: [
            {
                text: 'Fire svake slag',
                how: 'Åpne trommeklippet, velg «Svakt», og sett inn fire slag.',
                done: (p) =>
                    someClip(drumTracks(p), (c) => c.notes.filter((n) => n.vel < 0.6).length >= 4),
            },
            {
                text: 'Et slag som bare kommer noen ganger',
                how: 'Velg «Sjanse» og trykk på et slag. Tallet viser hvor ofte det kommer.',
                done: (p) =>
                    someClip(drumTracks(p), (c) =>
                        c.notes.some((n) => n.chance !== undefined && n.chance < 1)
                    ),
            },
            {
                text: 'En groove på klippet',
                how: 'Bytt «Rett rytme» til venstre i klippet, for eksempel til «Swing».',
                done: (p) => someClip(drumTracks(p), (c) => c.groove !== undefined),
            },
        ],
        start: () =>
            without('hiphop', 'Få trommene til å leve', (t) => ({
                ...t,
                slots: t.slots.map(
                    (c) =>
                        c && {
                            ...c,
                            kloss: t.kind === 'drums' ? undefined : c.kloss,
                            notes: c.notes.map((n) =>
                                t.kind === 'drums' ? { ...n, vel: 0.85 } : n
                            ),
                        }
                ),
            })),
    },
    {
        id: 'bass',
        group: 'Rytme',
        name: 'Bass og basstromme',
        text: 'Når bassen og basstromma treffer samtidig, blir låta tung.',
        learned: 'Bass og basstromme er et lag. Treffer de sammen, kjennes låta i magen.',
        steps: [
            {
                text: 'Minst tre basstoner',
                how: 'Åpne et tomt klipp på bassporet og tegn inn tonene.',
                done: (p) => someClip(withRole(p, 'bass'), (c) => c.notes.length >= 3),
            },
            {
                text: 'Halvparten treffer basstromma',
                how: 'Se hvor basstromma slår i trommeklippet i samme rad. Flytt basstonene dit.',
                done: (p) => bassMeetsKick(p, 0.5),
            },
        ],
        start: () =>
            without('pop', 'Bass og basstromme', (t) =>
                roleOf(t) === 'bass' ? { ...t, slots: t.slots.map(() => null) } : t
            ),
    },
    {
        id: 'akkorder',
        group: 'Toner',
        name: 'Fire akkorder',
        text: 'Mange kjente låter bruker bare fire akkorder hele veien.',
        learned: 'Akkorder fra samme toneart passer sammen, samme hvilken rekkefølge du velger.',
        steps: [
            {
                text: 'Et klipp med minst tre ulike akkorder',
                how: 'Åpne klippet på pianoet, trykk «Verktøy», og velg «Akkorder». Eller tegn dem selv.',
                done: (p) =>
                    someClip(
                        p.tracks.filter((t) => t.kind === 'synth'),
                        (c) =>
                            new Set(
                                chordsIn(c.notes)
                                    .filter((g) => g.length >= 3)
                                    .map((g) => g.map((n) => n.pitch % 12).join())
                            ).size >= 3
                    ),
            },
            {
                text: 'Gjør dem om til en rytme',
                how: 'Velg «Arpeggio», «Rytme» eller «Gitarslag» i verktøyene, så låter det mindre stivt.',
                done: (p) =>
                    someClip(
                        p.tracks.filter((t) => t.kind === 'synth'),
                        (c) =>
                            new Set(c.notes.map((n) => n.pitch % 12)).size >= 4 &&
                            new Set(c.notes.map((n) => n.at.toFixed(2))).size >= 8
                    ),
            },
        ],
        start: () => blank('Fire akkorder'),
    },
    {
        id: 'krok',
        group: 'Toner',
        name: 'Lag en krok',
        text: 'En krok er den lille melodien folk går og nynner på.',
        learned: 'En krok er kort og kommer igjen. Det er gjentakelsen som gjør at den sitter.',
        steps: [
            {
                text: 'En melodi med 3 til 12 toner i takta',
                how: 'Åpne et tomt klipp på melodisporet. Tegn selv, eller bruk «Melodi» i verktøyene.',
                done: (p) =>
                    someClip(withRole(p, 'melodi'), (c) => {
                        const bar = rhythm(c, 0);
                        return bar.length >= 3 && bar.length <= 12;
                    }),
            },
            {
                text: 'Den samme rytmen i to takter',
                how: 'Kopier den første takta: Merk tonene, trykk Ctrl C og Ctrl V. Bytt gjerne en tone.',
                done: (p) =>
                    someClip(withRole(p, 'melodi'), (c) => {
                        const bars = Array.from({ length: Math.ceil(c.src / 4) }, (_, i) =>
                            rhythm(c, i).join()
                        );
                        return bars.some(
                            (b, i) => b.split(',').length >= 3 && bars.indexOf(b) !== i
                        );
                    }),
            },
            {
                text: 'Alle tonene passer i tonearten',
                how: 'La «Bare ...» stå på mens du tegner. Da får du bare toner som passer.',
                done: (p) => {
                    const key = findKey(p.key);
                    const fits = scaleOf(key).map((s) => (s + key.tonic) % 12);
                    return someClip(
                        withRole(p, 'melodi'),
                        (c) =>
                            c.notes.length >= 3 && c.notes.every((n) => fits.includes(n.pitch % 12))
                    );
                },
            },
        ],
        start: () =>
            without('pop', 'Lag en krok', (t) =>
                roleOf(t) !== 'melodi'
                    ? t
                    : t.name === 'Melodi'
                      ? { ...t, slots: t.slots.map(() => null) }
                      : null
            ),
    },
    {
        id: 'plass',
        group: 'Miks',
        name: 'Gi alle plass',
        text: 'Alt ligger i midten og roper samtidig. Spre lydene fra venstre til høyre.',
        learned: 'Det tunge i midten, resten ut til sidene. Da hører du alt uten å skru opp.',
        steps: [
            {
                text: 'Noe til venstre',
                how: 'Vri «Side» på akkordene eller melodien mot venstre, til minst 20.',
                done: (p) => p.tracks.some((t) => t.pan <= -0.2),
            },
            {
                text: 'Noe til høyre',
                how: 'Vri «Side» på et annet spor mot høyre, til minst 20.',
                done: (p) => p.tracks.some((t) => t.pan >= 0.2),
            },
            {
                text: 'Bass og trommer blir i midten',
                how: 'Dobbeltklikk på «Side» på bassen og trommene, så går de tilbake til midten.',
                done: (p) =>
                    p.tracks.some((t) => Math.abs(t.pan) >= 0.2) &&
                    withRole(p, 'bass', 'trommer').every((t) => Math.abs(t.pan) < 0.1),
            },
        ],
        start: () =>
            without('synthwave', 'Gi alle plass', (t) => ({
                ...t,
                pan: roleOf(t) === 'bass' ? -0.4 : 0,
            })),
    },
    {
        id: 'bunn',
        group: 'Miks',
        name: 'Rydd i bunnen',
        text: 'Alle instrumentene har litt bass i seg. Sammen blir det grøt.',
        learned:
            'Kutt bunnen på alt som ikke er bass eller trommer. Da får bassen bunnen for seg selv.',
        steps: [
            {
                text: 'Kutt bunnen på ett spor',
                how: 'Legg «EQ» på akkordene. Dra punktet helt til venstre mot høyre, til over 90 Hz.',
                done: (p) => withRole(p, 'akkorder', 'melodi', 'perk').some(cutsBottom),
            },
            {
                text: 'Gjør det samme på to til',
                how: 'Gjenta på melodien og teppet. Trykk på øret for å høre med og uten.',
                done: (p) =>
                    withRole(p, 'akkorder', 'melodi', 'perk').filter(cutsBottom).length >= 3,
            },
            {
                text: 'La bassen være i fred',
                how: 'Bassen skal beholde bunnen. Ta bort kuttet der, om du har lagt på et.',
                done: (p) => p.tracks.some(cutsBottom) && !withRole(p, 'bass').some(cutsBottom),
            },
        ],
        start: () =>
            without('edm', 'Rydd i bunnen', (t) => ({
                ...t,
                devices: t.devices.filter((d) => !['eq8', 'eq', 'filter'].includes(d.type)),
            })),
    },
    {
        id: 'pump',
        group: 'Miks',
        name: 'Få det til å pumpe',
        text: 'I klubbmusikk dukker alt unna når basstromma slår. Det heter sidechain.',
        learned: 'Sidechain gir basstromma plass, og hele låta begynner å puste i takt.',
        steps: [
            {
                text: 'Sidechain på bassen',
                how: 'Trykk pluss under bassen i mikseren og velg «Sidechain». Mengden må være over 35 %.',
                done: (p) => withRole(p, 'bass').some(pumps),
            },
            {
                text: 'Sidechain på akkordene også',
                how: 'Gjør det samme på akkordene eller teppet.',
                done: (p) => withRole(p, 'akkorder').some(pumps),
            },
        ],
        start: () =>
            without('house', 'Få det til å pumpe', (t) => ({
                ...t,
                devices: t.devices.filter((d) => d.type !== 'pump'),
            })),
    },
    {
        id: 'bevegelse',
        group: 'Miks',
        name: 'Skru mens låta går',
        text: 'En lyd som forandrer seg, er mye mer spennende enn en som står stille.',
        learned: 'Med «Fang» kan du spille på knottene som på et instrument.',
        steps: [
            {
                text: 'Et filter på et spor',
                how: 'Trykk pluss i mikseren og velg «Filter».',
                done: (p) =>
                    p.tracks.some((t) => t.devices.some((d) => d.on && d.type === 'filter')),
            },
            {
                text: 'Fang en bevegelse',
                how: 'Start en rad, vri rolig på «Frekvens», og trykk N eller magneten øverst.',
                done: (p) =>
                    p.tracks.some(
                        (t) => moved(t.curves) || allClips(t).some((c) => moved(c.curves))
                    ),
            },
        ],
        start: () => ({ ...songOfBlocks('techno'), title: 'Skru mens låta går' }),
    },
    {
        id: 'kontrast',
        group: 'Form',
        name: 'Stille og sterkt',
        text: 'Et refreng er bare stort hvis det som kommer før, er mindre.',
        learned:
            'Ta bort noe i verset i stedet for å legge til i refrenget. Kontrasten gjør jobben.',
        steps: [
            {
                text: 'En rad der nesten alt spiller',
                how: 'Fyll en rad med trommer, bass, akkorder og melodi.',
                done: (p) => Math.max(0, ...levels(p)) >= 0.7,
            },
            {
                text: 'En rad der lite skjer',
                how: 'Kopier raden, og slett klipp til det bare er ett eller to spor igjen.',
                done: (p) => rows(p).length >= 2 && Math.min(...levels(p)) <= 0.35,
            },
        ],
        start: () =>
            without('rnb', 'Stille og sterkt', (t) => ({
                ...t,
                slots: t.slots.map((c, i) => (i === 3 ? c : null)),
            })),
    },
    {
        id: 'form',
        group: 'Form',
        name: 'Fra løkke til låt',
        text: 'Mange sitter fast med en bra løkke. Gjør den om til en hel låt.',
        learned: 'En låt er noen få ideer som kommer og går. Overgangene binder dem sammen.',
        steps: [
            {
                text: 'En låt på minst 24 takter',
                how: 'Trykk «Lag låt» under radene, velg en form, og legg den på tidslinja.',
                done: (p) => projectEnd(p) >= 24 * 4,
            },
            {
                text: 'Minst fire deler med navn',
                how: 'Delene får navn når du bruker «Lag låt». Høyreklikk på taktene for å lage flere.',
                done: (p) => (p.marks?.length ?? 0) >= 4,
            },
            {
                text: 'En overgang som varsler refrenget',
                how: 'Velg delen før refrenget i «Lag låt», og gi den en stigning eller et trommefyll.',
                done: (p) =>
                    p.tracks.some((t) =>
                        t.sound === 'stigning' || t.sound === 'n-stig'
                            ? t.clips.length > 0
                            : t.clips.some((c) => c.name === 'Fyll')
                    ),
            },
        ],
        start: () =>
            without('afro', 'Fra løkke til låt', (t) =>
                roleOf(t) === 'pynt'
                    ? null
                    : { ...t, slots: t.slots.map((c, i) => (i === 3 ? c : null)) }
            ),
    },
];

export const findMission = (id: string | undefined) => MISSIONS.find((m) => m.id === id);
export const isSolved = (mission: Mission, project: Project) =>
    mission.steps.every((s) => s.done(project));

/* --- Det eleven har klart ---------------------------------------------------------- */

const KEY = 'studio-oppdrag';
function read(): string[] {
    try {
        const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
        return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : [];
    } catch {
        return [];
    }
}
export const useMissions = create<{ done: string[] }>(() => ({ done: read() }));

/** Sier fra om det er første gang oppdraget er klart. */
export function finishMission(id: string): boolean {
    const { done } = useMissions.getState();
    if (done.includes(id)) return false;
    const all = [...done, id];
    useMissions.setState({ done: all });
    try {
        localStorage.setItem(KEY, JSON.stringify(all));
    } catch {
        // Uten lagring må eleven ta oppdraget på nytt en annen gang.
    }
    return true;
}

/** Starter oppdraget i låta som er åpen. */
export function startMission(mission: Mission): void {
    const { project } = get();
    if (!project) return;
    if (isSolved(mission, project)) {
        say(
            'Denne låta har alt dette fra før. Velg et annet oppdrag, eller start det fra forsiden.'
        );
    } else set({ mission: { id: mission.id, before: project } });
    set({ sheet: null });
}
