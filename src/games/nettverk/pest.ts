// Kapittel 2: Svartedauden. Nettet finnes fra før, og eleven må BRYTE det.
// Fagregelen: pesten fulgte handelsveiene. Stenger du en havn, stopper smitten der, men maten også.
import kartJson from './kart/pest.json';
import {
    lagRng,
    nesteStopp,
    Sjokart,
    type Hendelse,
    type Kart,
    type Rng,
    type Rute,
    type Skip,
} from './felles';

export const PEST = {
    fart: 46,
    kai: 1.1,
    lengde: 170,
    /** Smittet uten at noen ser det. */
    skjult: 3.5,
    syk: 24,
    /** Andelen som dør i en by som får pesten. */
    dodelighet: 0.52,
    /** Så lenge er rottene om bord smittet etter en syk havn. */
    skipSmitte: 20,
    matTid: 55,
    matPerSkip: 0.45,
    /** Andel som dør per sekund når maten er slutt. */
    sult: 0.011,
    skipLang: 3,
    skipKort: 2,
    kjettinger: 3,
    flereKjettinger: [45, 95],
    galeier: [
        { tid: 16, maal: 'messina' },
        { tid: 44, maal: 'genova' },
        { tid: 80, maal: 'lisboa' },
    ],
};

const RUTER: string[][] = [
    ['kaffa', 'konstantinopel', 'messina'],
    ['konstantinopel', 'alexandria', 'venezia'],
    ['messina', 'genova', 'marseille', 'barcelona'],
    ['venezia', 'messina'],
    ['barcelona', 'lisboa', 'bordeaux', 'london'],
    ['london', 'brugge', 'lubeck', 'danzig'],
    ['london', 'bergen', 'lubeck'],
];

export type Tilstand = 'frisk' | 'skjult' | 'syk' | 'over';

export interface PestBy {
    id: string;
    folk: number;
    mat: number;
    tilstand: Tilstand;
    tid: number;
    stengt: boolean;
    doede: { pest: number; sult: number };
}

export interface PestSkip extends Skip {
    smitte: number;
}

export interface Galei {
    id: number;
    fra: string;
    til: string;
    d: number;
    avvist: number;
}

const kart = new Sjokart(kartJson as unknown as Kart);

export class Pest {
    readonly kart = kart;
    readonly rng: Rng;
    tid = 0;
    byer = new Map<string, PestBy>();
    ruter: Rute[] = RUTER.map((stopp, id) => ({ id, stopp }));
    skip: PestSkip[] = [];
    galeier: Galei[] = [];
    kjettinger = PEST.kjettinger;
    fase: 'spiller' | 'ferdig' = 'spiller';
    hendelser: Hendelse[] = [];
    private nr = 1;
    private nesteGalei = 0;

    constructor(fro: number) {
        this.rng = lagRng(fro);
        for (const id of this.kart.byer.keys())
            this.byer.set(id, {
                id,
                folk: 1,
                mat: 0.65 + this.rng() * 0.35,
                tilstand: 'frisk',
                tid: 0,
                stengt: false,
                doede: { pest: 0, sult: 0 },
            });
        for (const r of this.ruter) {
            const antall = r.stopp.length > 3 ? PEST.skipLang : PEST.skipKort;
            for (let n = 0; n < antall; n++) {
                const i = Math.min(r.stopp.length - 2, Math.floor((n * r.stopp.length) / antall));
                this.skip.push({
                    id: this.nr++,
                    rute: r.id,
                    fra: r.stopp[i],
                    til: r.stopp[i + 1],
                    d: this.rng() * this.kart.vei(r.stopp[i], r.stopp[i + 1]).lengde * 0.9,
                    retning: 1,
                    kai: 0,
                    smitte: 0,
                });
            }
        }
        const k = this.byer.get('kaffa')!;
        k.tilstand = 'syk';
        k.tid = PEST.syk;
    }

    private si(type: string, h: Partial<Hendelse> = {}) {
        this.hendelser.push({ type, ...h });
    }

    get ledige() {
        return this.kjettinger - [...this.byer.values()].filter((b) => b.stengt).length;
    }

    /** Andel av alle innbyggerne som er døde. */
    get tapt() {
        const alle = [...this.byer.values()];
        return alle.reduce((s, b) => s + 1 - b.folk, 0) / alle.length;
    }

    /** «Høsten 1347» til «våren 1351». */
    get dato() {
        const mnd = 9 + Math.floor((this.tid / PEST.lengde) * 42);
        const m = mnd % 12;
        const navn =
            m < 2 || m === 11 ? 'Vinteren' : m < 5 ? 'Våren' : m < 8 ? 'Sommeren' : 'Høsten';
        return `${navn} ${1347 + Math.floor(mnd / 12)}`;
    }

    veksle(id: string): boolean {
        const b = this.byer.get(id);
        if (!b || this.fase !== 'spiller') return false;
        if (!b.stengt && this.ledige < 1) {
            this.si('tomt', { by: id });
            return false;
        }
        b.stengt = !b.stengt;
        this.si(b.stengt ? 'stengt' : 'apnet', { by: id });
        return true;
    }

    private smitt(b: PestBy) {
        if (b.tilstand !== 'frisk') return;
        b.tilstand = 'skjult';
        b.tid = PEST.skjult;
    }

