import { INSTRUMENTS, KITS } from './instruments';
import { mapTrack, percent, type Effects, type Project, type Tone } from './model';
import { noteOn } from './engine';
import { Dial, SmallButton } from './parts';
import { edit, useStudio } from './store';

const decibel = (v: number) => (v > 0 ? `+${v}` : String(v));

export function SoundPanel({ project }: { project: Project }) {
    const trackId = useStudio((s) => s.trackId);
    const track = project.tracks.find(({ id }) => id === trackId);
    if (!track) {
        return (
            <p className="m-auto px-4 text-lg text-dempet">
                Velg et spor for å endre lyden på det.
            </p>
        );
    }
    const { id, kind, tone, fx } = track;
    const setSound = (sound: string) => {
        edit((p) => mapTrack(p, id, (t) => ({ ...t, sound })));
        const off = noteOn({ ...track, sound }, kind === 'drums' ? 1 : 60);
        window.setTimeout(off, 500);
    };
    const setTone = (part: Partial<Tone>) =>
        edit(
            (p) => mapTrack(p, id, (t) => ({ ...t, tone: { ...t.tone, ...part } })),
            `tone${id}${Object.keys(part)[0]}`
        );
    const setFx = (part: Partial<Effects>) =>
        edit(
            (p) => mapTrack(p, id, (t) => ({ ...t, fx: { ...t.fx, ...part } })),
            `fx${id}${Object.keys(part)[0]}`
        );
    const eq = (name: 'low' | 'mid' | 'high', label: string) => (
        <Dial
            label={label}
            value={fx[name]}
            min={-15}
            max={15}
            step={1}
            rest={0}
            show={decibel}
            onChange={(v) => setFx({ [name]: v })}
        />
    );
    const effect = (name: 'drive' | 'punch' | 'echo' | 'room', label: string) => (
        <Dial
            label={label}
            value={fx[name]}
            min={0}
            max={1}
            rest={0}
            show={percent}
            onChange={(v) => setFx({ [name]: v })}
        />
    );
    const head = 'mb-2 text-base font-bold text-blekk';

    return (
        <div className="flex min-h-0 flex-1 gap-8 overflow-auto px-4 py-3">
            {kind !== 'audio' && (
                <section className="min-w-72 flex-[1.5]">
                    <h3 className={head}>{kind === 'drums' ? 'Trommesett' : 'Instrument'}</h3>
                    {kind === 'drums' ? (
                        <div className="flex flex-wrap gap-2">
                            {KITS.map((kit) => (
                                <SmallButton
                                    key={kit.id}
                                    on={track.sound === kit.id}
                                    onClick={() => setSound(kit.id)}
                                >
                                    {kit.name}
                                </SmallButton>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {INSTRUMENTS.map((i) => (
                                <SmallButton
                                    key={i.id}
                                    on={track.sound === i.id}
                                    onClick={() => setSound(i.id)}
                                >
                                    {i.name}
                                </SmallButton>
                            ))}
                        </div>
                    )}
                </section>
            )}
            {kind === 'synth' && (
                <section className="flex min-w-36 flex-1 flex-col gap-2">
                    <h3 className={head}>Form lyden</h3>
                    <Dial
                        label="Klang"
                        value={tone.bright}
                        min={0}
                        max={1}
                        rest={0.5}
                        show={(v) => (v < 0.4 ? 'mørk' : v > 0.6 ? 'lys' : 'vanlig')}
                        onChange={(bright) => setTone({ bright })}
                    />
                    <Dial
                        label="Start"
                        value={tone.attack}
                        min={0}
                        max={1}
                        rest={0.5}
                        show={(v) => (v < 0.4 ? 'rask' : v > 0.6 ? 'myk' : 'vanlig')}
                        onChange={(attack) => setTone({ attack })}
                    />
                    <Dial
                        label="Etterklang i tonen"
                        value={tone.release}
                        min={0}
                        max={1}
                        rest={0.5}
                        show={(v) => (v < 0.4 ? 'kort' : v > 0.6 ? 'lang' : 'vanlig')}
                        onChange={(v) => setTone({ release: v })}
                    />
                </section>
            )}
            <section className="flex min-w-36 flex-1 flex-col gap-2">
                <h3 className={head}>Tonekontroll</h3>
                {eq('low', 'Bass')}
                {eq('mid', 'Mellomtone')}
                {eq('high', 'Diskant')}
            </section>
            <section className="min-w-72 flex-[1.4]">
                <h3 className={head}>Effekter</h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                    {effect('room', 'Romklang')}
                    {effect('echo', 'Ekko')}
                    {effect('drive', 'Vreng')}
                    {effect('punch', 'Kompressor')}
                </div>
                <p className="mt-3 text-under text-dempet">
                    Romklang gir lyden et rom rundt seg. Kompressoren gjør sterke og svake toner
                    jevnere. Dobbeltklikk på en glider for å nullstille den.
                </p>
            </section>
        </div>
    );
}
