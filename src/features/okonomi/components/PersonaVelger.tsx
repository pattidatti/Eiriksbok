// Førstegangsskjermen i Pengeliv: eleven velger hvem den skal starte som.
//
// Personaen er stillas. Den gir eleven en lønn, et budsjett og en konto å
// begynne med, slik at ingen møter et tomt skjema. Derfor sier skjermen
// eksplisitt fra: fra nå av er dette dine tall, og du kan endre alt.

import { AlertTriangle } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Section } from '../../../components/ui/Headings';
import { ToolPage } from '../../../components/ui/ToolPage';
import type { Persona } from '../types';
import { formaterKroner } from './primitives';

interface PersonaVelgerProps {
    personaer: Persona[];
    onVelg: (personaId: string) => void;
    /**
     * Feilmeldingen fra butikken, når det er en.
     *
     * Den ble satt tre steder og lest null steder. Slo hentingen av satsfila
     * feil, fikk eleven denne skjermen som vanlig - og et klikk gjorde
     * bokstavelig talt ingenting, uten et eneste tegn på hvorfor.
     */
    feil?: string | null;
    /** Satsene er lastet, så et valg faktisk starter noe. */
    klar?: boolean;
}

export function PersonaVelger({ personaer, onVelg, feil = null, klar = true }: PersonaVelgerProps) {
    return (
        <ToolPage
            to="/oving/pengeliv"
            fullWidth
            text="Få en lønn, betal regninger, spar og lån, og se hvordan livet ditt går."
        >
            {feil && (
                <div role="alert" className="flex items-start gap-3 rounded-rad bg-rose-50 p-4">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                    <div className="min-w-0 text-rose-900">
                        <p className="font-bold">Pengeliv fikk ikke tak i skattesatsene</p>
                        <p>{feil}</p>
                    </div>
                </div>
            )}

            <Section title="Hvem vil du starte som?">
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {personaer.map((persona) => (
                        <li
                            key={persona.id}
                            className="flex flex-col rounded-flate border-2 border-linje p-5"
                        >
                            <h3 className="text-xl font-bold text-blekk">
                                {persona.navn}, {persona.alder} år
                            </h3>
                            <p className="text-dempet">{persona.yrke}</p>
                            <p className="mt-3 flex-1 leading-relaxed">{persona.beskrivelse}</p>
                            <p className="mt-4 text-under text-dempet">
                                <span className="block text-lg font-bold text-blekk tabular-nums">
                                    {formaterKroner(Math.round(persona.bruttoArslonn / 12))}
                                </span>
                                i måneden før skatt
                            </p>
                            <Button
                                className="mt-4"
                                disabled={!klar}
                                onClick={() => onVelg(persona.id)}
                            >
                                Start som {persona.navn}
                            </Button>
                        </li>
                    ))}
                </ul>
                <p className="text-dempet">
                    Når du har valgt, er tallene dine. Du kan endre lønn, husleie og sparing, og
                    bytte person når som helst.
                </p>
            </Section>
        </ToolPage>
    );
}
