// Synk-seksjonen: opprett tre-ords-kode (kontinuerlig speiling til Firebase)
// eller hent en eksisterende profil med kode på ny maskin. Koden vises
// maskert som standard - siden havner ofte på projektor i klasserommet.

import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Section } from '../../../components/ui/Headings';
import { GAMMEL_VERT, kanHenteGammelt } from '../../../lib/adresse';
import { useProgressStore } from '../useProgressStore';
import { createSyncCode, loginWithCode, disconnectSync } from '../sync';

export const SyncCard = () => {
    const sync = useProgressStore((s) => s.sync);
    const [busy, setBusy] = useState(false);
    const [input, setInput] = useState('');
    const [message, setMessage] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [revealed, setRevealed] = useState(false);

    const handleCreate = async () => {
        setBusy(true);
        setMessage(null);
        try {
            await createSyncCode();
        } catch {
            setMessage('Klarte ikke å lage kode - sjekk nettet og prøv igjen.');
        } finally {
            setBusy(false);
        }
    };

    const handleLogin = async () => {
        if (!input.trim()) return;
        const confirmed = window.confirm(
            'Henter du en profil med kode, erstattes fremdriften på denne maskinen. Fortsette?'
        );
        if (!confirmed) return;
        setBusy(true);
        setMessage(null);
        const result = await loginWithCode(input);
        setBusy(false);
        if (result === 'ok') {
            setInput('');
            setMessage('Profilen din er hentet!');
        } else if (result === 'not-found') {
            setMessage('Fant ingen profil med den koden. Sjekk stavemåten.');
        } else if (result === 'invalid') {
            setMessage('Koden skal være tre ord med bindestrek, f.eks. rev-fjell-stjerne.');
        } else {
            setMessage('Noe gikk galt - sjekk nettet og prøv igjen.');
        }
    };

    const handleCopy = () => {
        if (!sync.code) return;
        void navigator.clipboard.writeText(sync.code).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <Section title="Ta med deg alt til en annen maskin">
            {sync.code ? (
                <>
                    <p className="-mt-2 max-w-3xl text-dempet">
                        Alt du gjør, blir lagret. Skriv inn koden din på en annen maskin, så får du
                        det med deg dit.
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <code
                            className={`flex min-h-12 items-center rounded-full bg-band px-6 font-sans text-lg font-bold text-blekk ${
                                revealed ? 'select-all' : 'select-none'
                            }`}
                        >
                            {revealed ? sync.code : '••• - ••• - •••'}
                        </code>
                        <Button variant="rolig" onClick={() => setRevealed((v) => !v)}>
                            {revealed ? 'Skjul koden' : 'Vis koden'}
                        </Button>
                        <Button variant="rolig" onClick={handleCopy}>
                            {copied ? 'Kopiert' : 'Kopier'}
                        </Button>
                    </div>
                    <p className="flex flex-wrap gap-x-5 gap-y-1 text-under text-dempet">
                        {sync.lastSyncedAt
                            ? `Sist lagret ${new Date(sync.lastSyncedAt).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' })}`
                            : 'Lagres av seg selv'}
                        <button
                            type="button"
                            onClick={() => disconnectSync()}
                            className="focus-ring rounded font-bold hover:underline"
                        >
                            Slutt å lagre fra denne maskinen
                        </button>
                    </p>
                </>
            ) : (
                <>
                    <p className="-mt-2 max-w-3xl text-dempet">
                        Lag en kode på tre ord. Med den får du tilbake poengene og alt du har lest,
                        også på en annen maskin.
                    </p>
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                        <Button onClick={handleCreate} disabled={busy}>
                            {busy ? 'Vent litt ...' : 'Lag en kode'}
                        </Button>
                        <form
                            className="flex min-w-0 flex-wrap gap-2.5"
                            onSubmit={(e) => {
                                e.preventDefault();
                                void handleLogin();
                            }}
                        >
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="rev-fjell-stjerne"
                                aria-label="Koden din"
                                className="focus-ring h-12 w-60 rounded-full border-2 border-blekk bg-side px-5 font-medium text-blekk placeholder:text-dempet"
                            />
                            <Button type="submit" variant="rolig" disabled={busy || !input.trim()}>
                                Jeg har en kode
                            </Button>
                        </form>
                    </div>
                </>
            )}
            {kanHenteGammelt() && (
                <p className="max-w-3xl text-dempet">
                    Brukte du boken da den lå på {GAMMEL_VERT}?{' '}
                    <a
                        href={`https://${GAMMEL_VERT}/min-laering`}
                        className="focus-ring rounded font-bold text-blekk underline"
                    >
                        Hent det du gjorde der
                    </a>
                </p>
            )}
            {message && (
                <p role="status" className="font-bold text-blekk">
                    {message}
                </p>
            )}
        </Section>
    );
};
