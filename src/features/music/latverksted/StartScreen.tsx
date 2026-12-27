import { Trash2 } from 'lucide-react';
import { Section } from '../../../components/ui/Headings';
import { MOODS, type Mood, type Song } from './song';
import { STYLES } from './player';

interface StartScreenProps {
    songs: Song[];
    onMood: (mood: Mood) => void;
    onOpen: (song: Song) => void;
    onDelete: (song: Song) => void;
}

const COLORS: Record<string, string> = {
    glad: 'bg-gul text-blekk',
    rolig: 'bg-himmel text-blekk',
    trist: 'bg-aksent text-white',
    toff: 'bg-blekk text-white',
};

const day = new Intl.DateTimeFormat('nb', { day: 'numeric', month: 'long' });

export function StartScreen({ songs, onMood, onOpen, onDelete }: StartScreenProps) {
    return (
        <div className="flex flex-col gap-10">
            <Section title="Hvordan skal låta føles?">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {MOODS.map((mood) => (
                        <button
                            key={mood.id}
                            type="button"
                            onClick={() => onMood(mood)}
                            className={`pressable focus-ring flex min-h-44 flex-col justify-end rounded-flate p-6 text-left ${COLORS[mood.id]}`}
                        >
                            <span className="text-dor">{mood.name}</span>
                            <span className="mt-2 text-lg leading-snug">{mood.text}</span>
                        </button>
                    ))}
                </div>
                <p className="text-lg text-dempet">
                    Du får fire akkorder og et band som spiller. Så gjør du låta til din egen.
                </p>
            </Section>

            {songs.length > 0 && (
                <Section title="Låtene dine">
                    <ul className="flex flex-col gap-2">
                        {songs.map((song) => (
                            <li key={song.id} className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => onOpen(song)}
                                    className="pressable focus-ring flex min-h-14 flex-1 flex-wrap items-center justify-between gap-x-6 rounded-rad bg-band px-5 py-2 text-left hover:bg-pille"
                                >
                                    <span className="text-kort text-blekk">
                                        {song.title || 'Uten navn'}
                                    </span>
                                    <span className="text-under text-dempet">
                                        {STYLES.find(({ id }) => id === song.style)?.name},{' '}
                                        {song.parts.length === 1
                                            ? '1 del'
                                            : `${song.parts.length} deler`}
                                        , {day.format(song.changed)}
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onDelete(song)}
                                    aria-label={`Slett ${song.title || 'låt uten navn'}`}
                                    className="pressable focus-ring grid size-11 place-items-center rounded-full text-dempet hover:bg-rose-100 hover:text-rose-700"
                                >
                                    <Trash2 className="size-5" />
                                </button>
                            </li>
                        ))}
                    </ul>
                    <p className="text-under text-dempet">
                        Låtene lagres bare på denne maskinen. Del lenken til låta for å åpne den et
                        annet sted.
                    </p>
                </Section>
            )}
        </div>
    );
}
