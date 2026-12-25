// Startskjermen: velg kjede og lær reglene på fem sekunder.

import React from 'react';
import type { KjedeIndexEntry } from '../../../types/kjede';
import { useManifest } from '../../../hooks/useManifest';
import { Image } from '../../Image';
import { Section } from '../../ui/Headings';
import { ToolPage } from '../../ui/ToolPage';
import { DRIVKREFTER, DRIVKRAFT_IDS } from './drivkrefter';
import type { KjedeStats } from './kjedeStats';

interface Props {
    kjeder: KjedeIndexEntry[];
    laster: boolean;
    feil: string | null;
    stats: KjedeStats;
    onStart: (id: string) => void;
}

const REGLER = [
    {
        tittel: 'Steinen under deg er årsaken',
        tekst: 'Foran deg svever tre påstander. Bare én av dem skjedde på grunn av det som står i steinen.',
    },
    {
        tittel: 'Velg med 1, 2 eller 3',
        tekst: 'Ta deg tid til å lese. Tåka står stille mens du tenker. Det er feil svar som koster.',
    },
    {
        tittel: 'Glemselen kommer bakfra',
        tekst: 'Tåka tar fargen ut av alt den går forbi. Riktige svar gir deg fart, så du holder deg foran.',
    },
];

export const KjedeSetup: React.FC<Props> = ({ kjeder, laster, feil, stats, onStart }) => {
    const { data: manifest } = useManifest();
    const imageOf = (k: KjedeIndexEntry) =>
        manifest?.subjects.find((s) => s.id === k.subjectId)?.topics.find((t) => t.id === k.topicId)
            ?.image;

    return (
        <ToolPage
            to="/oving/kjedereaksjonen"
            text="Løp gjennom historien, og velg hva som skjedde videre før tåka tar deg igjen."
            fullWidth
        >
            {feil && (
                <p role="alert" className="font-bold text-blekk">
                    {feil}
                </p>
            )}
            <Section title="Velg en kjede">
                {laster && <p className="text-dempet">Henter kjeder ...</p>}
                <div className="grid gap-3 md:grid-cols-2">
                    {kjeder.map((k) => {
                        const rekord = stats.kjeder[k.id];
                        return (
                            <button
                                key={k.id}
                                type="button"
                                onClick={() => onStart(k.id)}
                                className="pressable focus-ring flex items-center gap-4 rounded-rad bg-band p-2 pr-5 text-left text-blekk transition-colors hover:bg-valgt"
                            >
                                <Image
                                    src={imageOf(k)}
                                    alt=""
                                    seed={k.title}
                                    className="h-24 w-24 shrink-0 rounded-mini object-cover"
                                />
                                <span className="min-w-0">
                                    <span className="block text-kort">{k.title}</span>
                                    <span className="line-clamp-2 text-under text-dempet">
                                        {k.ingress}
                                    </span>
                                    <span className="block text-sm font-bold text-dempet">
                                        {k.antallLedd} hendelser
                                        {rekord?.ubrutt
                                            ? ' · Alt riktig!'
                                            : rekord?.forsok
                                              ? ` · Beste: ${rekord.besteRiktige} av ${k.antallLedd}`
                                              : ''}
                                    </span>
                                </span>
                            </button>
                        );
                    })}
                </div>
            </Section>
            <Section title="Slik spiller du">
                <ol className="grid gap-x-8 gap-y-5 md:grid-cols-3">
                    {REGLER.map((regel) => (
                        <li key={regel.tittel}>
                            <h3 className="text-kort text-blekk">{regel.tittel}</h3>
                            <p className="text-dempet">{regel.tekst}</p>
                        </li>
                    ))}
                </ol>
            </Section>
            {stats.drivkrefter.length > 0 && (
                <Section
                    title={`Drivkrefter du har brukt: ${stats.drivkrefter.length} av ${DRIVKRAFT_IDS.length}`}
                >
                    <ul className="flex flex-wrap gap-2">
                        {DRIVKRAFT_IDS.filter((id) => stats.drivkrefter.includes(id)).map((id) => (
                            <li
                                key={id}
                                title={DRIVKREFTER[id].effekt}
                                className="rounded-full bg-pille px-4 py-1.5 font-bold text-blekk"
                            >
                                {DRIVKREFTER[id].navn}
                            </li>
                        ))}
                    </ul>
                </Section>
            )}
        </ToolPage>
    );
};
