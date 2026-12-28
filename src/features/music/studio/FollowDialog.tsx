import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Dialog } from './Dialogs';
import { GOALS } from './follow';
import { mapClip, setFollow, type Follow, type Project } from './model';
import { Picker } from './parts';
import { edit, set, type Sheet } from './store';

const BARS = [1, 2, 4, 8, 16, 32];

/** Velger hva som skjer når raden eller klippet har gått en stund. */
export function FollowDialog({ project, at }: { project: Project; at: Sheet & { id: 'etter' } }) {
    const clip = project.tracks.flatMap((t) => t.slots).find((c) => c?.id === at.clipId);
    const old = clip ? clip.follow : project.follows?.[at.scene];
    const [rule, setRule] = useState<Follow>(old ?? { bars: clip ? 4 : 8, to: 'neste' });
    const close = () => set({ sheet: null });
    const save = (next: Follow | null, all = false) => {
        edit((p) => {
            if (clip) return mapClip(p, clip.id, (c) => ({ ...c, follow: next ?? undefined }));
            if (!all) return setFollow(p, at.scene, next);
            return { ...p, follows: p.scenes.map(() => next) };
        });
        close();
    };
    const name = clip ? clip.name || 'klippet' : project.scenes[at.scene] || `rad ${at.scene + 1}`;
    return (
        <Dialog title={`Hva skjer etter «${name}»?`} onClose={close}>
            <p>
                {clip
                    ? 'Klippet kan gi stafettpinnen videre til et annet klipp på samme spor.'
                    : 'Raden kan gå videre av seg selv. Da spiller låta seg gjennom mens du skrur og synger.'}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 text-under font-bold">
                Etter
                <Picker
                    label="Hvor lenge"
                    value={String(rule.bars)}
                    onChange={(v) => setRule({ ...rule, bars: Number(v) })}
                    options={BARS.map((n) => ({
                        id: String(n),
                        label: n === 1 ? '1 takt' : `${n} takter`,
                    }))}
                />
                kommer
                <Picker
                    label="Hva som kommer"
                    value={rule.to}
                    onChange={(to) => setRule({ ...rule, to: to as Follow['to'] })}
                    options={GOALS.map((g) => ({ id: g.id, label: clip ? g.clip : g.row }))}
                />
            </div>
            <div className="flex flex-wrap gap-2">
                <Button onClick={() => save(rule)}>Bruk</Button>
                {!clip && (
                    <Button variant="lys" onClick={() => save(rule, true)}>
                        Bruk på alle radene
                    </Button>
                )}
                {old && (
                    <Button variant="lys" onClick={() => save(null)}>
                        Bli i {clip ? 'klippet' : 'raden'}
                    </Button>
                )}
            </div>
        </Dialog>
    );
}
