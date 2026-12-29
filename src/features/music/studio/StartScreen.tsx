import { useRef, useState } from 'react';
import { Dices, FolderOpen, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Section } from '../../../components/ui/Headings';
import { loadSongs, type Song } from '../latverksted/song';
import { newProject, newTrack, projectEnd, type Project } from './model';
import { MissionList } from './MissionList';
import type { Mission } from './missions';
import { STYLES } from './blocks/blocks';
import { songOfBlocks } from './blocks/song';
import { projectFromSong, surprise, TEMPLATES } from './templates';

interface StartScreenProps {
    projects: Project[];
    /** `building`: åpne feltet med klosser med en gang. */
    onStart: (project: Project, building?: boolean) => void;
    onOpen: (project: Project) => void;
    onFile: (file: File) => void;
    onDelete: (project: Project) => void;
    onMission: (mission: Mission) => void;
}

const day = new Intl.DateTimeFormat('nb', { day: 'numeric', month: 'long' });
const time = (project: Project) => {
    const s = Math.round((projectEnd(project) * 60) / project.bpm);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Tomt prosjekt med spor klare til bruk, så ingen møter en helt hvit side. */
const empty = (title: string): Project => ({
    ...newProject(title),
    tracks: [newTrack('drums', 'Trommer', 'band', 0), newTrack('synth', 'Piano', 'piano', 1)],
});
const voice = (title: string): Project => ({
    ...newProject(title),
    tracks: [newTrack('audio', 'Mikrofon', '', 4)],
});

export function StartScreen({
    projects,
    onStart,
    onOpen,
    onFile,
    onDelete,
    onMission,
}: StartScreenProps) {
    const file = useRef<HTMLInputElement>(null);
    const [songs] = useState<Song[]>(loadSongs);
    // Et navn med en gang, så lista over prosjekter ikke blir full av «Uten navn».
    const name = `Min låt ${projects.length + 1}`;
    const row =
        'pressable focus-ring flex min-h-14 flex-1 flex-wrap items-center justify-between gap-x-6 rounded-rad bg-band px-5 py-2 text-left hover:bg-pille';

    return (
        <div className="flex flex-col gap-10">
            {projects.length > 0 && (
                <Section title="Fortsett på et prosjekt">
                    <ul className="flex flex-col gap-2">
                        {projects.map((project) => (
                            <li key={project.id} className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => onOpen(project)}
                                    className={row}
                                >
                                    <span className="text-kort text-blekk">
                                        {project.title || 'Uten navn'}
                                    </span>
                                    <span className="text-under text-dempet">
                                        {project.tracks.length} spor, {time(project)},{' '}
                                        {day.format(project.changed)}
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onDelete(project)}
                                    aria-label={`Slett ${project.title || 'prosjekt uten navn'}`}
                                    className="pressable focus-ring grid size-11 place-items-center rounded-full text-dempet hover:bg-rose-100 hover:text-rose-700"
                                >
                                    <Trash2 className="size-5" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </Section>
            )}

            <Section title="Bygg en låt av klosser">
                <p className="max-w-2xl text-lg text-dempet">
                    Velg en stil. Du får en ferdig låt og bytter ut trommer, bass, akkorder og
                    melodi til den blir din.
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                    {STYLES.map(({ id, name, text, tile }) => (
                        <button
                            key={id}
                            type="button"
                            title={text}
                            onClick={() => onStart(songOfBlocks(id), true)}
                            className={`pressable focus-ring flex min-h-14 items-center rounded-rad px-4 py-2 text-left text-kort ${tile}`}
                        >
                            {name}
                        </button>
                    ))}
                </div>
            </Section>

            <Section title="Start en ny låt">
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                    {TEMPLATES.map((template) => (
                        <button
                            key={template.id}
                            type="button"
                            onClick={() => onStart(template.make())}
                            className={`pressable focus-ring flex min-h-28 flex-col justify-end rounded-flate p-4 sm:min-h-32 sm:p-5 text-left ${template.tile}`}
                        >
                            <span className="text-dor">{template.name}</span>
                            <span className="mt-1 text-under leading-snug sm:text-base">
                                {template.text}
                            </span>
                        </button>
                    ))}
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button icon={<Dices className="size-5" />} onClick={() => onStart(surprise())}>
                        Overrask meg
                    </Button>
                    <Button variant="rolig" onClick={() => onStart(empty(name))}>
                        Tomt prosjekt
                    </Button>
                    <Button variant="rolig" onClick={() => onStart(voice(name))}>
                        Ta opp med mikrofon
                    </Button>
                    <Button
                        variant="rolig"
                        icon={<FolderOpen className="size-5" />}
                        onClick={() => file.current?.click()}
                    >
                        Åpne prosjektfil
                    </Button>
                    <input
                        ref={file}
                        type="file"
                        accept=".studio"
                        hidden
                        onChange={(e) => {
                            const chosen = e.target.files?.[0];
                            e.target.value = '';
                            if (chosen) onFile(chosen);
                        }}
                    />
                </div>
            </Section>

            <Section title="Lær med et oppdrag">
                <p className="max-w-2xl text-lg text-dempet">
                    Hvert oppdrag lærer deg ett grep. Studio krysser av når du har fått det til.
                </p>
                <MissionList onStart={onMission} />
            </Section>

            {songs.length > 0 && (
                <Section title="Bygg videre på en låt fra Låtverksted">
                    <ul className="flex flex-col gap-2">
                        {songs.slice(0, 5).map((song) => (
                            <li key={song.id} className="flex">
                                <button
                                    type="button"
                                    onClick={() => void projectFromSong(song).then(onStart)}
                                    className={row}
                                >
                                    <span className="text-kort text-blekk">
                                        {song.title || 'Uten navn'}
                                    </span>
                                    <span className="text-under text-dempet">
                                        Åpnes som en kopi med spor
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </Section>
            )}
            <p className="text-under text-dempet">
                Prosjekter og opptak lagres bare på denne maskinen. Last ned prosjektfila for å ta
                dem med til en annen.
            </p>
            <p className="text-under text-dempet">
                Instrumentene er spilt inn av ekte musikere og delt gratis.{' '}
                <a
                    href="/audio/instrumenter/kilder.txt"
                    target="_blank"
                    rel="noreferrer"
                    className="focus-ring font-bold text-blekk underline"
                >
                    Se hvem de er
                </a>
            </p>
        </div>
    );
}
