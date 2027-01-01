// Når du lager noe, tar det litt tid: figuren jobber ved benken, og en strek fylles. Går du, ruller du eller
// blir du slått, slipper du det du holder på med. Det som trengs, går først med når tingen er ferdig.

import { lyd } from './lyd';
import { navnPaa } from './oppskrift';
import { utstyrFra } from './regler/neste';
import { antall, type Benk, type Oppskrift } from './regler/ting';
import { OYSTED } from './regler/oya';
import type { Spill } from './spill';

/** Sekunder for den første, for utstyr og sekker, og for hver av de neste når du lager flere. */
const FORSTE = 2.4,
    STORT = 3.2,
    NESTE = 1.3;
/** Så lenge varer ett slag, ett rør eller ett tak med veden. */
const TAKT: Record<Benk, number> = {
    smie: 0.75,
    arbeidsbenk: 0.6,
    ovn: 0.9,
    gryte: 1.1,
    runestein: 0.8,
    toppstein: 0.8,
};
/** Runene risses med hammer og meisel mot steinen. */
const rissing = (b: Benk) => b === 'runestein' || b === 'toppstein';
/** Så lang tid tar det å gå de siste skrittene bort til det du jobber ved. */
const BORT = 0.35;
/** Så langt ut i taket det smeller. Figuren slår i samme øyeblikk, i scene/stilling.ts. */
export const SMELL = 0.7;

export const bildetAv = (op: Oppskrift) =>
    'ting' in op.ut ? op.ut.ting : 'piler' in op.ut ? 'pil' : utstyrFra(op)!.join('');

/** Noe annet enn en oppskrift som tar tid: å fyre opp en ovn, hogge en stokk eller feste et tau. */
export type Arbeid = {
    navn: string;
    ikon: string;
    tid: number;
    figur: 'smi' | 'snekre' | 'fyre' | 'rore' | 'baere' | 'trylle';
    holder?: 'hammer' | 'oks' | 'hakke';
    lyd?: 'hugg' | 'stein' | 'brann' | 'tre';
    ferdig: () => void;
};

