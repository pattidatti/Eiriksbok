// Det skjermen viser. Spillet skriver, React leser.

import type { Valg } from './bygging';
import { hentLydvalg } from './lagring';
import type { Sjelden, Spor } from './regler/skatter';
import { belonninger } from './regler/evner';
import { type Ferdighet, type Krukke, type Tingen } from './regler/ting';

export type Vindu =
    | null
    | 'sekk'
    | 'deg'
    | 'arbeidsbenk'
    | 'ovn'
    | 'smie'
    | 'gryte'
    | 'runestein'
    | 'toppstein'
    | 'svartbok'
    | 'veihopp'
    | 'marked'
    | 'mester'
    | 'bank'
    | 'kart'
    | 'tomt'
    /** En ledig tomt. Her sier du ja. */
    | 'ledigtomt'
    | 'vertshus'
    | 'krukkebok'
    | 'meny'
    | 'teig'
    | 'skyss'
    | 'kartrom'
    | 'nabo'
    | 'speil'
    | 'flytt'
    | 'folk'
    | 'stall'
    | 'falk'
    | 'logg'
    | 'annen'
    | 'bytte';
export type Vinduslag = Exclude<Vindu, null>;
/** Ett vindu fra hver gruppe kan være oppe samtidig. */
export type Gruppe = 'sekk' | 'deg' | 'sted' | 'kart' | 'meny' | 'logg' | 'svartbok';
export const gruppen = (v: Vinduslag): Gruppe =>
    v === 'sekk' || v === 'logg' || v === 'svartbok'
        ? v
        : v === 'deg' || v === 'krukkebok'
          ? 'deg'
          : v === 'kart'
            ? 'kart'
            : v === 'meny' || v === 'folk' || v === 'flytt' || v === 'speil'
              ? 'meny'
              : 'sted';
export type Melding = {
    id: number;
    tekst: string;
    slag: 'god' | 'varsel' | 'vanlig' | 'nyhet';
    ting?: Tingen;
    n?: number;
    /** Svaret på noe eleven nettopp trykket på i et vindu. */
    svar?: boolean;
};
/** Seire og gaver. De vises alltid, også foran et åpent vindu. Et stedsnavn kan vente eller droppes. */
const FEST =
    /slått$|fri$|ditt$|Et stykke land|Glidevinge|^Ulvene|venn$|følge$|Stormfuglen|Hjertestein|Større sekk/;
