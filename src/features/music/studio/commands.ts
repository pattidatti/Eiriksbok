import { KEYS } from '../latverksted/theory';
import {
    addScene,
    addTrack,
    capture,
    duplicateTrack,
    flipTrack,
    freezeSelected,
    launchScene,
    play,
    record,
    selectAll,
    stop,
    stopAll,
    trackOf,
} from './actions';
import { allBlocks } from './blocks/blocks';
import { rollScene } from './blocks/place';
import { DEVICES } from './devices';
import { loadItem, type Item } from './dnd';
import { INSTRUMENTS, KITS } from './sounds';
import { CHAINS, LOOPS, MASTERS } from './loops';
import { MISSIONS, startMission } from './missions';
import { changeKey, clamp, MASTER, MAX_BPM, MIN_BPM, setTempo, type Project } from './model';
import { hotSwap, switchView, toggleKeys } from './shortcuts';
import { setScale } from './size';
import { edit, get, redo, say, set, showPanel, undo } from './store';
import { changeLook, flipTheme, pickTheme, THEMES } from './theme';

/* Alt som kan finnes med Ctrl + K. Ordene i `words` er det eleven kan komme til å skrive i stedet. */

export interface Command {
    id: string;
    group: string;
    name: string;
    words?: string;
    /** Hurtigtasten, så eleven lærer den til neste gang. */
    key?: string;
    note?: string;
    run: () => void;
}

const act = (name: string, words: string, run: () => void, key?: string): Command => ({
    id: `gjor:${name}`,
    group: 'Gjør',
    name,
    words,
    key,
    run,
});

const ACTIONS: Command[] = [
    act('Spill', 'play start', () => void play(), 'Mellomrom'),
    act('Stopp', 'stop pause', () => stop(), 'Mellomrom'),
    act('Stopp alle klipp', 'stille', stopAll),
    act('Ta opp', 'record innspilling rec', () => void record(), 'R'),
    act('Fang det jeg spilte', 'capture husk ta vare på', capture, 'N'),
    act('Lag låt av radene', 'arrangere form struktur intro vers refreng', () =>
        set({ sheet: { id: 'form' } })
    ),
    act('Bytt mellom rutenett og tidslinje', 'visning session arrangement', switchView, 'Tab'),
    act('Metronom', 'takt klikk', () => set({ metronome: !get().metronome }), 'O'),
    act('Ny rad', 'scene', () => addScene(), 'Ctrl + I'),
    act('Kopier raden', 'scene dobbel', () => addScene(true), 'Ctrl + Shift + I'),
    act('Nye klosser i hele raden', 'tilfeldig terning overrask', rollScene, 'Shift + K'),
    act('Nytt instrumentspor', 'legg til midi synth', () => addTrack('synth', 'piano')),
    act('Nytt trommespor', 'legg til beat', () => addTrack('drums', 'klubb')),
    act('Nytt lydspor', 'legg til mikrofon audio opptak sang', () => addTrack('audio', '')),
    act('Kopier sporet', 'dobbel duplicate', () => {
        const { trackId } = get();
        if (trackId && trackId !== MASTER) duplicateTrack(trackId);
        else say('Velg et spor først.');
    }),
    act('Demp sporet', 'mute av stille', () => flipTrack(get().trackId, 'mute')),
    act('Hør bare dette sporet', 'solo alene', () => flipTrack(get().trackId, 'solo'), 'S'),
    act('Bytt lyd på sporet', 'instrument hot swap', hotSwap, 'Q'),
    act('Frys klippet til lyd', 'freeze flatten render', freezeSelected, 'Ctrl + Shift + F'),
    act('Merk alt', 'select all', selectAll, 'Ctrl + A'),
    act('Angre', 'undo tilbake', undo, 'Ctrl + Z'),
    act('Gjør om igjen', 'redo', redo, 'Ctrl + Y'),
    act('Kurver på tidslinja', 'automasjon automation bevegelse', () =>
        set({ showCurves: true, view: 'tid' })
    ),
    act('Spill med tastaturet', 'piano tangenter keyboard', toggleKeys, 'M'),
    act('Åpne klossene', 'byggeklosser blocks', () => showPanel('klosser'), 'K'),
    act('Åpne lyd og effekter', 'enheter device kjede', () => showPanel('enheter')),
    act('Lyd og effekter på hele låta', 'master mastring', () => {
        set({ trackId: MASTER });
        showPanel('enheter');
    }),
    act('Vis oppdragene', 'lær oppgave hjelp', () => set({ sheet: { id: 'oppdrag' } })),
    act(
        'Hjelp og snarveier',
        'hurtigtaster help',
        () => window.dispatchEvent(new Event('studio-hjelp')),
        '?'
    ),
];

