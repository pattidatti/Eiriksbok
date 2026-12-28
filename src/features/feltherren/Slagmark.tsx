// Selve slaget, over hele skjermen. Eleven kjøper hæren, stiller opp og leder den på samme
// bord. Simuleringen lever i en ref. React får bare vite om den noen ganger i sekundet.

import { useCallback, useEffect, useRef, useState } from 'react';
import {
    FastForward,
    Home,
    Lightbulb,
    Minus,
    Pause,
    Play,
    Shield,
    Undo2,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import { Bord, NAERMEST, RundKnapp, type Kamera, type Ramme } from './bord';
import { lagDom, type Dom } from './dom';
import {
    Effekter,
    myk,
    tegnFlagg,
    tegnUtenfor,
    tegnHaand,
    tegnHensikt,
    tegnVarsel,
    utrop,
    utropMedNavn,
} from './effekter';
import { ENHET_TYPER, ENHETER, prisPaa, tell } from './enheter';
import {
    flokkTil,
    langsHaeren,
    spre,
    fiendeVed,
    jevn,
    langsStrek,
    lengdeAv,
    treigestFart,
} from './formasjon';
import { EnhetIkon, Soldater } from './ikoner';
import { useLerret } from './lerret';
import { Vaer } from './Vaer';
import { LYD, settStemning } from './lyd';
import { Opptak } from './opptak';
import { Reprise } from './Reprise';
import { Resultat, type Framdrift } from './Resultat';
import {
    giHold,
    giOrdre,
    giVei,
    kampklar,
    kampkraft,
    lagSlag,
    samleFlokk,
    STEG,
    stegEtterpaa,
    stegSlag,
    type Slag,
} from './sim';
import { Time, type Leksjon } from './skolen';
import { medHaer } from './felttog';
import { stillOpp, stillOppFiender, type SlagData, type Sted } from './slagene';
import { maaSnus, useSkjermform } from './skjerm';
import { Stemningsmaaler } from './stemning';
import { lagModellbord } from './stiler/modellbord';
import { skoletempo, tempo } from './tempo';
import { vurder, type Vurdering } from './vurder';
import { hentTerreng, treffer, Tegner, type Visning } from './tegn';
import { avstand, BREDDE, HOYDE, KANT, KART, klem, naermesteFrie } from './terreng';
import type { Enhet, EnhetType, Kart, Oppstilt, Punkt } from './typer';

/** Så fort går klokka i slaget i forhold til ekte tid. */
const ROLIG = 0.5;
/** Hastighetsknappen går gjennom disse. */
const FARTER = [1, 2, 4];
/** Valget følger med fra brett til brett. */
let sisteFart = 1;
/** På skolen er det få å styre, så der kan tida gå fortere. */
const ROLIG_TIME = 0.9;
/** I de små slagene er det noen få å passe på. */
const ROLIG_LITE = 0.7;
/** Mens eleven tegner, står tida nesten stille. */
const TEGNER = 0.08;
/** En strek som er kortere enn dette, er bare en skjelving i hånda. */
const MIN_STREK = 36;
/** Så langt fra en valgt avdeling kan en strek mot en fiende begynne og likevel være veien dens. */
const NESTEN = 110;
const MAKS_AVDELINGER = 14;
/** Ett trykk på forstørrelsesglasset. */
const ZOOM = 1.6;
/** Så nær kanten av skjermen skyver en strek kartet videre, og så fort (piksler i sekundet). */
const KANTSONE = 46;
const SKYV = 520;
/** Så lenge vises hvert råd i planen, i sekunder. */
const TRIKS_TID = 3.6;

const PILTASTER: Record<string, [number, number]> = {
    ArrowLeft: [90, 0],
    ArrowRight: [-90, 0],
    ArrowUp: [0, 90],
    ArrowDown: [0, -90],
};

type Fase = 'oppstilling' | 'kamp' | 'ferdig';

/** Enten en øvelse på skolen eller et slag. */
export type Oppdrag = { leksjon: Leksjon; data?: never } | { data: SlagData; leksjon?: never };

interface Hud {
    egen: number;
    fiende: number;
    igjen: number;
    antall: Record<EnhetType, number>;
    /** Alle de valgte er av dette slaget. */
    valgtType: EnhetType | 'alle' | null;
    iKamp: boolean;
    kanHolde: boolean;
    tekst: string;
    lysAlle: boolean;
    lysHold: boolean;
    lysType?: EnhetType;
}

const lesHud = (slag: Slag, valgte: Set<number>, time: Time | null): Hud => {
    const mine = slag.enheter.filter((e) => e.side === 0 && kampklar(e));
    const mineValgte = mine.filter((e) => valgte.has(e.id));
    const typer = new Set(mineValgte.map((e) => e.type));
    const antall = tell(mine.map((e) => e.type));
    const alleAv = mineValgte.length > 0 && typer.size === 1 && mineValgte[0].type;
    return {
        egen: kampkraft(slag, 0),
        fiende: kampkraft(slag, 1),
        igjen: Math.max(0, slag.oppsett.tidsgrense - slag.tid),
        antall,
        valgtType:
            mine.length > 0 && mineValgte.length === mine.length
                ? 'alle'
                : alleAv && antall[alleAv] === mineValgte.length
                  ? alleAv
                  : null,
        iKamp: mineValgte.some((e) => e.tilstand === 'kamp'),
        kanHolde: mineValgte.some((e) => !e.holder),
        tekst: time?.tekst ?? '',
        lysAlle: !!time?.steg.alle,
        lysHold: !!time?.steg.hold,
        lysType: time?.steg.type,
    };
};

/** Luft rundt soldatene: plass til flagget over dem og til plata og hånda under. */
const LUFT = { x: 130, over: 130, under: 110 };
/** I slagene trenger eleven plass til å ri rundt. */
const ROMSLIG = { x: 210, over: 170, under: 150 };
const rundt = (punkter: Punkt[], luft = LUFT): Ramme => {
    const x = punkter.map((p) => p.x);
    const y = punkter.map((p) => p.y);
    return {
        x1: Math.max(0, Math.min(...x) - luft.x),
        y1: Math.max(0, Math.min(...y) - luft.over),
        x2: Math.min(BREDDE, Math.max(...x) + luft.x),
        y2: Math.min(HOYDE, Math.max(...y) + luft.under),
    };
};
const rammeFor = (l: Leksjon) =>
    rundt([
        ...l.egne,
        ...l.fiender,
        ...(l.flagg ?? []),
        ...l.steg.flatMap((s) => s.vis?.via ?? []),
    ]);
/** Rammen vokser med dem som går ut av den, men den krymper aldri. */
const utvid = (r: Ramme, slag: Slag): Ramme => {
    const inne = slag.enheter.filter(
        (e) => kampklar(e) && (e.x < r.x1 || e.x > r.x2 || e.y < r.y1 + 60 || e.y > r.y2 - 30)
    );
    if (!inne.length) return r;
    const ny = rundt(inne);
    const ut = {
        x1: Math.min(r.x1, ny.x1),
        y1: Math.min(r.y1, ny.y1),
        x2: Math.max(r.x2, ny.x2),
        y2: Math.max(r.y2, ny.y2),
    };
    const likt = (Object.keys(ut) as (keyof Ramme)[]).every((k) => Math.abs(ut[k] - r[k]) < 1);
    return likt ? r : ut;
};

const flate = (r: Ramme) => (r.x2 - r.x1) * (r.y2 - r.y1);
/**
 * I et slag følger kameraet hærene. Det går nærmere når de samler seg, men bare når det
 * er mye å vinne på det, så bildet ligger i ro det meste av tida.
 */
const foelg = (r: Ramme | undefined, slag: Slag): Ramme | undefined => {
    // Kameraet må ikke røpe noen som ligger skjult.
    const synlige = slag.enheter.filter((e) => kampklar(e) && !(e.side === 1 && e.skjult));
    if (!synlige.length) return r;
    const ny = rundt(synlige, ROMSLIG);
    if (!r) return ny;
    const ute = synlige.some(
        (e) => e.x < r.x1 + 40 || e.x > r.x2 - 40 || e.y < r.y1 + 60 || e.y > r.y2 - 40
    );
    return ute || flate(ny) < flate(r) * 0.72 ? ny : r;
};

const SKOLESTED: Sted = { kart: 'sletta', navn: '', plan: 'ingen', fiendeX: 0, soneX: 0 };

type Props = Oppdrag & {
    /** Svarer med den nye graden hvis eleven ble forfremmet. */
    onVant: (dom?: Dom, slag?: Slag) => string | undefined;
    onNeste: () => void;
    onMeny: () => void;
    /** Hvor eleven er på skolen: øvelsene i denne leiren, og om de er klart. */
    framdrift?: Framdrift;
};

export function Slagmark({ leksjon, data, onVant, onNeste, onMeny, framdrift }: Props) {
    const [sted, setSted] = useState<Sted>(data?.steder[0] ?? SKOLESTED);
    const kart = leksjon?.kart ?? (KART[sted.kart] as Kart);
    const nyttSlag = (egne: Oppstilt[], paa = sted) =>
        lagSlag({
            kart: leksjon?.kart ?? KART[paa.kart],
            egne,
            fiender: leksjon?.fiender ?? stillOppFiender(data!.fiender, paa),
            plan: leksjon?.plan ?? paa.plan,
            hjelpNabo: true,
            tidsgrense: data?.tidsgrense ?? 300,
            vedTid: data?.vedTid ?? 1,
            froe: Math.floor(Math.random() * 1e9),
        });
    const iRekke = (typer: EnhetType[], paa: Sted) =>
        medHaer(stillOpp(typer, 0, Math.min(460, paa.soneX - 60), paa.kart), data?.haer);
    const [start] = useState(() => ({
        slag: nyttSlag(leksjon?.egne ?? iRekke(data!.tomStart ? [] : data!.forslag, sted)),
        time: leksjon ? new Time(leksjon) : null,
        effekter: new Effekter(),
        // Ett sett som deles med tegneren. Det endres på stedet, aldri byttes ut.
        valgte: new Set<number>(),
    }));
    /** På skolen er det få soldater. Da kan de tegnes litt større. */
    const storrelse = leksjon?.storrelse ?? (data?.skole ? 1.15 : 1);
    const slagRef = useRef<Slag>(start.slag);
    const timeRef = useRef<Time | null>(start.time);
    const effekterRef = useRef(start.effekter);
    const valgteRef = useRef(start.valgte);
    const tegnerRef = useRef<Tegner | null>(null);
    /** Har eleven flyttet på noen selv? Da stiller vi dem ikke opp på nytt. */
    const flyttetRef = useRef(false);
    const oppstiltRef = useRef<Oppstilt[]>([]);
    const visningRef = useRef<Visning>({
        valgte: start.valgte,
        oppstilling: !leksjon,
        soneX: sted.soneX,
        storrelse,
    });
    const lerretRef = useRef<HTMLCanvasElement>(null);
    const kartRef = useRef<HTMLDivElement>(null);
    const opplestRef = useRef<HTMLParagraphElement>(null);
    const kameraRef = useRef<Kamera>(null);
    const [naert, setNaert] = useState(1);
    /** På skolen er det få soldater på en stor mark. Da rammer kameraet inn der det skjer. */
    const [ramme, setRamme] = useState<Ramme | undefined>(() => leksjon && rammeFor(leksjon));
    /** Eleven styrer fritt. På resten av skolen viser hånda hva som skal gjøres. */
    const fritt = !!data || !!leksjon.kamp;

    const [fase, setFase] = useState<Fase>(leksjon ? 'kamp' : 'oppstilling');
    const [pause, setPause] = useState(false);
    const [fart, setFart] = useState(sisteFart);
    /** Ser eleven slaget om igjen? */
    const [ser, setSer] = useState(false);
    const opptakRef = useRef(new Opptak());
    /** Øker for hvert nytt forsøk, så marka blir ren igjen. */
    const [runde, setRunde] = useState(0);
    const [hud, setHud] = useState<Hud>(() => lesHud(start.slag, start.valgte, start.time));
    const [resultat, setResultat] = useState<{
        vant: boolean;
        tekst: string;
        dom?: Dom;
        grad?: string;
    } | null>(null);
    /** Hvilket råd i planen som vises nå. */
    const [triks, setTriks] = useState<number | null>(null);
    const [tapt, setTapt] = useState(false);
    /** Ingen har gjort noe på en stund. */
    const [venter, setVenter] = useState(false);
    const drag = useRef<{
        fra: Punkt;
        enhet?: Enhet;
        flyttet: boolean;
        nyValgt: boolean;
        boks: boolean;
        punkter: Punkt[];
    } | null>(null);
    /** Der pekeren er på skjermen. */
    const pekerRef = useRef<Punkt>({ x: 0, y: 0 });
    /** Pekere som flytter på kartet i stedet for soldatene: to fingre, eller høyre museknapp. */
    const grepRef = useRef({ fingre: new Map<number, Punkt>(), paa: false });
    const triksRef = useRef({ nr: null as number | null, tid: 0 });
    useEffect(() => {
        triksRef.current = { nr: triks, tid: 0 };
        if (triks === null) return;
        const neste = setTimeout(
            () => setTriks((triks + 1) % data!.triks!.length),
            TRIKS_TID * 1000
        );
        return () => clearTimeout(neste);
    }, [triks, data]);
    /** Vurderingen av fienden streken peker på akkurat nå. */
    const varselRef = useRef<{ id: number; v: Vurdering } | null>(null);
    const styring = useRef({ fase, pause, fart, ser });
    useEffect(() => {
        styring.current = { fase, pause, fart, ser };
    }, [fase, pause, fart, ser]);

    const friskHud = useCallback(
        () => setHud(lesHud(slagRef.current, valgteRef.current, timeRef.current)),
        []
    );

    const avslutt = useRef<(slag: Slag) => void>(() => {});
    useEffect(() => {
        avslutt.current = (slag) => {
            const time = timeRef.current;
            const dom = data && lagDom(slag, data);
            const vant = dom ? dom.vant : !!time?.klart;
            const laerdom = leksjon ?? data?.skole;
            setFase('ferdig');
            kameraRef.current?.hjem();
            valgteRef.current.clear();
            LYD[!vant ? 'tap' : data ? 'seier' : 'klar']();
            let grad: string | undefined;
            if (vant) {
                effekterRef.current.konfetti();
                grad = onVant(dom, slag);
            }
            setTapt(!vant);
            // Eleven skal få se at de flykter og at soldatene jubler, før plata kommer.
            setTimeout(
                () =>
                    setResultat({
                        vant,
                        // Øvelsene gir bare én stjerne, og får den lille plata.
                        dom: laerdom ? undefined : dom,
                        grad,
                        tekst: laerdom ? laerdom[vant ? 'laert' : 'hint'] : dom!.grunn,
                    }),
                !vant ? 1500 : data ? 2600 : 900
            );
        };
    });

    useLerret(lerretRef);
    const form = useSkjermform();

    // Spilløkka.
    useEffect(() => {
        const lerret = lerretRef.current!;
        const ctx = lerret.getContext('2d')!;
        const stil = lagModellbord();
        const grunn = hentTerreng(stil, kart);
        kartRef.current!.prepend(grunn);
        const tegner = new Tegner(grunn, stil);
        tegnerRef.current = tegner;
        const fx = effekterRef.current;
        fx.stoevfarge = kart.vaer === 'snoe' ? '#ffffff' : '#dccb9a';
        const rolig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const ropt = new Map<string, number>();
        /** Når hver avdeling sist slåss. De slipper og tar tak igjen hele tiden, men braker sammen bare én gang. */
        const sistKamp = new Map<number, number>();
        let lestHendelser = slagRef.current.hendelser.length;
        let forrigeTid = performance.now();
        let rest = 0;
        let nesteHud = 0;
        let nesteKlirr = 0;
        let sistePil = -1;
        let haandTid = -0.5;
        let stille = 0;
        let spoling = 1;
        let ferdigTid = 0;
        let nesteTromme = 0;
        let slagNr = 0;
        let treg = 0;
        let ramme = 0;
        const stemning = new Stemningsmaaler();
        let nesteStemning = 0;
        let piletreff = 0;
        const side = (x: number) => (x / BREDDE) * 2 - 1;

        /** Lyd og ord for det som nettopp skjedde. */
        const svar = (slag: Slag, naa: number) => {
            if (slag.hendelser.length < lestHendelser) lestHendelser = 0;
            for (; lestHendelser < slag.hendelser.length; lestHendelser++) {
                const h = slag.hendelser[lestHendelser];
                const u = utrop(slag, h);
                const nokkel = h.slag + h.id;
                if (!u || slag.tid - (ropt.get(nokkel) ?? -99) < 5) continue;
                ropt.set(nokkel, slag.tid);
                fx.rop(u.tekst, slag.enheter[h.id], u.bra, leksjon?.storrelse);
                LYD[u.bra ? 'bra' : 'aau']();
                if (opplestRef.current)
                    opplestRef.current.textContent = utropMedNavn(slag, h) ?? '';
            }
            const slaass: Enhet[] = [];
            for (const e of slag.enheter) {
                if (e.tilstand === 'kamp') {
                    slaass.push(e);
                    const ny = naa - (sistKamp.get(e.id) ?? -Infinity) > 4000;
                    sistKamp.set(e.id, naa);
                    if (ny) {
                        LYD.stot(side(e.x));
                        if (e.type === 'rytter') LYD.hester(side(e.x));
                    }
                }
            }
            // Trommene går mens hærene marsjerer, og raskere når de slåss.
            if (fritt && naa > nesteTromme && styring.current.fase === 'kamp') {
                const andel = slaass.length / Math.max(1, slag.enheter.filter(kampklar).length);
                const gaar = slag.enheter.some((e) => e.tilstand === 'marsj');
                nesteTromme = naa + (slaass.length ? 430 - andel * 130 : 620);
                if (slaass.length || gaar) LYD.tromme(andel, slagNr++ % 4 !== 0);
            }
            if (slaass.length && naa > nesteKlirr) {
                nesteKlirr = naa + 90 + (Math.random() * 520) / Math.min(4, slaass.length);
                LYD.klirr(side(slaass[Math.floor(Math.random() * slaass.length)].x));
            }
            const pil = slag.pilskurer[slag.pilskurer.length - 1];
            if (pil && pil.tid > sistePil + 0.25) {
                sistePil = pil.tid;
                LYD.piler(side(pil.fra.x));
                piletreff = naa + 650;
            }
            if (piletreff && naa > piletreff) {
                piletreff = 0;
                if (pil) LYD.nedslag(side(pil.til.x));
            }
        };

        /** Er eleven nært på og tegner mot kanten, følger kartet med. */
        const skyvIKanten = (dt: number) => {
            const r = lerret.getBoundingClientRect();
            const { x, y } = pekerRef.current;
            const mot = (p: number, lengde: number) =>
                (p < KANTSONE ? 1 : p > lengde - KANTSONE ? -1 : 0) * SKYV * dt;
            const [dx, dy] = [mot(x - r.left, r.width), mot(y - r.top, r.height)];
            if (dx || dy) kameraRef.current?.flytt(dx, dy);
        };

        const bilde = (naa: number) => {
            ramme = requestAnimationFrame(bilde);
            // Klokka kan ligge litt foran bildet når terrenget nettopp er malt.
            const dt = Math.max(0, Math.min(0.1, (naa - forrigeTid) / 1000));
            forrigeTid = naa;
            if (styring.current.ser) return;
            // Klarer ikke maskinen 25 bilder i sekundet over tid, ryker pynten.
            treg = Math.max(0, treg + (dt > 0.04 ? dt : -dt * 2));
            if (treg > 3) lerret.closest('.fh')?.classList.add('fh-enkel');
            if (drag.current?.flyttet) skyvIKanten(dt);
            const slag = slagRef.current;
            const time = timeRef.current;
            const s = styring.current;
            const staar = s.pause || maaSnus();
            const visning = visningRef.current;
            let gikk = 0;
            if (s.fase !== 'oppstilling' && !staar) {
                const fart =
                    (data ? ROLIG : fritt ? ROLIG_LITE : ROLIG_TIME) *
                    (s.fase === 'kamp' ? s.fart : 1);
                const fryst = s.fase === 'kamp' && time?.steg.frys;
                // Er det langt til fienden og ingen ordre på vei, går tida fortere.
                const planlegger = visning.tegnet || visning.valgte.size > 0 || time?.steg.vis;
                const mot =
                    s.fase !== 'kamp' || planlegger
                        ? 1
                        : fritt
                          ? tempo(slag)
                          : skoletempo(slag, leksjon!.spolKamp);
                spoling +=
                    (mot - spoling) *
                    (mot < spoling ? 1 - Math.exp(-dt * 9) : 1 - Math.exp(-dt * 2));
                // Seieren avgjøres i sakte film.
                if (s.fase === 'ferdig') ferdigTid += dt;
                else ferdigTid = 0;
                const sakte = data && !rolig && s.fase === 'ferdig' && ferdigTid < 0.9 ? 0.35 : 1;
                gikk = fryst ? 0 : dt * sakte * spoling * (visning.tegnet ? TEGNER : fart);
                rest += gikk;
                while (rest >= STEG) {
                    rest -= STEG;
                    if (s.fase === 'ferdig' || slag.vinner !== null) stegEtterpaa(slag);
                    else {
                        stegSlag(slag);
                        opptakRef.current.taOpp(slag);
                    }
                }
                if (s.fase === 'kamp') {
                    if (time) {
                        const { nr } = time;
                        const flagg = time.tatt.size;
                        time.oppdater(slag, valgteRef.current, gikk);
                        if (time.tatt.size > flagg) LYD.bra();
                        if (time.nr !== nr) {
                            haandTid = -0.5;
                            friskHud();
                        }
                    }
                    if (slag.vinner !== null || time?.klart || time?.tapt) {
                        styring.current = { ...s, fase: 'ferdig' };
                        avslutt.current(slag);
                    }
                    svar(slag, naa);
                }
            }
            if (naa > nesteStemning) {
                nesteStemning = naa + 150;
                const { fase } = styring.current;
                settStemning(
                    stemning.les(
                        slag,
                        {
                            fase,
                            vant: slag.vinner === 0,
                            pause: staar && fase === 'kamp',
                            tegner: !!visning.tegnet && fase === 'kamp',
                            skole: !fritt,
                            oldtid: !!data && /^(ft-|cannae)/.test(data.id),
                            vaer: kart.vaer,
                        },
                        naa / 1000
                    )
                );
            }
            // Står begge hærene og venter, trenger eleven en påminnelse om oppdraget.
            const sistePil = slag.pilskurer[slag.pilskurer.length - 1]?.tid ?? -9;
            const roNaa =
                data &&
                s.fase === 'kamp' &&
                !visning.tegnet &&
                slag.tid - sistePil > 3 &&
                slag.enheter.every((e) => e.tilstand === 'klar' || e.tilstand === 'borte');
            stille = roNaa ? stille + (staar ? 0 : dt) : 0;
            const vinner = slag.vinner ?? (time?.klart ? 0 : undefined);
            visning.jubel = s.fase === 'ferdig' && !rolig ? vinner : undefined;
            visning.oppstilling = s.fase === 'oppstilling';
            if (visning.merke) visning.merke.alder += dt;
            lerret.closest('.fh')?.classList.toggle('fh-tegner', !!visning.tegnet);
            const r = kartRef.current!.getBoundingClientRect();
            const px = lerret.width / lerret.clientWidth;
            const skala = (r.width / BREDDE) * px;
            ctx.setTransform(skala, 0, 0, skala, r.left * px, r.top * px);
            tegner.tegn(ctx, slag, visning, dt, naa / 1000);
            leksjon?.flagg?.forEach((f, i) =>
                tegnFlagg(ctx, f, !!time?.tatt.has(i), rolig ? 0 : naa / 1000)
            );
            if (s.fase === 'kamp')
                tegnHensikt(ctx, slag, rolig ? 0.4 : naa / 1000, visning.storrelse);
            const { nr: raad } = triksRef.current;
            if (raad !== null && s.fase === 'oppstilling') {
                triksRef.current.tid += dt;
                const andel = rolig ? 1 : klem(triksRef.current.tid / 1.5, 0, 1);
                for (const { vei, fiende } of data!.triks![raad].piler ?? []) {
                    const hele = jevn(myk(vei), 8);
                    const punkter = hele.slice(0, Math.max(3, Math.round(hele.length * andel)));
                    stil.tegnPlan(ctx, { slag: 'sti', punkter, plasser: [], angrip: !!fiende });
                }
            }
            if (!rolig) fx.stoev(slag, gikk);
            fx.tegn(ctx, staar ? 0 : dt);
            // Er eleven nært på, viser en pil ved kanten hvor det slåss utenfor bildet.
            if (s.fase === 'kamp') {
                ctx.setTransform(px, 0, 0, px, 0, 0);
                const flate = { b: lerret.clientWidth, h: lerret.clientHeight };
                for (const e of slag.enheter)
                    if (e.side === 0 && e.tilstand === 'kamp')
                        tegnUtenfor(
                            ctx,
                            {
                                x: r.left + (e.x * r.width) / BREDDE,
                                y: r.top + (e.y * r.height) / HOYDE,
                            },
                            flate,
                            rolig ? 0 : naa / 1000
                        );
                ctx.setTransform(skala, 0, 0, skala, r.left * px, r.top * px);
            }
            const varsel = varselRef.current;
            if (varsel && visning.tegnet)
                tegnVarsel(ctx, slag.enheter[varsel.id], varsel.v, visning.storrelse);
            const { trykk } = time?.steg ?? {};
            const vis =
                trykk === undefined ? time?.steg.vis : { fra: trykk, via: [slag.enheter[trykk]] };
            if (vis && s.fase === 'kamp' && !visning.tegnet && !staar) {
                haandTid += dt;
                const enhet = (id?: number) => (id === undefined ? [] : [slag.enheter[id]]);
                if (haandTid > 0)
                    tegnHaand(
                        ctx,
                        [...enhet(vis.fra), ...(vis.via ?? []), ...enhet(vis.til)],
                        haandTid
                    );
            } else if (
                data?.skole &&
                data.ferdigHaer &&
                data.steder.length === 1 &&
                s.fase === 'oppstilling' &&
                !flyttetRef.current
            ) {
                haandTid += dt;
                const [e] = slag.enheter;
                if (haandTid > 0 && !drag.current)
                    tegnHaand(ctx, [e, { x: e.x - 60, y: e.y - 100 }], haandTid);
            } else haandTid = Math.min(haandTid, -0.3);
            if (naa > nesteHud) {
                nesteHud = naa + 200;
                // Fem sekunder om gangen, så skiltet ikke ligger over soldatene.
                setVenter(stille > 7 && (stille - 7) % 20 < 5);
                friskHud();
                // Går noen ut av bildet, følger kameraet med. Ikke mens eleven tegner, da skal alt ligge i ro.
                // I slagene venter det også til ingen er valgt, for da er eleven i gang med å sikte.
                if (data) {
                    if (s.fase === 'ferdig') setRamme(undefined);
                    else if (s.fase === 'kamp' && !staar && !drag.current && !visning.valgte.size)
                        setRamme((r) => foelg(r, slag));
                } else if (!drag.current) setRamme((r) => r && utvid(r, slag));
            }
        };
        ramme = requestAnimationFrame(bilde);
        return () => {
            cancelAnimationFrame(ramme);
            grunn.remove();
        };
    }, [kart, friskHud, leksjon, data, fritt, runde, form]);

    const velg = useCallback(
        (ider: number[], leggTil = false) => {
            if (!leggTil) valgteRef.current.clear();
            for (const id of ider) valgteRef.current.add(id);
            friskHud();
        },
        [friskHud]
    );
    const velgType = useCallback(
        (type?: EnhetType) =>
            velg(
                slagRef.current.enheter
                    .filter((e) => e.side === 0 && kampklar(e) && (!type || e.type === type))
                    .map((e) => e.id)
            ),
        [velg]
    );
    const finger = useRef(false);
    const finn = (slag: Slag, p: Punkt, side: 0 | 1) => {
        // En finger trenger 24 piksler, også når kartet er lite.
        const bredde = kartRef.current?.clientWidth || BREDDE;
        const minst = finger.current ? (24 * BREDDE) / bredde : 0;
        return treffer(slag, p, side, visningRef.current.storrelse, minst);
    };
    const valgte = () =>
        slagRef.current.enheter.filter((e) => valgteRef.current.has(e.id) && kampklar(e));

    const send = (til: Punkt, relativtTil?: Punkt) => {
        const mine = valgte();
        if (!mine.length) return;
        const slag = slagRef.current;
        const iKamp = styring.current.fase === 'kamp';
        const fiende = iKamp ? finn(slag, til, 1) : undefined;
        visningRef.current.merke = { ...til, alder: 0, angrip: !!fiende };
        if (fiende) {
            for (const e of mine) giOrdre(slag, e, { slag: 'angrip', id: fiende.id });
            LYD.angrip();
            return;
        }
        // De beholder plassen sin i forhold til hverandre.
        const fra = relativtTil ?? {
            x: mine.reduce((s, e) => s + e.x, 0) / mine.length,
            y: mine.reduce((s, e) => s + e.y, 0) / mine.length,
        };
        const treigest = treigestFart(mine);
        if (iKamp) LYD.ordre();
        else flyttetRef.current = true;
        if (iKamp) {
            for (const { id, x, y } of flokkTil(kart, mine, fra, til))
                giOrdre(slag, slag.enheter[id], { slag: 'gaa', x, y }, treigest);
            samleFlokk(mine);
        } else {
            for (const e of mine) {
                const p = { x: e.x + til.x - fra.x, y: e.y + til.y - fra.y };
                const q = naermesteFrie(kart, { x: klem(p.x, KANT, sted.soneX - 12), y: p.y });
                // Hver avdeling trenger sin egen plass.
                const opptatt = slag.enheter.some(
                    (f) => f.side === 0 && !valgteRef.current.has(f.id) && avstand(f, q) < 30
                );
                if (!opptatt && q.x < sted.soneX) Object.assign(e, { x: q.x, y: q.y, post: q });
            }
        }
    };

    const fallTilbake = () => {
        LYD.tilbake();
        for (const e of valgte()) {
            giOrdre(slagRef.current, e, {
                slag: 'gaa',
                ...naermesteFrie(kart, { x: e.x - 190, y: e.y }),
            });
        }
        velg([]);
    };

    const holdStand = () => {
        LYD.hold();
        const steg = timeRef.current?.steg;
        const hvem = steg?.hold ? slagRef.current.enheter.filter((e) => e.side === 0) : valgte();
        // På skolen er det bare fotfolket som skal stå.
        for (const e of hvem) if (!steg?.hold || e.type !== 'rytter') giHold(slagRef.current, e);
        velg([]);
    };

    const egneNaa = (): Oppstilt[] =>
        slagRef.current.enheter
            .filter((e) => e.side === 0)
            .map(({ type, x, y, retning, styrke, mot, erfaring }) => ({
                type,
                x,
                y,
                retning,
                styrke,
                mot,
                erfaring,
            }));

    /** Setter opp marka på nytt med disse avdelingene. */
    const settUt = (egne: Oppstilt[], paa = sted) => {
        slagRef.current = nyttSlag(egne, paa);
        opptakRef.current = new Opptak();
        valgteRef.current.clear();
        tegnerRef.current?.glem();
        visningRef.current.soneX = paa.soneX;
        friskHud();
    };

    const kjop = (type: EnhetType) => {
        const egne = egneNaa();
        LYD.velg();
        if (!flyttetRef.current) {
            settUt(iRekke([...egne.map((e) => e.type), type], sted));
            return;
        }
        // Eleven har stilt opp selv. Den nye får den nærmeste ledige plassen.
        const onsket = { x: sted.soneX - 60, y: HOYDE / 2 };
        let best: Punkt = onsket;
        let langt = Infinity;
        for (let x = 50; x < sted.soneX - 20; x += 28) {
            for (let y = 60; y < HOYDE - 40; y += 28) {
                const p = naermesteFrie(kart, { x, y });
                const d = avstand(p, onsket);
                if (d < langt && egne.every((e) => avstand(e, p) > 52)) {
                    best = p;
                    langt = d;
                }
            }
        }
        settUt([...egne, { type, x: best.x, y: best.y }]);
    };
    const fjern = (type: EnhetType) => {
        const egne = egneNaa();
        egne.splice(egne.map((e) => e.type).lastIndexOf(type), 1);
        LYD.trykk();
        settUt(
            flyttetRef.current
                ? egne
                : iRekke(
                      egne.map((e) => e.type),
                      sted
                  )
        );
    };
    const byttSted = (ny: Sted) => {
        LYD.trykk();
        flyttetRef.current = false;
        setSted(ny);
        kameraRef.current?.hjem();
        settUt(
            iRekke(
                egneNaa().map((e) => e.type),
                ny
            ),
            ny
        );
    };

    const begynn = () => {
        LYD.start();
        setTriks(null);
        kameraRef.current?.hjem();
        oppstiltRef.current = egneNaa();
        settUt(oppstiltRef.current);
        setPause(false);
        setFase('kamp');
    };
    const igjen = () => {
        LYD.trykk();
        timeRef.current = leksjon ? new Time(leksjon) : null;
        settUt(leksjon?.egne ?? oppstiltRef.current);
        setResultat(null);
        setRamme(leksjon && rammeFor(leksjon));
        kameraRef.current?.hjem();
        setPause(false);
        setFase(leksjon ? 'kamp' : 'oppstilling');
        setRunde((r) => r + 1);
    };
    /** Nærmere dem eleven har valgt. Er ingen valgt, går vi mot hæren første gang. */
    const naermere = () => {
        const hvem = valgte();
        const om = hvem.length
            ? hvem
            : naert > 1
              ? []
              : slagRef.current.enheter.filter((e) => e.side === 0 && kampklar(e));
        const snitt = (k: 'x' | 'y') => om.reduce((sum, e) => sum + e[k], 0) / om.length;
        kameraRef.current?.zoomTil(ZOOM, om.length ? { x: snitt('x'), y: snitt('y') } : undefined);
    };

    // Tastaturet: snarveier for dem som vil gå fort fram.
    const taster = useRef<(e: KeyboardEvent) => void>(() => {});
    useEffect(() => {
        taster.current = (e) => {
            if (e.ctrlKey || e.metaKey || e.altKey || fase === 'ferdig') return;
            // Mellomrom på en knapp skal trykke på knappen.
            const knapp = document.activeElement instanceof HTMLButtonElement;
            const type = ENHET_TYPER[Number(e.key) - 1];
            if (type) velgType(type);
            else if (e.key === 'a' || e.key === 'A') velgType();
            else if (e.key === 'Escape') velg([]);
            else if (e.key === '+') naermere();
            else if (e.key === '-') kameraRef.current?.zoomTil(1 / ZOOM);
            else if (e.key === '0') kameraRef.current?.hele();
            else if (PILTASTER[e.key]) kameraRef.current?.flytt(...PILTASTER[e.key]);
            else if (fase === 'kamp' && e.key === ' ' && !knapp) setPause((p) => !p);
            else if (fase === 'kamp' && (e.key === 'f' || e.key === 'F')) fallTilbake();
            else if (fase === 'kamp' && (e.key === 'h' || e.key === 'H')) holdStand();
            else return;
            e.preventDefault();
        };
    });
    useEffect(() => {
        const lytt = (e: KeyboardEvent) => taster.current(e);
        window.addEventListener('keydown', lytt);
        return () => window.removeEventListener('keydown', lytt);
    }, []);

    const synligeFiender = () =>
        slagRef.current.enheter.filter((e) => e.side === 1 && kampklar(e) && !e.skjult);
    // Der fienden er, så rekka vender riktig vei.
    const fiendeMidt = (): Punkt => {
        const synlige = synligeFiender();
        if (!synlige.length) return { x: BREDDE, y: HOYDE / 2 };
        const snittAv = (k: 'x' | 'y') => synlige.reduce((s, e) => s + e[k], 0) / synlige.length;
        return { x: snittAv('x'), y: snittAv('y') };
    };

    const plasserLangs = (punkter: Punkt[]) =>
        spre(
            kart,
            langsStrek(punkter, valgte(), fiendeMidt()).map((q) => ({
                ...q,
                x: fase === 'oppstilling' ? Math.min(q.x, sted.soneX - 14) : q.x,
            }))
        );

    /** Eleven har tegnet en rekke: alle valgte stiller seg langs streken. */
    const stillLangs = (punkter: Punkt[]) => {
        const mine = valgte();
        const slag = slagRef.current;
        const fart = treigestFart(mine);
        const plasser = plasserLangs(punkter);
        const fiender = fase === 'kamp' ? synligeFiender() : [];
        LYD[plasser.some((q) => fiendeVed(q, fiender)) ? 'angrip' : 'ordre']();
        if (fase === 'oppstilling') flyttetRef.current = true;
        for (const { id, x, y, retning } of plasser) {
            const e = slag.enheter[id];
            const fiende = fiendeVed({ x, y }, fiender);
            if (fase === 'oppstilling') Object.assign(e, { x, y, retning, post: { x, y } });
            else if (fiende) giOrdre(slag, e, { slag: 'angrip', id: fiende.id });
            else {
                giOrdre(slag, e, { slag: 'gaa', x, y }, fart);
                e.vend = retning;
            }
        }
        if (fase === 'kamp') samleFlokk(mine.filter((e) => e.ordre.slag === 'gaa'));
    };

    /** Eleven har tegnet en vei: alle valgte følger den, side om side. */
    const foelgVei = (punkter: Punkt[], fra: Punkt) => {
        const mine = valgte();
        const slag = slagRef.current;
        const slutt = punkter[punkter.length - 1];
        const fiende = finn(slag, slutt, 1);
        const vei = jevn(punkter, 34).slice(1);
        LYD[fiende ? 'angrip' : 'ordre']();
        const maal = flokkTil(kart, mine, fra, slutt);
        for (const [nr, e] of mine.entries()) {
            const { x, y } = maal[nr];
            const egen = vei.map((p, i) => {
                const andel = (i + 1) / vei.length;
                // Skal de angripe, samler de seg mot målet i stedet for å gå i bredden.
                if (fiende)
                    return naermesteFrie(kart, {
                        x: p.x + (e.x - fra.x) * (1 - andel),
                        y: p.y + (e.y - fra.y) * (1 - andel),
                    });
                // Ellers glir de mot sin egen plass mens de følger veien.
                if (andel === 1) return { x, y };
                return naermesteFrie(kart, {
                    x: p.x + (e.x - fra.x) * (1 - andel) + (x - slutt.x) * andel,
                    y: p.y + (e.y - fra.y) * (1 - andel) + (y - slutt.y) * andel,
                });
            });
            giVei(slag, e, egen, fiende ? Infinity : treigestFart(mine), fiende?.id);
        }
        if (!fiende) samleFlokk(mine);
        visningRef.current.merke = { ...slutt, alder: 0, angrip: !!fiende };
    };

    // Pekeren: trykk velger. Dra fra en avdeling tegner veien dens. Dra på marka
    // tegner en rekke når noen er valgt, og velger flere når ingen er det.
    const sisteTrykk = useRef<{ id: number; tid: number }>({ id: -1, tid: 0 });
    const punkt = (e: React.PointerEvent): Punkt => {
        const r = kartRef.current!.getBoundingClientRect();
        return {
            x: klem(((e.clientX - r.left) / r.width) * BREDDE, 0, BREDDE),
            y: klem(((e.clientY - r.top) / r.height) * HOYDE, 0, HOYDE),
        };
    };
    const ned = (e: React.PointerEvent) => {
        if (fase === 'ferdig') return;
        const her = { x: e.clientX, y: e.clientY };
        pekerRef.current = her;
        const grep = grepRef.current;
        if (e.isPrimary) grep.fingre.clear();
        finger.current = e.pointerType === 'touch';
        if (e.button !== 0 || (finger.current && grep.fingre.size)) {
            // Nå gjelder det kartet. Streken eleven var i gang med, var ikke ment.
            avbrytDrag();
            grep.paa = true;
            grep.fingre.set(e.pointerId, her);
            e.currentTarget.setPointerCapture(e.pointerId);
            return;
        }
        grep.paa = false;
        grep.fingre.set(e.pointerId, her);
        // Uten fokus her ville mellomrom trykket på knappen eleven brukte sist.
        (document.activeElement as HTMLElement | null)?.blur();
        e.currentTarget.setPointerCapture(e.pointerId);
        const p = punkt(e);
        if (timeRef.current?.tegnerRekke) {
            // Hele hæren følger streken, også om eleven har mistet valget eller begynner på en av dem.
            velgType();
            drag.current = { fra: p, flyttet: false, nyValgt: false, boks: false, punkter: [p] };
            return;
        }
        const enhet = finn(slagRef.current, p, 0);
        const nyValgt = !!enhet && !valgteRef.current.has(enhet.id);
        if (enhet && nyValgt) {
            velg([enhet.id], e.shiftKey);
            LYD.velg();
        }
        const boks = !enhet && (e.shiftKey || !valgte().length);
        drag.current = { fra: p, enhet, flyttet: false, nyValgt, boks, punkter: [p] };
    };
    /**
     * Ender streken på en fiende, er det et angrep, ikke en rekke. Da holder det at den
     * begynte i nærheten av noen som er valgt.
     */
    const naerValgt = (fra: Punkt, til: Punkt): Enhet | undefined => {
        if (fase !== 'kamp' || !finn(slagRef.current, til, 1)) return undefined;
        const [best] = valgte().sort((a, b) => avstand(a, fra) - avstand(b, fra));
        return best && avstand(best, fra) < NESTEN ? best : undefined;
    };
    /** Hvem som skal gå langs streken. Ingen betyr at den er en rekke de skal stille seg opp på. */
    const foerer = (d: { fra: Punkt; enhet?: Enhet }, punkter: Punkt[]): Enhet | undefined => {
        const til = punkter[punkter.length - 1];
        if (!d.enhet) return naerValgt(d.fra, til);
        const rekke = data && !finn(slagRef.current, til, 1) && langsHaeren(punkter, valgte());
        return rekke ? undefined : d.enhet;
    };
    /** To fingre: avstanden mellom dem zoomer, og midten av dem drar kartet. */
    const flyttKart = (e: React.PointerEvent) => {
        const { fingre } = grepRef.current;
        if (!fingre.has(e.pointerId)) return;
        const les = () => {
            const alle = [...fingre.values()].slice(0, 2);
            const n = alle.length;
            return {
                x: alle.reduce((s, q) => s + q.x, 0) / n,
                y: alle.reduce((s, q) => s + q.y, 0) / n,
                spenn: n > 1 ? Math.max(20, avstand(alle[0], alle[1])) : 1,
            };
        };
        const foer = les();
        fingre.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const naa = les();
        kameraRef.current?.flytt(naa.x - foer.x, naa.y - foer.y);
        const r = e.currentTarget.getBoundingClientRect();
        if (naa.spenn !== foer.spenn)
            kameraRef.current?.zoom(naa.spenn / foer.spenn, {
                x: naa.x - r.left,
                y: naa.y - r.top,
            });
    };
    const slipp = (e: React.PointerEvent) => {
        const grep = grepRef.current;
        grep.fingre.delete(e.pointerId);
        if (!grep.paa) return false;
        // Fingeren som er igjen, skal ikke plutselig tegne en strek.
        if (!grep.fingre.size) grep.paa = false;
        return true;
    };
    const beveg = (e: React.PointerEvent) => {
        pekerRef.current = { x: e.clientX, y: e.clientY };
        if (grepRef.current.paa) return flyttKart(e);
        if (grepRef.current.fingre.has(e.pointerId))
            grepRef.current.fingre.set(e.pointerId, pekerRef.current);
        const p = punkt(e);
        const d = drag.current;
        if (!d) return;
        if (!d.flyttet && avstand(d.fra, p) < 9) return;
        d.flyttet = true;
        const v = visningRef.current;
        if (d.boks) {
            v.boks = [d.fra, p];
            return;
        }
        if (d.enhet && fase === 'oppstilling') {
            send(p, d.enhet);
            v.merke = undefined;
            return;
        }
        if (avstand(d.punkter[d.punkter.length - 1], p) > 7) d.punkter.push(p);
        const punkter = [...d.punkter, p];
        const enhet = foerer(d, punkter);
        const fiende = enhet && finn(slagRef.current, p, 1);
        if (fiende) {
            // Retningen de kommer fra, er det siste stykket av streken.
            const fra = [...punkter].reverse().find((q) => avstand(q, fiende) > 50) ?? punkter[0];
            varselRef.current = {
                id: fiende.id,
                v: vurder(slagRef.current, valgte(), fiende, fra),
            };
        } else varselRef.current = null;
        if (enhet) {
            // Vis hvor hver av dem havner. Framme snur de seg mot fienden.
            const mot = fiendeMidt();
            const plasser = fiende
                ? []
                : flokkTil(kart, valgte(), enhet, p).map((q) => ({
                      ...q,
                      retning: Math.atan2(mot.y - q.y, mot.x - q.x),
                  }));
            v.tegnet = { slag: 'sti', punkter, plasser, angrip: !!fiende };
        } else {
            const plasser = plasserLangs(punkter);
            const fiender = fase === 'kamp' ? synligeFiender() : [];
            const angrip = plasser.some((q) => fiendeVed(q, fiender));
            v.tegnet = { slag: 'linje', punkter, plasser, angrip };
        }
    };
    const opp = (e: React.PointerEvent) => {
        if (slipp(e)) return;
        const d = drag.current;
        avbrytDrag();
        if (!d) return;
        const p = punkt(e);
        if (!d.flyttet) {
            if (timeRef.current?.tegnerRekke) return;
            if (!d.enhet) return send(p);
            // To raske trykk velger alle av samme slag.
            const naa = e.timeStamp;
            const dobbelt =
                sisteTrykk.current.id === d.enhet.id && naa - sisteTrykk.current.tid < 400;
            sisteTrykk.current = { id: d.enhet.id, tid: naa };
            if (dobbelt) velgType(d.enhet.type);
            else if (!d.nyValgt) velg([d.enhet.id]);
            return;
        }
        if (!d.boks) {
            if (d.enhet && fase === 'oppstilling') return;
            const punkter = [...d.punkter, p];
            const enhet = foerer(d, punkter);
            if (enhet) foelgVei(punkter, enhet);
            else if (lengdeAv(punkter) < MIN_STREK) {
                if (!timeRef.current?.tegnerRekke) send(p);
                return;
            } else stillLangs(punkter);
            // Ordren er gitt. Slipp valget, så neste drag på marka velger noen nye.
            velg([]);
            return;
        }
        const [x1, x2] = [Math.min(d.fra.x, p.x), Math.max(d.fra.x, p.x)];
        const [y1, y2] = [Math.min(d.fra.y, p.y), Math.max(d.fra.y, p.y)];
        velg(
            slagRef.current.enheter
                .filter(
                    (q) =>
                        q.side === 0 &&
                        kampklar(q) &&
                        q.x > x1 - 12 &&
                        q.x < x2 + 12 &&
                        q.y > y1 - 12 &&
                        q.y < y2 + 12
                )
                .map((q) => q.id),
            e.shiftKey
        );
    };
    /** Avdelingene som følger med fra før i felttoget, kan ikke byttes bort. */
    const fast = (t: EnhetType) => data?.haer?.filter((a) => a.type === t).length ?? 0;
    const avbrytDrag = () => {
        drag.current = null;
        const v = visningRef.current;
        v.tegnet = v.boks = undefined;
        varselRef.current = null;
    };

    const typer = ENHET_TYPER.filter((t) => hud.antall[t] > 0);
    const flere = typer.reduce((sum, t) => sum + hud.antall[t], 0) > 1;
    const iKamp = fase === 'kamp';
    const minutter = `${Math.floor(hud.igjen / 60)}:${String(Math.floor(hud.igjen % 60)).padStart(2, '0')}`;
    const kjopt = ENHET_TYPER.flatMap((t) => Array<EnhetType>(hud.antall[t]).fill(t));
    const gull = data ? data.budsjett - prisPaa(kjopt) : 0;
    /** Det som er til salgs. */
    const kort = data?.ferdigHaer ? [] : ENHET_TYPER.filter((t) => data?.maks?.[t] !== 0);
    const kanKjope = (t: EnhetType) =>
        ENHETER[t].kost <= gull &&
        kjopt.length < MAKS_AVDELINGER &&
        hud.antall[t] < (data?.maks?.[t] ?? Infinity);

    return (
        <>
            <Bord
                venstre={
                    <>
                        <RundKnapp navn="Til kartet" onClick={onMeny}>
                            <Home size={22} />
                        </RundKnapp>
                        {fase !== 'ferdig' && flere && (
                            <>
                                <RundKnapp
                                    navn="Velg alle"
                                    trykket={hud.valgtType === 'alle'}
                                    className={`mt-3 ${(hud.lysAlle || (venter && !hud.valgtType)) && hud.valgtType !== 'alle' ? 'fh-lys' : ''}`}
                                    onClick={() => {
                                        LYD.velg();
                                        velgType();
                                    }}
                                >
                                    <span className="text-base">Alle</span>
                                </RundKnapp>
                                {typer.length > 1 &&
                                    typer.map((t) => (
                                        <RundKnapp
                                            key={t}
                                            navn={`Velg ${ENHETER[t].navn.toLowerCase()}`}
                                            trykket={hud.valgtType === t}
                                            className={
                                                hud.lysType === t && hud.valgtType !== t
                                                    ? 'fh-lys'
                                                    : ''
                                            }
                                            onClick={() => {
                                                LYD.velg();
                                                velgType(t);
                                            }}
                                        >
                                            <EnhetIkon type={t} className="h-7 w-7" />
                                        </RundKnapp>
                                    ))}
                            </>
                        )}
                    </>
                }
                hoyre={
                    <>
                        {fase !== 'ferdig' && (
                            <>
                                <RundKnapp
                                    navn="Nærmere"
                                    className="mt-3"
                                    onClick={naermere}
                                    av={naert >= NAERMEST}
                                >
                                    <ZoomIn size={22} />
                                </RundKnapp>
                                {naert > 1 && (
                                    <RundKnapp
                                        navn="Hele marka"
                                        onClick={() => kameraRef.current?.hele()}
                                    >
                                        <ZoomOut size={22} />
                                    </RundKnapp>
                                )}
                            </>
                        )}
                        {fase === 'oppstilling' && data?.triks ? (
                            <RundKnapp
                                navn={triks === null ? 'Vis et triks' : 'Skjul trikset'}
                                trykket={triks !== null}
                                className={`mt-3 ${tapt && triks === null ? 'fh-lys' : ''}`}
                                onClick={() => {
                                    LYD.trykk();
                                    setTriks(triks === null ? 0 : null);
                                }}
                            >
                                <Lightbulb size={23} />
                            </RundKnapp>
                        ) : (
                            iKamp && (
                                <>
                                    {/* I øvelsene står tida stille til eleven er klar */}
                                    {fritt && (
                                        <RundKnapp
                                            navn={pause ? 'Fortsett' : 'Pause'}
                                            trykket={pause}
                                            className="mt-3"
                                            onClick={() => setPause(!pause)}
                                        >
                                            {pause ? <Play size={22} /> : <Pause size={22} />}
                                        </RundKnapp>
                                    )}
                                    <RundKnapp
                                        navn={`Fart: ${fart} ganger`}
                                        trykket={fart > 1}
                                        onClick={() => {
                                            LYD.trykk();
                                            sisteFart =
                                                FARTER[(FARTER.indexOf(fart) + 1) % FARTER.length];
                                            setFart(sisteFart);
                                        }}
                                    >
                                        <span className="flex flex-col items-center text-sm leading-none">
                                            <FastForward size={19} />
                                            {fart}×
                                        </span>
                                    </RundKnapp>
                                </>
                            )
                        )}
                    </>
                }
                bunn={
                    fase === 'oppstilling' && (
                        <div className="fh-lite fh-brett flex shrink-0 items-center justify-center gap-3">
                            {kort.map((t) => (
                                <div key={t} className="fh-kortplass">
                                    <button
                                        type="button"
                                        className={`fh-kort ${data?.skole && !kjopt.length ? 'fh-lys' : ''}`}
                                        disabled={!kanKjope(t)}
                                        onClick={() => kjop(t)}
                                        aria-label={`Kjøp ${ENHETER[t].navn.toLowerCase()} for ${ENHETER[t].kost} gull. ${ENHETER[t].kort}. Du har ${hud.antall[t]}.`}
                                    >
                                        <Soldater type={t} />
                                        <span className="flex flex-col items-start leading-tight">
                                            <span className="text-lg font-extrabold">
                                                {ENHETER[t].navn}
                                            </span>
                                            <span className="text-sm font-semibold">
                                                {ENHETER[t].kort}
                                            </span>
                                            <span className="font-extrabold">
                                                <span className="fh-mynt" /> {ENHETER[t].kost}
                                            </span>
                                        </span>
                                    </button>
                                    {hud.antall[t] > 0 && (
                                        <span className="fh-kort-antall" aria-hidden="true">
                                            {hud.antall[t]}
                                        </span>
                                    )}
                                    {hud.antall[t] > fast(t) && (
                                        <button
                                            type="button"
                                            aria-label={`Ta bort én: ${ENHETER[t].navn.toLowerCase()}`}
                                            className="fh-rund absolute -top-8 left-0.5 !h-9 !min-w-9 !p-0"
                                            onClick={() => fjern(t)}
                                        >
                                            <Minus size={18} strokeWidth={4} />
                                        </button>
                                    )}
                                </div>
                            ))}
                            <div className="flex flex-col items-center gap-1 pl-3">
                                {kort.length > 0 && (
                                    <span
                                        className="fh-gull text-2xl font-extrabold"
                                        aria-label={`${gull} gull igjen`}
                                    >
                                        <span className="fh-mynt" /> {gull}
                                    </span>
                                )}
                                <button
                                    type="button"
                                    className={`fh-knapp ${kjopt.length && !kort.some(kanKjope) ? 'fh-lys' : ''}`}
                                    disabled={!kjopt.length}
                                    onClick={begynn}
                                >
                                    Kjemp!
                                </button>
                            </div>
                        </div>
                    )
                }
                over={
                    <>
                        {data && runde === 0 && fase === 'oppstilling' && (
                            <div className="fh-aapning fh-lite" aria-hidden="true">
                                <span className="fh-tittel">{data.navn}</span>
                                <p>{data.aar}</p>
                            </div>
                        )}
                        {fase === 'oppstilling' && (
                            <div className="fh-side fh-lite">
                                {data!.steder.length > 1 &&
                                    data!.steder.map((s) => (
                                        <button
                                            key={s.kart}
                                            type="button"
                                            className="fh-rund w-full"
                                            aria-pressed={s.kart === sted.kart}
                                            onClick={() => byttSted(s)}
                                        >
                                            {s.navn}
                                        </button>
                                    ))}
                            </div>
                        )}
                        <div className="fh-lite fh-topp">
                            {iKamp && data && (
                                <Styrke egen={hud.egen} fiende={hud.fiende} tid={minutter} />
                            )}
                            {iKamp && hud.tekst && (
                                <p key={hud.tekst} className="fh-boble" aria-live="polite">
                                    {hud.tekst}
                                </p>
                            )}
                            {fase === 'oppstilling' && (
                                <p key={triks} className="fh-boble" aria-live="polite">
                                    {triks === null ? data!.start : data!.triks![triks].tekst}
                                </p>
                            )}
                            {iKamp && pause && <p className="fh-boble">Pause</p>}
                        </div>
                        {iKamp && (
                            <div className="fh-ordrer">
                                {/* Nede, så skiltet ikke dekker avdelingene øverst. */}
                                {data && venter && !pause && !hud.kanHolde && (
                                    <p className="fh-boble" aria-live="polite">
                                        {data.start}
                                    </p>
                                )}
                                {((fritt && hud.kanHolde) || hud.lysHold) && (
                                    <button
                                        type="button"
                                        className={`fh-knapp fh-tre ${hud.lysHold ? 'fh-lys' : ''}`}
                                        onClick={holdStand}
                                    >
                                        <Shield size={22} /> Hold stand
                                    </button>
                                )}
                                {fritt && hud.iKamp && (
                                    <button
                                        type="button"
                                        className="fh-knapp fh-tre"
                                        onClick={fallTilbake}
                                    >
                                        <Undo2 size={22} /> Trekk dere tilbake
                                    </button>
                                )}
                            </div>
                        )}
                        <p ref={opplestRef} aria-live="polite" className="sr-only" />
                        {resultat && (
                            <Resultat
                                vant={resultat.vant}
                                tekst={resultat.tekst}
                                slag={data && resultat.dom && { data, dom: resultat.dom }}
                                grad={resultat.grad}
                                framdrift={framdrift}
                                onSe={() => {
                                    LYD.trykk();
                                    setSer(true);
                                }}
                                onIgjen={igjen}
                                onTriks={() => {
                                    igjen();
                                    setTriks(0);
                                }}
                                onNeste={() => {
                                    LYD.trykk();
                                    onNeste();
                                }}
                                onMeny={onMeny}
                            />
                        )}
                    </>
                }
                kartRef={kartRef}
                kameraRef={kameraRef}
                ramme={ramme}
                samlet
                onZoom={setNaert}
                foran={
                    <>
                        <canvas
                            ref={lerretRef}
                            className={`absolute inset-0 h-full w-full touch-none ${fase === 'ferdig' ? '' : 'cursor-pointer'}`}
                            role="img"
                            aria-label="Slagmarka, sett ovenfra"
                            onPointerDown={ned}
                            onPointerMove={beveg}
                            onPointerUp={opp}
                            onPointerCancel={(e) => {
                                slipp(e);
                                avbrytDrag();
                            }}
                            onContextMenu={(e) => e.preventDefault()}
                        />
                        <Vaer
                            kart={kart}
                            letter={
                                data && fase !== 'oppstilling'
                                    ? Math.min(1, (data.tidsgrense - hud.igjen) / 45)
                                    : 0
                            }
                        />
                        {data?.kveld && fase !== 'oppstilling' && (
                            <div
                                className="fh-kveld"
                                style={{ opacity: 0.62 * (1 - hud.igjen / data.tidsgrense) ** 1.6 }}
                            />
                        )}
                    </>
                }
            />
            {ser && (
                <Reprise
                    opptak={opptakRef.current}
                    slag={slagRef.current}
                    kart={kart}
                    storrelse={storrelse}
                    onLukk={() => setSer(false)}
                />
            )}
        </>
    );
}

/** Hvem har mest igjen? Blått er eleven, rødt er fienden. */
function Styrke({ egen, fiende, tid }: { egen: number; fiende: number; tid: string }) {
    const andel = (egen / Math.max(0.01, egen + fiende)) * 100;
    return (
        <div className="flex items-center gap-3 rounded-full border-3 border-[#1c120a] bg-[#1c120a]/80 py-1 pr-4 pl-1">
            <div
                className="flex h-5 w-72 overflow-hidden rounded-full bg-[#c23a2b]"
                role="img"
                aria-label={`Du har ${Math.round(egen * 100)} prosent av hæren igjen, fienden ${Math.round(fiende * 100)}`}
            >
                <div
                    className="h-full border-r-3 border-[#1c120a] bg-[#3f82e0] transition-[width] duration-300"
                    style={{ width: `${andel}%` }}
                />
            </div>
            <span className="font-extrabold tabular-nums" aria-label={`Tid igjen: ${tid}`}>
                {tid}
            </span>
        </div>
    );
}