export class Lager {
    private s: Spill;
    private op: Oppskrift | null = null;
    private arbeid: Arbeid | null = null;
    private t = 0;
    private tid = 0;
    private nr = 0;
    private av = 1;
    /** Hvor du sto, og hvor du skal stå mens du jobber. */
    private fra = { x: 0, z: 0 };
    private til = { x: 0, z: 0 };
    private gaatt = 0;
    private x = 0;
    private z = 0;
    /** Streken på skjermen. Den fylles herfra, så den følger spillets klokke. */
    private strek: HTMLElement | null = null;
    fest = (el: HTMLElement | null) => {
        this.strek = el;
    };
    /** Det du laget sist, så vinduet har det valgt når det kommer igjen. */
    sist: string | null = null;
    constructor(s: Spill) {
        this.s = s;
    }
    get naa() {
        return !!this.op || !!this.arbeid;
    }
    /** Begynner på et arbeid der du står. */
    jobb(a: Arbeid) {
        const j = this.s.jeg;
        this.avbryt();
        this.arbeid = a;
        this.fra = this.til = { x: j.x, z: j.z };
        this.x = j.x;
        this.z = j.z;
        this.gaatt = BORT;
        this.ny(a.tid);
    }
    /** Begynner å lage `n` av noe, så langt det du har, rekker. */
    start(op: Oppskrift, n = 1) {
        const { s } = this;
        this.avbryt();
        if (!s.kanLage(op)) return false;
        const j = s.jeg,
            raad = Math.min(
                ...op.inn.map(([t, k]) =>
                    Math.floor((antall(s.sp.sekk, t) + (s.bankVed ? antall(s.bankVed, t) : 0)) / k)
                )
            );
        this.op = op;
        this.sist = op.id;
        this.av = Math.max(1, Math.min(n, raad));
        this.nr = 1;
        this.fra = { x: j.x, z: j.z };
        this.x = j.x;
        this.z = j.z;
        this.gaatt = 0;
        const mot = this.benken(op.benk);
        this.til = this.fra;
        if (mot) {
            const dx = mot.foran.x - mot.x,
                dz = mot.foran.z - mot.z,
                k = mot.naer / (Math.hypot(dx, dz) || 1);
            this.til = { x: mot.x + dx * k, z: mot.z + dz * k };
            j.r = j.vilR = Math.atan2(mot.x - this.til.x, mot.z - this.til.z);
            s.front.sett(j.r);
        }
        this.ny('ting' in op.ut ? FORSTE : STORT);
        return true;
    }
    /** Det du jobber ved: midten av det, siden du står på, og hvor nær du går. */
    private benken(benk: Benk) {
        const { s } = this,
            { x, z } = s.jeg,
            steder = s.oya.egen
                ? [OYSTED.stubbe, OYSTED.benk, OYSTED.sverrebenk].map((p) => ({
                      x: p.x,
                      z: p.z,
                      foran: { x, z },
                      naer: 1.1,
                  }))
                : [...s.by.soner, ...s.jobber.soner].flatMap((q) =>
                      q.slag === 'benk' && q.benk === benk && q.mot
                          ? [{ ...q.mot, foran: { x: q.x, z: q.z } }]
                          : []
                  );
        return steder
            .map((p) => ({ p, d: Math.hypot(p.x - x, p.z - z) }))
            .filter((q) => q.d < 6)
            .sort((a, b) => a.d - b.d)[0]?.p;
    }
    private ny(tid: number) {
        this.t = 0;
        this.tid = tid;
        this.vis();
    }
    private vis() {
        const { op, arbeid: a } = this;
        if (a) return this.s.tavle.sett({ lager: { navn: a.navn, ikon: a.ikon, nr: 1, av: 1 } });
        this.s.tavle.sett({
            lager: op && { navn: navnPaa(op), ikon: bildetAv(op), nr: this.nr, av: this.av },
        });
    }
    avbryt() {
        if (!this.naa) return;
        this.op = this.arbeid = null;
        const j = this.s.jeg;
        j.gjor = null;
        j.holder = null;
        this.vis();
    }
    steg(dt: number) {
        const { s, op, arbeid: a } = this;
        if (!op && !a) return;
        const j = s.jeg,
            g = s.styring.gaa;
        if (
            g.x ||
            g.y ||
            j.rull > 0 ||
            j.slag >= 0 ||
            s.nede > 0 ||
            s.skadetid < dt * 1.5 ||
            // Noe annet enn deg selv har flyttet deg.
            Math.hypot(j.x - this.x, j.z - this.z) > 0.8
        )
            return this.avbryt();
        if (this.gaatt < BORT) {
            this.gaatt = Math.min(BORT, this.gaatt + dt);
            const a = this.gaatt / BORT,
                { fra, til } = this;
            j.x = fra.x + (til.x - fra.x) * a;
            j.z = fra.z + (til.z - fra.z) * a;
            j.fart = a < 1 ? 0.6 : 0;
            this.x = j.x;
            this.z = j.z;
        }
        const takt = op ? TAKT[op.benk] : 0.7,
            for_ = (this.t / takt) % 1;
        this.t += dt;
        const q = (this.t / takt) % 1;
        if (op) this.figur(op, q);
        else if (a) Object.assign(j, { gjor: a.figur, holder: a.holder ?? null, takt: q });
        if (for_ < SMELL && q >= SMELL) {
            if (op) this.smell(op.benk);
            else if (a?.lyd) lyd(a.lyd, 0.5);
        }
        if (this.strek) this.strek.style.transform = `scaleX(${Math.min(1, this.t / this.tid)})`;
        if (this.t < this.tid) return;
        if (op) return this.ferdig(op);
        this.avbryt();
        a!.ferdig();
    }
    private figur(op: Oppskrift, takt: number) {
        const j = this.s.jeg,
            paa = utstyrFra(op),
            // Verktøy, våpen og skjold hamres sammen. Klær og krukker lages med hendene.
            hammer =
                op.benk === 'smie' ||
                rissing(op.benk) ||
                (op.benk === 'arbeidsbenk' &&
                    (paa ? ['vaapen', 'oks', 'hakke', 'skjold'].includes(paa[0]) : false));
        j.gjor =
            op.benk === 'ovn' ? 'fyre' : op.benk === 'gryte' ? 'rore' : hammer ? 'smi' : 'snekre';
        j.holder = hammer ? 'hammer' : null;
        j.takt = takt;
    }
    private smell(benk: Benk) {
        const { s } = this,
            j = s.jeg,
            x = j.x + Math.sin(j.r) * 0.85,
            z = j.z + Math.cos(j.r) * 0.85,
            sprut = (y: number, n: number, farger: string[], glo: boolean, opp: number) =>
                s.effekter.sprut(x, j.y + y, z, n, farger, { fart: 2, opp, s: 0.1, glo });
        if (benk === 'smie') {
            lyd('smi', 0.6);
            sprut(1, 10, ['#ffb63c', '#fff2a8'], true, 4);
            s.kamera.stot(0.03);
        } else if (benk === 'arbeidsbenk') {
            lyd('hugg', 0.35);
            sprut(1, 6, ['#f0d2a0', '#c99a5b'], false, 3);
        } else if (rissing(benk)) {
            lyd('stein', 0.4);
            sprut(1, 9, ['#8fe0ff', '#ffffff'], true, 3);
        } else if (benk === 'ovn') {
            lyd('brann', 0.25);
            sprut(0.9, 12, ['#ff7a2f', '#ffd873'], true, 5);
        } else {
            lyd('skvulp', 0.25);
            sprut(1.2, 6, ['#ffffff', '#dfe8e4'], false, 3);
        }
    }
    private ferdig(op: Oppskrift) {
        const { s } = this;
        if (!s.lagTing(op)) return this.avbryt();
        if (this.nr < this.av && s.kanLage(op)) {
            this.nr++;
            return this.ny(NESTE);
        }
        this.avbryt();
        // Forbruksting lager du gjerne flere av, så da kommer benken opp igjen.
        if ('ting' in op.ut && !s.oya.egen && !s.tavle.s.vindu) s.vindu(op.benk);
    }
}
