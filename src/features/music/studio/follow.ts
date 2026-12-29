import { bookedTo, heardBeat, launch, liveTracks } from './engine';
import { BEATS_PER_BAR, type Follow, type Project } from './model';

/* Hva som skjer når en rad eller et klipp har gått en stund. Da kan rutenettet spille av seg selv. */

export const GOALS: { id: Follow['to']; row: string; clip: string }[] = [
    { id: 'neste', row: 'Neste rad', clip: 'Klippet under' },
    { id: 'tilfeldig', row: 'En tilfeldig rad', clip: 'Et tilfeldig klipp på sporet' },
    { id: 'forst', row: 'Den første raden', clip: 'Det øverste klippet' },
    { id: 'stopp', row: 'Låta stopper', clip: 'Sporet blir stille' },
];

/** Raden som går, og slaget den startet på. */
interface Run {
    scene: number;
    start: number;
}
let row: Run | null = null;
/** Raden før, som høres til den nye tar over. */
let before: Run | null = null;
let endAt = Infinity;

export function rowNow(): number | null {
    const now = heardBeat() + 0.05;
    if (row && now >= row.start) return row.scene;
    return before && now >= before.start ? before.scene : null;
}

export function rowStarted(scene: number | null, start = 0): void {
    before = row;
    row = scene === null ? null : { scene, start };
    endAt = Infinity;
}
/** Avspillingen begynner. Raden som var valgt, starter der. */
export function rowsBegin(from: number): void {
    before = null;
    if (row) row = { ...row, start: from };
    endAt = Infinity;
}

/** Det neste som skal spilles, blant plassene som har noe i seg. */
function goal(filled: number[], now: number, to: Follow['to']): number | null {
    if (to === 'stopp' || filled.length === 0) return null;
    if (to === 'forst') return filled[0];
    if (to === 'neste') return filled.find((i) => i > now) ?? filled[0];
    const others = filled.filter((i) => i !== now);
    return others.length > 0 ? others[Math.floor(Math.random() * others.length)] : now;
}

/** Slaget byttet skjer på, om det er nært nok til å bestilles nå. */
function due(start: number, { bars }: Follow, until: number): number | null {
    const round = bars * BEATS_PER_BAR;
    let at = start + round;
    while (at < bookedTo() - 1e-6) at += round;
    // En takt i forveien, så eleven ser hva som kommer.
    return at - BEATS_PER_BAR <= until ? at : null;
}

/** Kalles hele tiden mens låta går. Sier fra når alt skal stoppe. */
export function followOn(project: Project, until: number): boolean {
    if (liveTracks().size === 0) {
        row = null;
        before = null;
        return false;
    }
    // Et bytte som venter, må ha skjedd før det neste kan settes i kø.
    const rule = row && row.start < bookedTo() - 1e-6 && project.follows?.[row.scene];
    const at = rule ? due(row!.start, rule, until) : null;
    if (rule && at !== null && at > row!.start) {
        const filled = project.scenes
            .map((_, i) => i)
            .filter((i) => project.tracks.some((t) => t.slots[i]));
        const next = goal(filled, row!.scene, rule.to);
        project.tracks.forEach((t) =>
            launch(t.id, next === null ? null : (t.slots[next]?.id ?? null), at)
        );
        before = row;
        row = next === null ? null : { scene: next, start: at };
        endAt = next === null ? at : Infinity;
    }
    project.tracks.forEach((track) => {
        const entry = liveTracks().get(track.id);
        if (!entry?.now?.clipId || entry.next) return;
        const here = track.slots.findIndex((c) => c?.id === entry.now!.clipId);
        const clipRule = track.slots[here]?.follow;
        if (!clipRule) return;
        const when = due(entry.now.start, clipRule, until);
        if (when === null) return;
        const filled = track.slots.flatMap((c, i) => (c && !c.off ? [i] : []));
        const next = goal(filled, here, clipRule.to);
        launch(track.id, next === null ? null : (track.slots[next]?.id ?? null), when);
    });
    return heardBeat() >= endAt;
}
