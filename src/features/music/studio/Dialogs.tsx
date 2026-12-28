import { useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useProgressStore } from '../../progress/useProgressStore';
import { Button } from '../../../components/ui/Button';
import { projectFile } from './audioBank';
import { stop } from './actions';
import { renderProject } from './engine';
import { projectEnd, type Project } from './model';
import { IconButton } from './parts';
import { say } from './store';
import { download, fileName, toWav } from './wav';

interface DialogProps {
    title: string;
    onClose: () => void;
    children: ReactNode;
}

function Dialog({ title, onClose, children }: DialogProps) {
    const box = useRef<HTMLDialogElement>(null);
    useEffect(() => box.current?.showModal(), []);
    return (
        <dialog
            ref={box}
            aria-label={title}
            onClose={onClose}
            onClick={(e) => e.target === box.current && onClose()}
            className="m-auto w-[min(44rem,94vw)] rounded-flate bg-side p-0 text-blekk backdrop:bg-blekk/50"
        >
            <div className="flex flex-col gap-4 p-6">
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
                {empty && <p className="text-dempet">Låta er tom ennå.</p>}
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
        </Dialog>
    );
}

const STEPS = [
    'Åpne «Løkker». Hør på en løkke, og legg den inn med plusstegnet.',
    'Dra klippene dit du vil ha dem. Dra i høyre kant, så gjentas mønsteret.',
    'Trykk på et klipp og åpne «Rediger» for å endre tonene eller slagene.',
    'Lag et mikrofonspor og ta opp sang eller rap over beaten.',
    'Finn balansen i «Mikser», og last ned låta når du er fornøyd.',
];
const SHORTCUTS = [
    ['Mellomrom', 'Spill og stopp'],
    ['R', 'Ta opp'],
    ['Ctrl + Z', 'Angre'],
    ['Ctrl + Y', 'Gjør om igjen'],
    ['Ctrl + D', 'Lag en kopi rett etter klippet'],
    ['Ctrl + C og V', 'Kopier og lim inn ved streken'],
    ['S', 'Del klippet ved streken'],
    ['Delete', 'Slett klippet eller tonene du har valgt'],
    ['Home', 'Gå til starten'],
];

export function HelpDialog({ onClose }: { onClose: () => void }) {
    return (
        <Dialog title="Slik bruker du Studio" onClose={onClose}>
            <ol className="flex list-decimal flex-col gap-1.5 pl-5">
                {STEPS.map((step) => (
                    <li key={step}>{step}</li>
                ))}
            </ol>
            <h3 className="text-kort">Snarveier</h3>
            <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-under">
                {SHORTCUTS.map(([key, text]) => (
                    <div key={key} className="contents">
                        <dt className="font-bold">{key}</dt>
                        <dd className="text-dempet">{text}</dd>
                    </div>
                ))}
            </dl>
            <p className="text-under text-dempet">
                R og S virker ikke når «Spill» er åpen, for da er bokstavene tangenter.
            </p>
        </Dialog>
    );
}
