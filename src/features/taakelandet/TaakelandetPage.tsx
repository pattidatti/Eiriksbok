// Tåkelandet (`/oving/taakelandet`): en stor, felles verden å utforske, bygge og slåss i.
// Konseptet: docs/Design documents/mmo-konsept.md

import { meldLasting, nullstillLasting } from './lasting';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLayout } from '../../context/LayoutContext';
import { Hud } from './hud';
import { Navnelapp } from './navnelapp';
import {
    hentBilde,
    hentSpiller,
    hentVerden,
    lagreSpiller,
    lagreVerden,
    minNokkel,
    erFlyttet,
    nyeste,
} from './lagring';
import { Nett, kobleTil, type Kontakt } from './nett/nett';
import { stoppLyd } from './lyd';
import { fyllVedForsteTrykk, holdVaaken, morkRamme } from './telefon';
import { ANTALL_NAVN, folkenavn } from './regler/navn';
import { nySpiller } from './regler/spiller';
import { egenVerden } from './samfunn';
import { gjettBilde, nivaAv, taalerRikt, type Bildevalg } from './scene/grafikk';
import { pust } from './scene/forhaand';
import { ikoner } from './scene/ikoner';
import { Forord } from './skjerm/forord';
import { Start } from './skjerm/start';
import { Velkommen } from './skjerm/velkommen';
import { tegnet } from './skjerm/tegnet';
import { kle, skyndStoff } from './drakt/stoff';
import { BYMIDT, NYBY, PORTER } from './regler/nyby';
import { Spill } from './spill';
import { Vinduer } from './vinduer';
import './taakelandet.css';

// `?by=ny` setter deg ved østporten til Mørkvard, alene og på en kopi, og ingenting lagres. `&hus=ekte` bytter til
// husene fra Klokkeheim, og `&natt` begynner om kvelden.
{
    const valg = new URLSearchParams(location.search);
    NYBY.prove = valg.get('by') === 'ny';
    NYBY.ekte = valg.get('hus') === 'ekte';
    NYBY.natt = valg.has('natt');
}
const beroring = () => matchMedia('(pointer: coarse)').matches;

/** Hvor pent bildet skal være: det eleven har valgt, eller det maskinen ser ut til å tåle. */
const velgBilde = (): Bildevalg => {
    const valg = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
    if (valg?.has('hoy')) return 'vanlig';
    if (valg?.has('lav')) return 'enkel';
    const v = valg?.has('pluss')
        ? 'pluss'
        : valg?.has('ultra')
          ? 'ultra'
          : valg?.has('topp')
            ? 'hoy'
            : (hentBilde() ?? gjettBilde());
    // Høy og Ultra krever et skjermkort som kan huske lys sterkere enn hvitt.
    return nivaAv(v) > 1 && !taalerRikt() ? 'vanlig' : v;
};
/** Adressen til tjeneren. Er den ikke satt, spiller du alene. */
const tjeneren = () => {
    const prove = import.meta.env.DEV && new URLSearchParams(location.search).get('tjener');
    return prove || (import.meta.env.VITE_TAAKELANDET as string | undefined) || null;
};
/** Finner eleven og verden, hos tjeneren hvis den svarer. */
const finnFram = async () => {
    if (NYBY.prove) return iNybyen();
    const adresse = tjeneren();
    if (adresse) {
        const url = `${adresse}?n=${encodeURIComponent(minNokkel())}`,
            svar = await kobleTil(url),
            kopi = hentSpiller('felles');
        if (typeof svar !== 'string') {
            const sp = nyeste(svar.start.s, kopi, hentSpiller(), erFlyttet());
            return { sp, w: svar.start.w, hvor: 'felles' as const, nett: { ...svar, url } };
        }
        // Uten kontakt spiller du videre på kopien. Den sendes inn neste gang.
        const w = hentVerden('felles')?.w;
        if (kopi && w) return { sp: kopi, w, hvor: 'felles' as const, si: svar, url };
        return { ...alene(), si: svar, url };
    }
    return alene();
};
const tall = (n: number) => Math.floor(Math.random() * n);
/** En kopi av eleven, rett utenfor østporten i prøvebyen. */
const iNybyen = () => {
    const sp = hentSpiller('felles') ?? hentSpiller() ?? nySpiller(folkenavn(0), 1),
        [ost] = PORTER;
    Object.assign(sp, { x: BYMIDT.x + ost.x + 33, z: BYMIDT.z + ost.z - 22 });
    for (const k of ['iland', 'hilst', 'mottatt', 'lagd:sverd1']) sp.gjort[k] ||= 1;
    return { sp, w: egenVerden(), hvor: 'alene' as const };
};
const alene = () => {
    const v = hentVerden();
    return {
        sp: hentSpiller() ?? nySpiller(folkenavn(tall(ANTALL_NAVN)), tall(1e6)),
        w: v?.w ?? egenVerden(),
        timer: v?.timer,
        hvor: 'alene' as const,
    };
};
type Funn = Awaited<ReturnType<typeof finnFram>> & {
    nett?: Kontakt & { url: string };
    timer?: number;
    si?: string;
    /** Adressen vi prøver igjen på mens eleven spiller alene. */
    url?: string;
};
/** Når en hel klasse åpner spillet på likt, kan nettet være for tregt for noen. De skal ikke bli sittende
 * alene hele timen, så vi prøver igjen mens de spiller. Hviler verden, er det ingen vits i. */
