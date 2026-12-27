import { useEffect, useState } from 'react';
import { PageTitle } from '../../../components/ui/Headings';
import { preparePiano } from '../components/EarTrainer/logic/sounds';
import { Editor } from './Editor';
import { StartScreen } from './StartScreen';
import { loadSongs, saveSongs, songFromHash, songFromMood, type Song } from './song';

export default function LatverkstedPage() {
    const [songs, setSongs] = useState(loadSongs);
    const [openId, setOpenId] = useState<string | null>(null);
    const [saved, setSaved] = useState(true);
    const [badLink, setBadLink] = useState(false);
    const open = songs.find(({ id }) => id === openId);

    const update = (change: (all: Song[]) => Song[]) => {
        // Hentes på nytt, så en annen fane med Låtverksted ikke mister låtene sine.
        const stored = loadSongs();
        const next = change(stored.length || saved ? stored : songs);
        setSaved(saveSongs(next));
        setSongs(next);
    };
    const put = (song: Song) => {
        const stamped = { ...song, changed: Date.now() };
        update((all) => [stamped, ...all.filter(({ id }) => id !== song.id)]);
    };

    useEffect(() => {
        void preparePiano();
    }, []);

    useEffect(() => {
        const read = async () => {
            const { hash } = window.location;
            if (!hash) return;
            // Lenken er brukt opp: uten dette ville en ny kopi komme for hver oppfriskning.
            window.history.replaceState(window.history.state, '', window.location.pathname);
            const song = await songFromHash(hash);
            setBadLink(!song);
            if (!song) return;
            const next = [song, ...loadSongs()];
            setSaved(saveSongs(next));
            setSongs(next);
            setOpenId(song.id);
        };
        void read();
        window.addEventListener('hashchange', read);
        return () => window.removeEventListener('hashchange', read);
    }, []);

    if (open) {
        return (
            <div className="mx-auto max-w-side pb-10">
                <Editor
                    key={open.id}
                    song={open}
                    saved={saved}
                    onChange={put}
                    onClose={() => setOpenId(null)}
                />
            </div>
        );
    }

    return (
        <div className="mx-auto flex max-w-side flex-col gap-8 pb-10">
            <PageTitle text="Lag din egen låt med akkorder, band, melodi og tekst.">
                Låtverksted
            </PageTitle>
            {badLink && (
                <p role="alert" className="rounded-rad bg-rose-100 px-5 py-3 text-lg text-blekk">
                    Lenken til låta virker ikke. Be om å få den tilsendt på nytt.
                </p>
            )}
            <StartScreen
                songs={songs}
                onMood={(mood) => {
                    const song = songFromMood(mood);
                    put(song);
                    setOpenId(song.id);
                }}
                onOpen={(song) => setOpenId(song.id)}
                onDelete={(song) => {
                    if (!window.confirm(`Slette «${song.title || 'Uten navn'}»?`)) return;
                    update((all) => all.filter(({ id }) => id !== song.id));
                }}
            />
        </div>
    );
}
