import { useEffect, useRef, useState } from 'react';
import { plainName } from '../akkordbank/chords';
import { playLead } from '../audio/leadGuitar';
import { Neck, type Spot } from '../gitarstudio/Neck';
import { BASS, GUITAR, STRING_NAMES } from '../gitarstudio/theory';

interface FretboardExplorerProps {
    instrument?: 'guitar' | 'bass';
    frets?: number;
}

/** Gripebrettet i artiklene: trykk på et bånd, hør tonen og se hva den heter. */
export function FretboardExplorer({ instrument = 'guitar', frets = 12 }: FretboardExplorerProps) {
    const bass = instrument === 'bass';
    const tuning = bass ? BASS : GUITAR;
    const names = STRING_NAMES[bass ? 'bass' : 'gitar'];
    const [last, setLast] = useState<Spot | null>(null);
    const [sounding, setSounding] = useState(false);
    const timer = useRef(0);
    useEffect(() => () => window.clearTimeout(timer.current), []);

    const play = (midi: number, spot: Spot) => {
        void playLead(midi, 'ren');
        setLast(spot);
        setSounding(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setSounding(false), 700);
    };

    const place = (spot: Spot) =>
        spot.fret === 0
            ? `den løse ${names[spot.string]}-strengen`
            : `bånd ${spot.fret} på ${names[spot.string]}-strengen`;

    return (
        <div className="oppgave not-prose my-8">
            <div className="px-5 pt-5 pb-3">
                <h3 className="oppgave-tittel">
                    {bass ? 'Gripebrettet på en bass' : 'Gripebrettet på en gitar'}
                </h3>
                <p className="oppgave-under" aria-live="polite">
                    {last
                        ? `Du spilte ${plainName(tuning[last.string] + last.fret)}: ${place(last)}.`
                        : 'Trykk på et bånd for å høre tonen. 0 er løs streng.'}
                </p>
            </div>
            <div className="px-3 pb-4">
                <Neck
                    label={bass ? 'Basshalsen' : 'Gitarhalsen'}
                    tuning={tuning}
                    names={names}
                    frets={frets}
                    describe={plainName}
                    sounding={sounding ? last : null}
                    toneAt={(midi, { string, fret }) =>
                        string === last?.string && fret === last.fret
                            ? { label: plainName(midi), role: 'grunn' }
                            : fret === 0
                              ? { label: '', role: 'skala' }
                              : null
                    }
                    onPlay={play}
                />
            </div>
        </div>
    );
}