    steg(dt: number) {
        if (this.fase !== 'spiller') return;
        const for_ = this.tid;
        this.tid += dt;
        for (const t of PEST.flereKjettinger)
            if (for_ < t && this.tid >= t) {
                this.kjettinger++;
                this.si('kjetting');
            }

        for (const b of this.byer.values()) {
            if (b.tilstand === 'skjult' || b.tilstand === 'syk') {
                b.tid -= dt;
                if (b.tilstand === 'syk') {
                    // Fast andel per sekund, så summen blir `dodelighet` etter hele sykdomstiden
                    const d = b.folk * (1 - (1 - PEST.dodelighet) ** (dt / PEST.syk));
                    b.folk -= d;
                    b.doede.pest += d;
                }
                if (b.tid <= 0) {
                    if (b.tilstand === 'skjult') {
                        b.tilstand = 'syk';
                        b.tid = PEST.syk;
                        this.si('syk', { by: b.id });
                    } else {
                        b.tilstand = 'over';
                        this.si('over', { by: b.id });
                    }
                }
            }
            const matFor = b.mat;
            b.mat = Math.max(0, b.mat - dt / PEST.matTid);
            if (b.mat === 0) {
                if (matFor > 0) this.si('sult', { by: b.id });
                const d = b.folk * PEST.sult * dt;
                b.folk -= d;
                b.doede.sult += d;
            }
        }

        for (const s of this.skip) this.flytt(s, dt);

        const g = PEST.galeier[this.nesteGalei];
        if (g && this.tid >= g.tid) {
            this.nesteGalei++;
            const fra =
                g.maal === 'messina'
                    ? 'konstantinopel'
                    : g.maal === 'genova'
                      ? 'messina'
                      : 'barcelona';
            this.galeier.push({ id: this.nr++, fra, til: g.maal, d: 0, avvist: 0 });
            this.si('galei', { by: g.maal });
        }
        for (const x of [...this.galeier]) this.seilGalei(x, dt);

        if (this.tid >= PEST.lengde) {
            this.fase = 'ferdig';
            this.si('ferdig');
        }
    }

    /** Pestskipet: avvist i én havn prøver det den neste, slik galeiene fra Kaffa gjorde. */
    private seilGalei(g: Galei, dt: number) {
        g.d += PEST.fart * 0.9 * dt;
        if (g.d < this.kart.vei(g.fra, g.til).lengde) return;
        const b = this.byer.get(g.til)!;
        if (!b.stengt) {
            this.smitt(b);
            this.galeier = this.galeier.filter((x) => x !== g);
            this.si('galeiInne', { by: b.id });
            return;
        }
        g.avvist++;
        this.si('avvist', { by: b.id });
        const neste = [...this.byer.values()]
            .filter((x) => x.id !== g.til && x.id !== g.fra && x.tilstand === 'frisk')
            .sort(
                (a, c) => this.kart.vei(g.til, a.id).lengde - this.kart.vei(g.til, c.id).lengde
            )[0];
        if (g.avvist >= 3 || !neste) {
            this.galeier = this.galeier.filter((x) => x !== g);
            this.si('galeiBorte', { by: g.til });
            return;
        }
        g.fra = g.til;
        g.til = neste.id;
        g.d = 0;
    }

    private flytt(s: PestSkip, dt: number) {
        if (s.smitte > 0) s.smitte = Math.max(0, s.smitte - dt);
        const r = this.ruter[s.rute];
        if (s.kai > 0) {
            s.kai -= dt;
            if (s.kai > 0) return;
            const b = this.byer.get(s.fra)!;
            // Et skip som ligger i en stengt havn, slipper ikke ut
            const n = b.stengt ? null : nesteStopp(r, s, (id) => !this.byer.get(id)!.stengt);
            if (!n) {
                s.kai = 0.4;
                return;
            }
            if (b.tilstand === 'syk' || b.tilstand === 'skjult') s.smitte = PEST.skipSmitte;
            s.retning = n.retning;
            s.til = n.til;
            s.d = 0;
            return;
        }
        const for_ = s.d;
        s.d += PEST.fart * dt;
        const lengde = this.kart.vei(s.fra, s.til).lengde;
        const b = this.byer.get(s.til)!;
        if (b.stengt) {
            // Porten er stengt: skipet snur og seiler tilbake dit det kom fra
            if (for_ < lengde - 40 && s.d < lengde - 40) return;
            const hjem = s.fra;
            s.fra = s.til;
            s.til = hjem;
            s.d = Math.max(0, lengde - s.d);
            s.retning = -s.retning as 1 | -1;
            this.si('snudde', { by: b.id });
            return;
        }
        if (s.d < lengde) return;
        s.fra = s.til;
        s.d = 0;
        s.kai = PEST.kai;
        b.mat = Math.min(1, b.mat + PEST.matPerSkip);
        if (s.smitte > 0) this.smitt(b);
        if (b.tilstand === 'syk' || b.tilstand === 'skjult') s.smitte = PEST.skipSmitte;
        this.si('anlop', { by: b.id });
    }
}

/** Stjerner etter hvor mange som overlevde. Uten grep fra eleven dør omtrent halvparten. */
export function stjerner(tapt: number) {
    return tapt < 0.17 ? 3 : tapt < 0.27 ? 2 : tapt < 0.38 ? 1 : 0;
}
