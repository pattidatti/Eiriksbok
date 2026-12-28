import { useState } from 'react';
import { Eraser } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { DrumGrid } from '../rytmebank/DrumGrid';
import { PlayBar } from '../rytmebank/PlayBar';
import { emptyRhythm, toggleHit } from '../rytmebank/rhythms';
import { useDrumLoop } from '../rytmebank/useDrumLoop';

/** Et tomt rutenett med tre trommer, til bruk inne i en artikkel. */
export function BeatBuilder() {
    const [rhythm, setRhythm] = useState(emptyRhythm);
    const { playing, step, play, stop } = useDrumLoop(rhythm);

    return (
        <div className="oppgave my-8">
            <div className="oppgave-topp">
                <div>
                    <h3 className="oppgave-tittel">Bygg en rytme</h3>
                    <p className="oppgave-under">Trykk i rutene for å legge til slag.</p>
                </div>
            </div>
            <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-4 rounded-flate bg-band p-4">
                    <DrumGrid
                        rhythm={rhythm}
                        step={step}
                        drums={['hat', 'snare', 'kick']}
                        onToggle={(drum, at) => setRhythm(toggleHit(rhythm, drum, at))}
                    />
                    <PlayBar
                        playing={playing}
                        onPlay={() => void play()}
                        onStop={stop}
                        bpm={rhythm.bpm}
                        onBpm={(bpm) => setRhythm({ ...rhythm, bpm })}
                    >
                        <Button
                            variant="lys"
                            onClick={() => setRhythm({ ...emptyRhythm(), bpm: rhythm.bpm })}
                            icon={<Eraser className="size-5" />}
                        >
                            Tøm
                        </Button>
                    </PlayBar>
                </div>
            </div>
        </div>
    );
}
