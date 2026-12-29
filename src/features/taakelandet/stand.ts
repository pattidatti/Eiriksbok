// Det skjermen viser. Spillet skriver, React leser.

import type { Valg } from './bygging';
import { hentLydvalg } from './lagring';
import type { Sjelden, Spor } from './regler/skatter';
import type { Ferdighet, Tingen } from './regler/ting';

export type Vindu =
    | null
    | 'sekk'
    | 'arbeidsbenk'
    | 'ovn'
    | 'smie'
    | 'gryte'
    | 'marked'
    | 'bank'
    | 'tavle'
    | 'kart'
    | 'tomt'
    | 'vertshus'
    | 'krukkebok'
    | 'meny'
    | 'teig'
    | 'skyss'
    | 'kartrom'
    | 'nabo'
    | 'speil'
    | 'flytt'
    | 'folk';
export type Melding = {
    id: number;
    tekst: string;
    slag: 'god' | 'varsel' | 'vanlig' | 'nyhet';
    ting?: Tingen;
    n?: number;
};
export type Vink = { knapp: 'slag' | 'hopp' | 'rull' | 'bygg'; tekst: string };
export type Skattenytt = {
    id: string;
    navn: string;
    om: string;
    spor: Spor;
    sjelden: Sjelden;
    /** Lyset rundt tingen. */
    farge: string;
    /** Tingen er nummer `nr` av `av` i samlingen. */
    nr: number;
    av: number;
};
export type Stand = {
    vindu: Vindu;
    meldinger: Melding[];
    /** Det som skjer hvis du trykker E. */
    bruk: string;
    xp: { id: number; f: Ferdighet; n: number }[];
    niva: { f: Ferdighet; n: number; id: number } | null;
    sted: { navn: string; under: string; id: number } | null;
    /** Du får en ting til samlingen, akkurat nå. Figuren holder den over hodet. */
    skatt: Skattenytt | null;
    sjef: { navn: string; liv: number; maks: number; glo?: boolean } | null;
    rom: number;
    slaatt: boolean;
    klar: boolean;
    demp: boolean;
    utenMusikk: boolean;
    /** Telefonen skal ikke riste. */
    utenRist: boolean;
    /** En kort forklaring på hvorfor noe ikke går. */
    tips: string;
    /** Det du holder på å bygge. */
    bygger: Valg | null;
    /** Knappen som passer akkurat nå. Den lyser, og på maskin vises tasten. */
    vink: Vink | null;
    /** Det slagknappen vil treffe. */
    slaar: 'vaapen' | 'oks' | 'hakke' | 'hand';
    /** Koden som henter figuren til en annen maskin. */
    kode: string;
    /** Lista med ting du kan rope, er åpen. */
    rop: boolean;
    /** Kameraet flyr inn over landet. Da er knappene borte. */
    flyr: '' | 'ny' | 'hjem';
};
export class Tavle {
    s: Stand = {
        vindu: null,
        meldinger: [],
        bruk: '',
        xp: [],
        niva: null,
        sted: null,
        skatt: null,
        sjef: null,
        rom: 0,
        slaatt: false,
        klar: false,
        ...hentLydvalg(),
        tips: '',
        bygger: null,
        vink: null,
        slaar: 'vaapen',
        rop: false,
        kode: '',
        flyr: '',
    };
    versjon = 0;
    private lyttere = new Set<() => void>();
    private venter = false;
    private nr = 0;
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
        Object.assign(this.s, d);
        this.endret();
    }
    si(tekst: string, slag: Melding['slag'] = 'vanlig', ting?: Tingen, n?: number) {
        // Samme ting to ganger på rad telles opp i stedet for å fylle skjermen.
        const siste = ting
            ? this.s.meldinger.find((m) => m.ting === ting)
            : this.s.meldinger.find((m) => m.tekst === tekst);
        const id = ++this.nr;
        if (siste) {
            this.s.meldinger = this.s.meldinger.map((m) =>
                m === siste ? { ...m, id, tekst, n: ting ? (m.n ?? 0) + (n ?? 1) : m.n } : m
            );
        } else this.s.meldinger = [...this.s.meldinger, { id, tekst, slag, ting, n }].slice(-5);
        this.endret();
        setTimeout(
            () => {
                const f = this.s.meldinger.filter((m) => m.id !== id);
                if (f.length !== this.s.meldinger.length) this.sett({ meldinger: f });
            },
            slag === 'nyhet' ? 7000 : slag === 'varsel' ? 4200 : 2800
        );
    }
    fikkXp(f: Ferdighet, n: number) {
        const id = ++this.nr;
        this.s.xp = [...this.s.xp, { id, f, n: Math.round(n) }].slice(-4);
        this.endret();
        setTimeout(() => this.sett({ xp: this.s.xp.filter((x) => x.id !== id) }), 1500);
    }
    nyttNiva(f: Ferdighet, n: number) {
        const id = ++this.nr;
        this.sett({ niva: { f, n, id } });
        setTimeout(() => this.s.niva?.id === id && this.sett({ niva: null }), 4600);
    }
    nyttSted(navn: string, under: string) {
        const id = ++this.nr;
        this.sett({ sted: { navn, under, id } });
        setTimeout(() => this.s.sted?.id === id && this.sett({ sted: null }), 4200);
    }
}