const LOOKS: Command[] = [
    act('Bytt mellom lyst og mørkt', 'dark mode light tema', flipTheme, 'Shift + D'),
    ...THEMES.map((theme) =>
        act(
            `Tema: ${theme.name}`,
            `utseende farge ${theme.dark ? 'mørkt dark svart' : 'lyst light hvit'}`,
            () => pickTheme(theme, { x: innerWidth / 2, y: innerHeight / 3 })
        )
    ),
    act('Følg lyst og mørkt på maskinen', 'tema system auto', () => changeLook({ follow: true })),
    ...[75, 100, 125, 150].map((size) =>
        act(`Størrelse: ${size} %`, 'zoom skalering større mindre', () => setScale(size / 100))
    ),
].map((c) => ({ ...c, group: 'Utseende' }));

/** Navnene på effektene er norske. Den som har lest om dem på engelsk, skal også finne fram. */
const ENGLISH: Record<string, string> = {
    rom: 'reverb klang hall',
    ekko: 'delay echo',
    pump: 'ducking pumping',
    vreng: 'distortion overdrive saturation',
    komp: 'compressor',
    maks: 'limiter maximizer',
    lim: 'glue compressor',
    eq8: 'equalizer eq eight',
    eq: 'equalizer bass diskant treble',
    knus: 'bitcrusher redux',
    kor: 'chorus',
    faser: 'phaser flanger',
    panner: 'auto pan',
    hakk: 'gate stutter tremolo',
    bredde: 'stereo width',
    ott: 'multiband',
    snakk: 'vocoder talkbox wah formant',
    arp: 'arpeggiator',
    akkord: 'chord',
    hull: 'notch',
};

const item = (kind: Item['kind'], id: string, group: string, name: string, words = '', note = '') =>
    ({
        id: `${kind}:${id}`,
        group,
        name,
        words,
        note,
        run: () => loadItem({ kind, id }),
    }) satisfies Command;

let shelf: Command[] | null = null;
/** Alt i biblioteket. Lages første gang eleven søker. */
const library = (): Command[] =>
    (shelf ??= [
        ...DEVICES.map((d) =>
            item(
                'device',
                d.id,
                'Effekter',
                d.name,
                `effekt ${ENGLISH[d.id] ?? ''} ${d.text}`,
                d.text
            )
        ),
        ...CHAINS.map((c) => item('chain', c.id, 'Effekter', c.name, `kjede ${c.text}`, c.text)),
        ...INSTRUMENTS.map((i) =>
            item('synth', i.id, 'Lyder', i.name, `lyd instrument ${i.group}`, i.group)
        ),
        ...KITS.map((k) => item('drums', k.id, 'Lyder', k.name, 'trommesett kit', 'Trommesett')),
        ...LOOPS.map((l) =>
            item('loop', l.id, 'Beats og løkker', l.name, `${l.group} ${l.style}`, l.style)
        ),
        ...allBlocks().map((b) =>
            item('loop', b.id, 'Beats og løkker', b.name, `kloss ${b.group} ${b.style}`, b.style)
        ),
        ...MASTERS.map(({ id, name, text, make }) => ({
            id: `master:${id}`,
            group: 'Effekter',
            name: `Master: ${name}`,
            words: `mastring hele låta ${text}`,
            note: text,
            run: () => {
                edit((p) => ({ ...p, master: make() }));
                say(`Masteren er nå «${name}». ${text}.`);
            },
        })),
        ...MISSIONS.map((mission) => ({
            id: `oppdrag:${mission.id}`,
            group: 'Oppdrag',
            name: mission.name,
            words: `oppdrag lær ${mission.text}`,
            note: mission.text,
            run: () => startMission(mission),
        })),
    ]);

