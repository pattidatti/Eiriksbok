import { useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useProgressStore } from '../../progress/useProgressStore';
import { Button } from '../../../components/ui/Button';
import { projectFile } from './audioBank';
import { scenesToTimeline, stop } from './actions';
import { renderProject } from './engine';
import { projectEnd, type Project } from './model';
import { LONG, linkTo, TASK_LENGTH } from './shareLink';
import { IconButton } from './parts';
import { SHORTCUTS } from './shortcuts';
import { useCompact } from './screen';
import { say, set, type Renaming } from './store';
import { download, fileName, toWav } from './wav';

interface DialogProps {
    title: string;
    onClose: () => void;
    children: ReactNode;
    wide?: boolean;
}

export function Dialog({ title, onClose, children, wide }: DialogProps) {
    const box = useRef<HTMLDialogElement>(null);
    useEffect(() => box.current?.showModal(), []);
    return (
        <dialog
            ref={box}
            aria-label={title}
            onClose={onClose}
            onClick={(e) => e.target === box.current && onClose()}
            className={`m-auto rounded-flate bg-side p-0 text-blekk backdrop:bg-blekk/50 ${wide ? 'w-[min(66rem,94vw)]' : 'w-[min(44rem,94vw)]'}`}
        >
            <div className="flex flex-col gap-4 p-4 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                    <h2 className="text-seksjon">{title}</h2>
                    <IconButton label="Lukk" onClick={onClose}>
                        <X className="size-5" />
                    </IconButton>
                </div>
                {children}
            </div>
        </dialog>
    );
}

export function ExportDialog({ project, onClose }: { project: Project; onClose: () => void }) {
    const [working, setWorking] = useState(false);
    const name = fileName(project.title);
    const empty = projectEnd(project) === 0;

    const sound = async (onlyLoop: boolean) => {
        stop();
        setWorking(true);
        try {
            download(toWav(await renderProject(project, onlyLoop)), `${name}.wav`);
            useProgressStore.getState().recordActivity({
                kind: 'practice-game',
                activityId: `musikk/studio/${project.id}`,
                subjectId: 'musikk',
                title: 'Studio',
            });
        } catch {
            say('Lydfila ble for stor for maskinen. Prøv med en kortere del av låta.');
            onClose();
        }
        setWorking(false);
    };

    return (
        <Dialog title="Last ned" onClose={onClose}>
            <section className="flex flex-col items-start gap-3 rounded-rad bg-band p-5">
                <h3 className="text-kort">Lydfil (WAV)</h3>
                <p>Kan spilles av overalt. Bruk den når du skal levere eller dele låta.</p>
                <div className="flex flex-wrap gap-2">
                    <Button disabled={working || empty} onClick={() => void sound(false)}>
                        {working ? 'Lager lydfila ...' : 'Hele låta'}
                    </Button>
                    <Button
                        variant="lys"
                        disabled={working || empty}
                        onClick={() => void sound(true)}
                    >
                        Bare det som går i ring
                    </Button>
                </div>
                {empty &&
                    (project.tracks.some((track) => track.slots.some(Boolean)) ? (
                        <div className="flex flex-wrap items-center gap-3">
                            <span>Tidslinja er tom, men du har klipp i rutenettet.</span>
                            <Button variant="aksent" size="liten" onClick={scenesToTimeline}>
                                Lag låt av scenene
                            </Button>
                        </div>
                    ) : (
                        <p className="text-dempet">Låta er tom ennå.</p>
                    ))}
            </section>
            <section className="flex flex-col items-start gap-3 rounded-rad bg-band p-5">
                <h3 className="text-kort">Prosjektfil</h3>
                <p>
                    Alle spor og opptak i én fil. Åpne den i Studio på en annen maskin og jobb
                    videre der.
                </p>
                <Button
                    variant="lys"
                    disabled={working}
                    onClick={async () => download(await projectFile(project), `${name}.studio`)}
                >
                    Last ned prosjektet
                </Button>
            </section>
            <ShareSong project={project} />
        </Dialog>
    );
}

/** Lærere kan gi hele klassen samme utgangspunkt. Låta ligger i selve lenka. */
function ShareSong({ project }: { project: Project }) {
    const [task, setTask] = useState(project.task ?? '');
    const [link, setLink] = useState('');
    const [note, setNote] = useState('');
    const field = useRef<HTMLInputElement>(null);
    const audio = project.tracks.some(
        (t) => t.sample || [...t.clips, ...t.slots].some((c) => c?.audio)
    );
    const share = async () => {
        const made = await linkTo(project, task.trim()).catch(() => null);
        if (!made) return setNote('Låta er for stor for en lenke. Del prosjektfila i stedet.');
        setLink(made);
        const long = made.length > LONG ? ' Lenka er lang, så prøv den før du sender den ut.' : '';
        try {
            await navigator.clipboard.writeText(made);
            setNote(`Lenka er kopiert.${long}`);
        } catch {
            field.current?.select();
            setNote(`Merk lenka og kopier den.${long}`);
        }
    };
    return (
        <section className="flex flex-col items-start gap-3 rounded-rad bg-band p-5">
            <h3 className="text-kort">Del som startlåt</h3>
            <p>
                Alle som åpner lenka, får sin egen kopi å jobbe videre på. Ingen trenger å logge
                inn.
                {audio && ' Opptak blir ikke med i lenka.'}
            </p>
            <label className="flex w-full flex-col gap-1.5 text-under font-bold">
                Oppgave som følger med (valgfritt)
                <textarea
                    value={task}
                    maxLength={TASK_LENGTH}
                    rows={2}
                    placeholder="For eksempel: Lag et refreng som er sterkere enn verset."
                    onChange={(e) => {
                        setTask(e.target.value);
                        setLink('');
                        setNote('');
                    }}
                    className="focus-ring w-full rounded-lg border-2 border-linje bg-side px-3 py-2 text-base font-normal select-text"
                />
            </label>
            <div className="flex w-full flex-wrap items-center gap-3">
                <Button variant="lys" onClick={() => void share()}>
                    Kopier lenka
                </Button>
                <span role="status" className="text-under font-bold">
                    {note}
                </span>
            </div>
            {link && (
                <input
                    ref={field}
                    readOnly
                    aria-label="Lenka til låta"
                    value={link}
                    onFocus={(e) => e.target.select()}
                    className="focus-ring h-9 w-full rounded-lg border-2 border-linje bg-side px-3 text-under select-text"
                />
            )}
        </section>
    );
}

