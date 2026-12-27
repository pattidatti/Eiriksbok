import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { PianoKeys } from '../akkordbank/PianoKeys';
import { playNotes, preparePiano, stopSound } from './EarTrainer/logic/sounds';

const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'H'];

/** Piano i en artikkel. Tangentene blir stående nede, så eleven kan bygge en akkord med mus. */
export function VirtualPiano() {
    const [keys, setKeys] = useState<number[]>([]);
    const [sounding, setSounding] = useState<number[]>([]);
    useEffect(() => {
        void preparePiano();
        return stopSound;
    }, []);

    const play = (notes: number[]) =>
        void playNotes(
            notes.map((midi) => ({ midi, at: 0, length: 1.6, volume: 0.7 })),
            (i) => setSounding(i === null ? [] : notes)
        );

    const press = (midi: number) => {
        play([midi]);
        setKeys(keys.includes(midi) ? keys.filter((k) => k !== midi) : [...keys, midi]);
    };

    return (
        <div className="oppgave my-8">
            <div className="oppgave-topp">
                <div>
                    <h3 className="oppgave-tittel">Piano</h3>
                    <p className="oppgave-under">
                        Trykk på tangentene. De blir stående, så du kan spille flere toner samtidig.
                    </p>
                </div>
            </div>
            <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-4 rounded-flate bg-band p-4">
                    <PianoKeys
                        from={60}
                        to={84}
                        toggles
                        marked={new Map(keys.map((midi) => [midi, NAMES[midi % 12]]))}
                        sounding={sounding}
                        onPress={press}
                    />
                    <div className="flex flex-wrap gap-3">
                        <Button
                            variant="aksent"
                            disabled={keys.length === 0}
                            onClick={() => play(keys)}
                            icon={<Volume2 className="size-5" />}
                        >
                            Spill sammen
                        </Button>
                        <Button
                            variant="lys"
                            disabled={keys.length === 0}
                            onClick={() => setKeys([])}
                        >
                            Tøm
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