export type Fall = {
    /** Hvor sekken ligger. Tom når du har den med deg. */
    hvor: string;
    lenge: string;
    igjen: string;
    /** En venn er nær nok til å reise deg opp. */
    hjelp?: string;
};
/** Et vink om hva du kan gjøre. `styr`, `se` og `lop` er musa: høyre knapp, venstre knapp og begge to. */
export type Vink = {
    knapp:
        | 'slag'
        | 'vern'
        | 'hopp'
        | 'rull'
        | 'bygg'
        | 'bruk'
        | 'gaa'
        | 'styr'
        | 'se'
        | 'lop'
        | 'spis';
    tekst: string;
};
export type Skattenytt = {
    id: string;
    navn: string;
    om: string;
    spor: Spor;
    sjelden: Sjelden;
    /** Lyset rundt tingen. */
    farge: string;
};
export type Stand = {
    /** Vinduet som ligger øverst. */
    vindu: Vindu;
    /** Alle de åpne vinduene. Det siste ligger øverst. */
    vinduer: Vinduslag[];
    meldinger: Melding[];
    /** Det som skjer hvis du trykker E. */
    bruk: string;
    /** `opp` er nivået du nettopp nådde. */
    xp: { id: number; f: Ferdighet; n: number; opp?: number }[];
    /** Et nivå som ga deg noe nytt. `fra` er nivået du kom fra. */
    niva: { f: Ferdighet; n: number; fra: number; id: number } | null;
    /** Et nytt kampnivå akkurat nå. */
    opp: { n: number; fra: number; id: number } | null;
    sted: { navn: string; under: string; id: number; fest: boolean; ikon?: string } | null;
    /** Du får noe å pynte deg med, akkurat nå. Figuren holder den over hodet. */
    skatt: Skattenytt | null;
    sjef: { navn: string; liv: number; maks: number; glo?: boolean } | null;
    rom: number;
    /** Du ligger nede. Her står det hva som skjer med sekken din. */
    fall: Fall | null;
    /** Krukka du ville kaste, men ikke har. */
    tomt: { k: Krukke; id: number } | null;
    klar: boolean;
    demp: boolean;
    utenMusikk: boolean;
    /** Telefonen skal ikke riste. */
    utenRist: boolean;
    /** Eleven har bare trackpad. Da viser vinkene taster i stedet for museknapper. */
    trackpad: boolean;
    /** En kort forklaring på hvorfor noe ikke går. */
    tips: string;
    /** Det du holder på å bygge. */
    bygger: Valg | null;
    /** Det du står og lager: nummer `nr` av `av`. */
    lager: { navn: string; ikon: string; nr: number; av: number } | null;
    /** Knappen som passer akkurat nå. Den lyser, og på maskin vises tasten. */
    vink: Vink | null;
    /** Sist skjoldet ble løftet: nummeret, og hvor lenge det er til neste gang. */
    vern: { nr: number; sek: number } | null;
    /** Det samme for hver evne og hver formel. */
    venter: Record<string, { nr: number; sek: number; til: number }>;
    /** Menyen over en rute på linja: krukkene, eller formelen i en av de frie rutene. */
    rutemeny: 'krukke' | number | null;
    /** Det slagknappen vil treffe. */
    slaar: 'vaapen' | 'oks' | 'hakke' | 'hand';
    /** Det hånda plukker nå. */
    haand: Tingen;
    /** Koden som henter figuren til en annen maskin. */
    kode: string;
    /** Lista med ting du kan rope, er åpen. */
    rop: boolean;
    /** Kameraet flyr inn over landet. Da er knappene borte. `bok` er før turen, mens du velger klær. */
    /** `tur` og `land` er båtturen, før og etter at landet kommer til syne. */
    flyr: '' | 'bok' | 'ny' | 'hjem' | 'tur' | 'land';
    /** Det siste slaget du fikk. `side` er retningen på skjermen: 0 er framover, positivt er mot høyre. */
    traff: { id: number; side: number | null } | null;
};
/** Så lenge etter et trykk i et vindu regnes en beskjed som svaret på det, i millisekunder. */
const SVARTID = 900;
export class Tavle {
    s: Stand = {
        vindu: null,
        vinduer: [],
        meldinger: [],
        bruk: '',
        xp: [],
        niva: null,
        opp: null,
        sted: null,
        skatt: null,
        sjef: null,
        rom: 0,
        fall: null,
        tomt: null,
        klar: false,
        ...hentLydvalg(),
        trackpad: false,
        tips: '',
        bygger: null,
        lager: null,
        vink: null,
        vern: null,
        venter: {},
        rutemeny: null,
        slaar: 'vaapen',
        haand: 'urt',
        rop: false,
        kode: '',
        flyr: '',
        traff: null,
    };
    versjon = 0;
    private lyttere = new Set<() => void>();
    private venter = false;
    private nr = 0;
    /** Er det farlig akkurat nå? Da holdes alt stort unna. Spillet setter denne. */
    travelt = () => !!this.s.sjef;
    /** Den første dagen er det nok nytt. Da er et nytt nivå bare ei lita linje. */
    rolig = () => false;
    /** Går kista opp nå, eller viser figuren fram det som lå i den? Da ligger det ingenting oppå. */
    faarSkatt = () => false;
    /** Det du fikk mens du sloss mot en kjempe. Det vises etterpå, så ingenting ligger over kjempa. */
    private spart = {
        ting: new Map<Tingen, { tekst: string; slag: Melding['slag']; n: number }>(),
        xp: new Map<Ferdighet, { n: number; opp?: number }>(),
    };
    /** Meldinger som venter på tur. Det vises én om gangen. */
    private ko: Melding[] = [];
    /** Store ting som venter på tur: navn på steder, gaver og nye nivåer. */
    private stort: ({ sted: NonNullable<Stand['sted']> } | { niva: NonNullable<Stand['niva']> })[] =
        [];
    lytt = (f: () => void) => {
        this.lyttere.add(f);
        return () => this.lyttere.delete(f);
    };
    les = () => this.versjon;
    /** Samler endringene, så skjermen tegnes høyst én gang per bilde. */
    endret() {
        if (this.venter) return;
        this.venter = true;
        queueMicrotask(() => {
            this.venter = false;
            this.versjon++;
            for (const f of this.lyttere) f();
        });
    }
    sett(d: Partial<Stand>) {
        let nytt = false;
        for (const k in d) if (this.s[k as keyof Stand] !== d[k as keyof Stand]) nytt = true;
        if (!nytt) return;
        // Først står navnet på kjempa du slo. Så kommer resten.
        if (this.s.sjef && d.sjef === null) setTimeout(this.visSpart, 4400);
        // Sto det noe stort der da kista gikk opp, får det en ny sjanse etterpå.
        if (d.skatt && !this.s.skatt) {
            const { sted, niva } = this.s;
            if (niva) this.stort.unshift({ niva });
            if (sted?.fest) this.stort.unshift({ sted });
            Object.assign(this.s, { sted: null, niva: null });
            setTimeout(this.visStort, 900);
        }
        if (d.vindu === null && !d.vinduer) d.vinduer = [];
        const for_ = this.s.vindu;
        Object.assign(this.s, d);
        if (this.s.vindu === 'speil') this.vikForSpeilet();
        else if (for_ === 'speil') setTimeout(this.nesteMelding, 400);
        this.endret();
    }
    private visSpart = () => {
        if (this.s.sjef) return;
        const { ting, xp } = this.spart;
        for (const [t, q] of ting) this.si(q.tekst, q.slag, t, q.n, 4200);
        for (const [f, q] of xp) this.fikkXp(f, q.n, 3600, q.opp);
        ting.clear();
        xp.clear();
    };
    si(tekst: string, slag: Melding['slag'] = 'vanlig', ting?: Tingen, n?: number, ms = 0) {
        if (!ting) return this.siFra({ id: ++this.nr, tekst, slag, n });
        if (this.s.sjef) {
            const for_ = this.spart.ting.get(ting)?.n ?? 0;
            return void this.spart.ting.set(ting, { tekst, slag, n: for_ + (n ?? 1) });
        }
        // Samme ting to ganger på rad telles opp i stedet for å fylle skjermen.
        const siste = this.s.meldinger.find((m) => m.ting === ting),
            id = ++this.nr;
        if (siste)
            this.s.meldinger = this.s.meldinger.map((m) =>
                m === siste ? { ...m, id, tekst, n: (m.n ?? 0) + (n ?? 1) } : m
            );
        else {
            // Tingene står først, og det spillet sier, står alltid nederst.
            const l = this.s.meldinger.filter((m) => m.ting);
            this.s.meldinger = [
                ...l.slice(-3),
                { id, tekst, slag, ting, n },
                ...this.s.meldinger.filter((m) => !m.ting),
            ];
        }
        this.endret();
        setTimeout(() => this.fjern(id), ms || 6000);
    }
    private fjern(id: number) {
        const f = this.s.meldinger.filter((m) => m.id !== id);
        if (f.length !== this.s.meldinger.length) this.sett({ meldinger: f });
    }
    /** Eleven trykket på noe i et vindu. Det spillet sier rett etterpå, er svaret på det. */
    trykk() {
        this.trykket = performance.now();
    }
    private trykket = -1e9;
    /** Speilet dekker skjermen. En beskjed som står der, kommer igjen etterpå. */
    private vikForSpeilet() {
        const naa = this.s.meldinger.find((q) => !q.ting);
        if (!naa || naa.slag === 'varsel' || naa.svar) return;
        this.ko.unshift({ ...naa, id: ++this.nr });
        this.s.meldinger = this.s.meldinger.filter((q) => q !== naa);
    }
    private siFra(m: Melding) {
        m.svar = performance.now() - this.trykket < SVARTID;
        // «Sekken er full. Selg noe.» og «Sekken er full. Gå til byen.» er den samme beskjeden.
        const kjerne = (q: Melding) => q.tekst.split(/[.!]/)[0],
            lik = (q: Melding) => !q.ting && kjerne(q) === kjerne(m),
            naa = this.s.meldinger.find((q) => !q.ting);
        if ((naa && lik(naa)) || this.ko.some(lik)) return;
        if (m.slag === 'varsel' && naa && naa.slag !== 'varsel') {
            // Noe gikk ikke. Det må du få vite med en gang, og det andre kan vente.
            this.ko.unshift(m, { ...naa, id: ++this.nr });
            this.s.meldinger = this.s.meldinger.filter((q) => q !== naa);
        } else this.ko.push(m);
        // Blir køen lang, er det de vanlige beskjedene som ryker først.
        const vanlig = this.ko.findIndex((q) => q.slag === 'vanlig');
        if (this.ko.length > 3) this.ko.splice(Math.max(0, vanlig), 1);
        this.nesteMelding();
    }
    private senere?: ReturnType<typeof setTimeout>;
    private nesteMelding = () => {
        if (this.s.meldinger.some((m) => !m.ting)) return;
        if (!this.ko.length) return;
        // Nytt om verden kan vente til kampen er over. Ser du i speilet, slipper bare svar og varsler fram.
        const speiler = this.s.vindu === 'speil',
            travelt = this.travelt(),
            i = this.ko.findIndex(
                (q) =>
                    q.slag === 'varsel' ||
                    ((!speiler || q.svar) && !(travelt && q.slag === 'nyhet'))
            );
        if (i < 0) {
            clearTimeout(this.senere);
            this.senere = setTimeout(this.nesteMelding, 1500);
            return;
        }
        const [m] = this.ko.splice(i, 1);
        this.sett({ meldinger: [...this.s.meldinger, m] });
        // Lange setninger tar lengre tid å lese. Venter det flere, går det litt fortere.
        const ms = 1500 + m.tekst.length * 55;
        setTimeout(
            () => {
                this.fjern(m.id);
                setTimeout(this.nesteMelding, 200);
            },
            Math.min(6500, m.slag === 'nyhet' ? ms * 1.4 : ms) * (this.ko.length > 1 ? 0.75 : 1)
        );
    };
    fikkXp(f: Ferdighet, n: number, ms = 5000, opp?: number) {
        if (this.s.sjef) {
            const q = this.spart.xp.get(f);
            return void this.spart.xp.set(f, { n: (q?.n ?? 0) + n, opp: opp ?? q?.opp });
        }
        // Det du fikk av det samme nettopp, legges sammen, så du rekker å se hva du har fått.
        const for_ = this.s.xp.find((x) => x.f === f),
            id = ++this.nr;
        this.s.xp = [
            ...this.s.xp.filter((x) => x !== for_),
            { id, f, n: Math.round(n) + (for_?.n ?? 0), opp: opp ?? for_?.opp },
        ].slice(-4);
        this.endret();
        setTimeout(() => this.sett({ xp: this.s.xp.filter((x) => x.id !== id) }), ms);
    }
    /** `fra` er nivået du kom fra. Går du flere nivåer på en gang, skal ingen evne bli borte. */
    nyttNiva(f: Ferdighet, n: number, fra = n - 1) {
        // Bare et nivå som gir deg noe nytt, er verdt å stoppe opp for. Resten er ei lita linje.
        const nytt = !this.rolig() && belonninger(f).some((b) => b.niva > fra && b.niva <= n);
        if (!nytt || this.travelt()) this.fikkXp(f, 0, 5000, n);
        if (!nytt) return;
        const venter = this.stort.find((q) => 'niva' in q && q.niva.f === f);
        if (venter && 'niva' in venter) fra = Math.min(fra, venter.niva.fra);
        this.stort = this.stort.filter((q) => q !== venter);
        this.stort.push({ niva: { f, n, fra, id: ++this.nr } });
        this.visStort();
    }
    nyttSted(navn: string, under: string, ikon?: string) {
        const fest = !!ikon || FEST.test(navn);
        // Navnet på stedet skal ikke ligge over dem du slåss mot.
        if (!fest && this.travelt()) return this.si(`${navn}. ${under}`);
        this.stort = this.stort.filter((q) => !('sted' in q) || q.sted.fest);
        const sted = { navn, under, fest, ikon, id: ++this.nr };
        if (fest) this.stort.unshift({ sted });
        else this.stort.push({ sted });
        this.visStort();
    }
    private venterStort = false;
    /** Viser én stor ting om gangen. Nivåer venter til det er rolig. */
    private visStort = () => {
        const q = this.stort[0];
        if (!q || this.s.sted || this.s.niva) return;
        const opp = !!this.s.opp;
        // En skatt du nettopp har fått, skal ingen beskjed ligge oppå.
        if (opp || this.s.skatt || this.faarSkatt() || ('niva' in q && this.travelt())) {
            if (this.venterStort) return;
            this.venterStort = true;
            setTimeout(() => {
                this.venterStort = false;
                this.visStort();
            }, 900);
            return;
        }
        this.stort.shift();
        this.sett(q);
        const id = 'sted' in q ? q.sted.id : q.niva.id;
        setTimeout(
            () => (this.s.sted?.id === id || this.s.niva?.id === id) && this.videre(),
            'sted' in q ? 4200 : 4600
        );
    };
    /** Ferdig med det som vises. Trykker du, slipper du å vente. */
    videre() {
        this.sett({ sted: null, niva: null });
        setTimeout(this.visStort, 150);
    }
    /** Du har ikke den krukka. Beltet dirrer litt, og det holder. */
    /** Ventetida på en evne eller en formel begynner nå. */
    vent(navn: string, sek: number) {
        this.ventenr++;
        this.sett({
            venter: {
                ...this.s.venter,
                [navn]: { nr: this.ventenr, sek, til: performance.now() + sek * 1000 },
            },
        });
    }
    private ventenr = 0;
    mangler(k: Krukke) {
        const id = ++this.nr;
        this.sett({ tomt: { k, id } });
        setTimeout(() => this.s.tomt?.id === id && this.sett({ tomt: null }), 700);
    }
}
/** Vises det noe stort akkurat nå, som skal foran et åpent vindu? */
export const gevinst = (s: Stand) => !!s.niva || !!s.sted?.fest;