const finnSeinere = async (s: Spill, f: Funn & { url: string }, borte: () => boolean) => {
    for (let vent = 10; !borte() && !/hviler/.test(f.si ?? ''); vent = Math.min(120, vent * 1.6)) {
        await new Promise((ok) => setTimeout(ok, vent * 1000 * (0.7 + Math.random() * 0.6)));
        if (borte()) return;
        if (document.hidden) continue;
        const svar = await kobleTil(f.url);
        if (typeof svar === 'string') {
            f.si = svar;
            continue;
        }
        const { sp } = s,
            fraTjener = svar.start.s,
            felles = f.hvor === 'felles',
            best = nyeste(fraTjener, felles ? sp : null, felles ? null : sp, erFlyttet());
        // Er figuren hos tjeneren en annen eller kommet lenger, bytter vi ikke midt i spillet. Den hentes neste gang.
        if (borte() || best === fraTjener || (!felles && sp.teig)) return svar.ws.close();
        if (felles) sp.teig = fraTjener.teig;
        s.samfunn.nyVerden(svar.start.w);
        s.lagre = () => {
            lagreSpiller(sp, 'felles');
            lagreVerden(s.samfunn.w, 'felles');
        };
        s.nett = new Nett(s, svar.ws, f.url, svar.start);
        s.nett.begynn(svar.ko);
        return s.nett.seint();
    }
};