/** Det som bare finnes i denne låta: radene, sporene, tonearten og farten. */
function inSong(project: Project, text: string): Command[] {
    const number = /^(?:bpm |tempo |fart )?(\d{2,3})(?: ?bpm)?$/i.exec(text.trim());
    const bpm = number && clamp(Number(number[1]), MIN_BPM, MAX_BPM);
    return [
        ...(bpm
            ? [
                  {
                      id: 'fart',
                      group: 'I låta',
                      name: `Sett farten til ${bpm}`,
                      words: text,
                      run: () => edit((p) => setTempo(p, bpm)),
                  },
              ]
            : []),
        ...project.scenes.map((name, i) => ({
            id: `rad:${i}`,
            group: 'I låta',
            name: `Start ${name || `rad ${i + 1}`}`,
            words: 'scene rad spill',
            run: () => {
                set({ view: 'rute', scene: i });
                launchScene(i);
            },
        })),
        ...project.tracks.map((track) => ({
            id: `spor:${track.id}`,
            group: 'I låta',
            name: `Gå til ${track.name}`,
            words: 'spor track lyd',
            run: () => {
                if (!trackOf(track.id)) return;
                set({ trackId: track.id });
                showPanel('enheter');
            },
        })),
        ...KEYS.map(({ id, name }) => ({
            id: `toneart:${id}`,
            group: 'I låta',
            name: `Toneart: ${name}`,
            words: 'key skala transponer',
            run: () => edit((p) => changeKey(p, id)),
        })),
    ];
}

/** Hvor godt ordet passer. 0 er ikke i det hele tatt. */
function score(command: Command, parts: string[]): number {
    const name = command.name.toLowerCase();
    const rest = `${command.words ?? ''} ${command.group}`.toLowerCase();
    const words = name.split(/[^a-zæøå0-9-]+/);
    let sum = 0;
    for (const part of parts) {
        if (name === part) sum += 12;
        else if (words.includes(part)) sum += 9;
        else if (name.startsWith(part)) sum += 8;
        else if (name.includes(` ${part}`)) sum += 6;
        else if (rest.split(' ').includes(part)) sum += 5;
        else if (name.includes(part)) sum += 3;
        else if (rest.includes(part)) sum += 1;
        else return 0;
    }
    // Handlinger foran lyder når begge passer like godt.
    return sum + (command.group === 'Gjør' || command.group === 'I låta' ? 0.5 : 0);
}

const START = [
    'gjor:Lag låt av radene',
    'gjor:Fang det jeg spilte',
    'device:rom',
    'device:pump',
    'gjor:Nye klosser i hele raden',
    'gjor:Bytt mellom lyst og mørkt',
    'gjor:Vis oppdragene',
];
const MOST = 40;

export function findCommands(project: Project, text: string, recent: string[]): Command[] {
    const all = [...ACTIONS, ...LOOKS, ...inSong(project, text), ...library()];
    const parts = text.toLowerCase().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
        const pick = [...new Set([...recent, ...START])];
        return pick
            .flatMap((id) => all.find((c) => c.id === id) ?? [])
            .slice(0, 9)
            .map((c) => ({ ...c, group: recent.includes(c.id) ? 'Sist brukt' : 'Prøv' }));
    }
    const hits = all
        .map((command) => ({ command, points: score(command, parts) }))
        .filter(({ points }) => points > 0)
        .sort((a, b) => b.points - a.points)
        .slice(0, MOST);
    // Gruppene kommer i den rekkefølgen det beste treffet har.
    const groups = [...new Set(hits.map(({ command }) => command.group))];
    return groups.flatMap((g) =>
        hits.flatMap(({ command }) => (command.group === g ? command : []))
    );
}
