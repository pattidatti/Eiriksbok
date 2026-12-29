import type { Curves } from './curves';
import {
    clipEnd,
    cutClip,
    flatten,
    newClip,
    newId,
    placeClip,
    type Clip,
    type Project,
    type Track,
} from './model';

/* Et område på tidslinja, over ett eller flere spor. Alt eleven gjør med det, regnes ut her. */

export interface Range {
    from: number;
    to: number;
    tracks: string[];
}

const inRange = (clip: Clip, { from, to }: Pick<Range, 'from' | 'to'>) =>
    clip.at < to - 1e-6 && clipEnd(clip) > from + 1e-6;

const onTracks = (project: Project, range: Range, change: (track: Track) => Track): Project => ({
    ...project,
    tracks: project.tracks.map((t) => (range.tracks.includes(t.id) ? change(t) : t)),
});

/** Bitene av klippene som ligger i området, med plass talt fra starten av området. */
export type Copied = { kind: Track['kind']; clips: Clip[] }[];

export const copyRange = (project: Project, range: Range): Copied =>
    project.tracks
        .filter(({ id }) => range.tracks.includes(id))
        .map((track) => ({
            kind: track.kind,
            clips: track.clips
                .filter((clip) => inRange(clip, range))
                .map((clip) => cutClip(clip, range.from, range.to, project.bpm))
                .map((clip) => ({ ...clip, at: clip.at - range.from })),
        }));

export const clearRange = (project: Project, range: Range): Project =>
    onTracks(project, range, (track) => ({
        ...track,
        clips: track.clips.flatMap((clip) => {
            if (!inRange(clip, range)) return [clip];
            const out: Clip[] = [];
            if (clip.at < range.from - 1e-6) {
                out.push({ ...cutClip(clip, clip.at, range.from, project.bpm), id: clip.id });
            }
            if (clipEnd(clip) > range.to + 1e-6) {
                out.push(cutClip(clip, range.to, clipEnd(clip), project.bpm));
            }
            return out;
        }),
    }));

/** Limer inn fra ett spor og nedover. Klipp som ikke passer på sporet, blir hoppet over. */
export function pasteAt(project: Project, copied: Copied, first: number, at: number): Project {
    return {
        ...project,
        tracks: project.tracks.map((track, i) => {
            const row = copied[i - first];
            if (!row || row.kind !== track.kind) return track;
            return {
                ...track,
                clips: row.clips.reduce(
                    (all, clip) =>
                        placeClip(all, { ...clip, id: newId(), at: clip.at + at }, project.bpm),
                    track.clips
                ),
            };
        }),
    };
}

export const splitAt = (project: Project, tracks: string[], places: number[]): Project =>
    onTracks(project, { from: 0, to: 0, tracks }, (track) => ({
        ...track,
        clips: track.clips.flatMap((clip) => {
            const inside = places.filter((p) => p > clip.at + 0.01 && p < clipEnd(clip) - 0.01);
            if (inside.length === 0) return [clip];
            const edges = [clip.at, ...inside, clipEnd(clip)];
            return edges
                .slice(1)
                .map((to, i) => cutClip(clip, edges[i], to, project.bpm))
                .map((part, i) => (i === 0 ? { ...part, id: clip.id } : part));
        }),
    }));

/** Slår sammen klippene i området til ett. Opptak kan ikke slås sammen her. */
export const joinRange = (project: Project, range: Range): Project =>
    onTracks(project, range, (track) => {
        const inside = track.clips.filter((clip) => inRange(clip, range));
        if (track.kind === 'audio' || inside.length === 0) return track;
        const parts = inside.map((clip) =>
            flatten(cutClip(clip, range.from, range.to, project.bpm))
        );
        const curves: Curves = {};
        parts.forEach((clip) =>
            Object.entries(clip.curves ?? {}).forEach(([id, points]) => {
                const moved = points.map((c) => ({ ...c, at: c.at + clip.at - range.from }));
                curves[id] = [...(curves[id] ?? []), ...moved].sort((a, b) => a.at - b.at);
            })
        );
        const notes = parts.flatMap((clip) =>
            clip.notes.map((n) => ({ ...n, at: n.at + clip.at - range.from }))
        );
        const clip = {
            ...newClip(range.from, range.to - range.from, notes, inside[0].name),
            ...(Object.keys(curves).length > 0 && { curves }),
        };
        return { ...track, clips: placeClip(track.clips, clip, project.bpm) };
    });

export function moveRange(project: Project, range: Range, by: number): Project {
    const copied = copyRange(project, range);
    const cleared = clearRange(project, range);
    let row = 0;
    return onTracks(cleared, range, (track) => {
        const { clips } = copied[row++];
        return {
            ...track,
            clips: clips.reduce(
                (all, clip) =>
                    placeClip(all, { ...clip, at: clip.at + range.from + by }, project.bpm),
                track.clips
            ),
        };
    });
}