export function TaakelandetPage() {
    const { setHideHeader } = useLayout();
    const lerret = useRef<HTMLCanvasElement>(null),
        overlegg = useRef<HTMLDivElement>(null),
        side = useRef<HTMLDivElement>(null);
    const [spill, settSpill] = useState<{ s: Spill; ikon: Record<string, string> } | null>(null),
        /** Sida med trollet er bladd om, og verden er klar til å synes. */
        [bla, settBla] = useState(false),
        [klar, settKlar] = useState(false),
        [feil, settFeil] = useState(false),
        /** Det som ligger lagret, så navnet står der før verden er begynt på. */
        [lagret] = useState(() => hentSpiller('felles') ?? hentSpiller('alene')),
        /** Prøvene i nettleseren går rett inn, uten å trykke på «Spill». */
        [prove] = useState(() => new URLSearchParams(location.search).has('prove'));
    const spillNaa = useCallback(() => {
        const s = spill?.s;
        if (!s) return;
        s.dekk(false);
        // Den nye har boka liggende klar. De andre får turen inn over landet.
        if (s.tavle.s.flyr !== 'bok') {
            s.holdIgjen(false);
            s.flyInn();
        }
        settBla(true);
    }, [spill?.s]);
    useEffect(() => {
        setHideHeader(true);
        return () => setHideHeader(false);
    }, [setHideHeader]);
    useEffect(() => {
        kle(side.current!);
        const slipp = [morkRamme(), holdVaaken(), fyllVedForsteTrykk(side.current!)];
        return () => slipp.forEach((f) => f());
    }, []);
    useEffect(() => {
        let s: Spill | null = null,
            borte = false;
        const lagre = () => {
            s?.lagre?.();
            s?.nett?.lagre();
        };
        const begynn = async () => {
            // Vent ett bilde, så eleven ser at noe skjer mens landet bygges.
            nullstillLasting();
            const [f] = await Promise.all([finnFram() as Promise<Funn>, tegnet()]);
            if (borte) return f.nett?.ws.close();
            const { sp, w, hvor } = f;
            try {
                s = await Spill.lag(lerret.current!, overlegg.current!, sp, w, velgBilde());
            } catch (e) {
                // Nettleseren har ikke 3D, eller den er slått av.
                if (import.meta.env.DEV) console.error(e);
                f.nett?.ws.close();
                return settFeil(true);
            }
            if (borte) {
                f.nett?.ws.close();
                return s.dispose();
            }
            meldLasting(0.1, 'Tegner fjell og daler', 0.6);
            s.beroring = beroring();
            if (f.nett) {
                s.nett = new Nett(s, f.nett.ws, f.nett.url, f.nett.start);
                s.nett.begynn(f.nett.ko);
            }
            // Verden venter ikke på deg: åtte timer borte er én dag i spillet.
            if (f.timer) s.samfunn.varBorte(f.timer / 8);
            if (f.si) s.tavle.si(`${f.si} Du spiller alene.`, 'varsel');
            if (NYBY.natt) s.himmel.klokke = 20;
            if (!NYBY.prove)
                s.lagre = () => {
                    lagreSpiller(sp, hvor);
                    lagreVerden(w, hvor);
                };
            // Startskjermen ligger over til eleven trykker «Spill». Boka til den nye gjøres klar under den.
            if (!prove) {
                s.dekk(true);
                if (s.erNy) s.flyInn();
                else s.holdIgjen(true);
            }
            // Boka først. Landet bygges ferdig bak den, mens eleven velger navn og hår.
            settSpill({ s, ikon: {} });
            skyndStoff();
            await pust();
            await s.klargjor();
            if (borte) return;
            // Prøvene i nettleseren venter på denne. Da går alt av seg selv.
            if (import.meta.env.DEV) (window as unknown as { __taake: Spill }).__taake = s;
            settKlar(true);
            if (prove) settBla(true);
            const den = s;
            if (!f.nett && f.url) void finnSeinere(s, { ...f, url: f.url }, () => borte);
            await ikoner((ikon) => !borte && settSpill({ s: den, ikon }));
        };
        void begynn();
        window.addEventListener('pagehide', lagre);
        return () => {
            borte = true;
            window.removeEventListener('pagehide', lagre);
            s?.dispose();
            stoppLyd();
        };
    }, [prove]);
    return (
        <div className="taake" ref={side}>
            <i className="taake-stoffer" aria-hidden />
            <canvas ref={lerret} className="verden" />
            <i className={`taake-slor ${klar ? 'borte' : ''}`} aria-hidden />
            <div ref={overlegg} className="taake-overlegg" />
            {spill && (
                <>
                    {/* Linja og bildet av deg tegner på skjermkortet. Bak startskjermen ville det låst «Spill». */}
                    {(prove || bla) && (
                        <>
                            <Hud s={spill.s} ikon={spill.ikon} beroring={beroring()} />
                            <Vinduer s={spill.s} ikon={spill.ikon} />
                        </>
                    )}
                    {/* Boka gjøres klar under startskjermen, så den er der straks eleven trykker «Spill». */}
                    <div inert={!prove && !bla}>
                        <Forord s={spill.s} />
                    </div>
                    <Navnelapp />
                </>
            )}
            <Start ferdig={bla}>
                {feil ? (
                    <p>
                        Nettleseren din klarer ikke å vise 3D akkurat nå. Prøv å lukke andre faner,
                        eller bruk en annen maskin. <Link to="/spill">Tilbake til Spill</Link>
                    </p>
                ) : prove ? null : (
                    <Velkommen s={spill?.s ?? null} lagret={lagret} spill={spillNaa} />
                )}
            </Start>
        </div>
    );
}