const STEPS = [
    'Klosser er ferdige klipp som passer sammen. Velg en rute, trykk K, og bytt til du finner noe du liker.',
    'Biblioteket til venstre har beats, løkker, lyder og effekter. Trykk for å høre, dobbeltklikk for å bruke.',
    'I rutenettet starter du klipp med avspillingsknappen. De venter på neste takt, så alt går sammen.',
    'Hver rad er en scene. «Lag låt» setter radene etter hverandre på tidslinja, så blir de en hel låt.',
    'Dobbeltklikk på et klipp for å endre tonene. Dobbeltklikk på navnet til et spor for å endre lyden.',
    'Spilte du noe fint uten å ta opp? Trykk N, så blir det et klipp.',
    'Finner du ikke det du leter etter? Trykk Ctrl + K og skriv hva du vil.',
    'Høyreklikk nesten hvor som helst for å se hva du kan gjøre.',
];

const TOUCH_STEPS = [
    'Klosser er ferdige klipp som passer sammen. Trykk på et klipp og så på Bytt for å prøve andre.',
    'Åpne biblioteket. Trykk på en lyd for å høre den, og på pluss for å bruke den.',
    'I rutenettet starter du klipp med avspillingsknappen. De venter på neste takt, så alt går sammen.',
    'Trykk på en tom rute for å fylle den. Pluss åpner klossene, og den røde knappen lar deg spille inn selv.',
    'Trykk på et klipp for å velge det, og en gang til for å endre tonene. Knappene under låta gjelder det du har valgt.',
    'Hold inne på et klipp for å løfte det. Flytt fingeren for å flytte klippet, eller slipp for å se flere valg.',
    'Knip med to fingre for å zoome i tidslinja og i tonene.',
    'Start scenene etter hverandre, og ta opp med den røde knappen øverst. Da får du en hel låt på tidslinja.',
];

const MissionsButton = ({ onClose }: { onClose: () => void }) => (
    <div>
        <Button
            variant="aksent"
            size="liten"
            onClick={() => {
                onClose();
                set({ sheet: { id: 'oppdrag' } });
            }}
        >
            Lær mer med et oppdrag
        </Button>
    </div>
);

export function HelpDialog({ onClose }: { onClose: () => void }) {
    const compact = useCompact();
    if (compact)
        return (
            <Dialog title="Slik bruker du Studio" onClose={onClose}>
                <MissionsButton onClose={onClose} />
                <ol className="flex list-decimal flex-col gap-2.5 pl-5">
                    {TOUCH_STEPS.map((step) => (
                        <li key={step}>{step}</li>
                    ))}
                </ol>
            </Dialog>
        );
    return (
        <Dialog title="Slik bruker du Studio" onClose={onClose} wide>
            <ol className="flex list-decimal flex-col gap-1.5 pl-5">
                {STEPS.map((step) => (
                    <li key={step}>{step}</li>
                ))}
            </ol>
            <MissionsButton onClose={onClose} />
            <h3 className="text-kort">Snarveier</h3>
            <p className="text-under">
                De fleste er de samme som i Ableton Live. Noen tar nettleseren selv, og de har fått
                en annen tast her.
            </p>
            <div className="gap-x-8 md:columns-2">
                {SHORTCUTS.map(({ title, keys }) => (
                    <section key={title} className="mb-5 break-inside-avoid">
                        <h4 className="mb-1 text-under font-extrabold">{title}</h4>
                        <dl className="text-under">
                            {keys.map(([key, text]) => (
                                <div
                                    key={key}
                                    className="flex justify-between gap-4 border-b border-linje py-0.5"
                                >
                                    <dt className="font-bold">{key}</dt>
                                    <dd className="text-right text-dempet">{text}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                ))}
            </div>
        </Dialog>
    );
}

export function RenameDialog({ title, name, save }: Renaming) {
    const [text, setText] = useState(name);
    const field = useRef<HTMLInputElement>(null);
    // Dialogen setter fokus på lukkeknappen når den åpnes. Eleven skal kunne skrive med en gang.
    useEffect(() => field.current?.select(), []);
    useEffect(() => field.current?.focus(), []);
    const close = () => set({ renaming: null });
    return (
        <Dialog title={title} onClose={close}>
            <form
                className="flex gap-2"
                onSubmit={(e) => {
                    e.preventDefault();
                    save(text.trim());
                    close();
                }}
            >
                <input
                    ref={field}
                    aria-label={title}
                    value={text}
                    maxLength={30}
                    onChange={(e) => setText(e.target.value)}
                    className="focus-ring h-12 min-w-0 flex-1 rounded-full border-2 border-linje px-5 text-lg"
                />
                <Button type="submit">Lagre</Button>
            </form>
        </Dialog>
    );
}
