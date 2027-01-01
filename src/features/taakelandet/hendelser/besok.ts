// De som kommer til deg mens du holder på med en prøve: vaktene til Sigrun, som slåss sammen med deg i leirene, og
// Tyra, som vil se på huset ditt. Ingen av dem må være der for at prøven skal gå. De gjør den bare morsommere.

import type { Mesh } from 'three';
import { lyd } from '../lyd';
import type { Oppdrag, P } from '../regler/fortelling';
import type { Replikk } from '../regler/krims';
import type { Kryp } from '../regler/kryp';
import { GARDER } from '../regler/gardene';
import { gardrute } from '../regler/reir';
import { framgang, kanLeveres, provaHos } from '../regler/prover';
import { jobbmodell } from '../scene/jobbdeler';
import { drei, nyFigur, nyRolle } from '../scene/figur';
import { navngi } from '../scene/navnelapper';
import { hvemEr } from '../regler/byfolk';
import { vakt } from '../regler/jobbhjelp';
import type { Spill } from '../spill';
import { Fortelling, L, type Handling, type Skritt } from './fortelling';

const INGEN: Record<string, Oppdrag> = {};
/** Det de to har felles: de har ingen egen rad i oppdragsboka, og pila går aldri til dem. */
abstract class Besok extends Fortelling<string> {
    protected readonly orden = [] as const;
    protected plass: P | null = null;
    private se = 0;
    constructor(s: Spill, navn: string) {
        super(s, { id: navn, base: 0, navn, oppdrag: INGEN });
        this.rekke = 150;
    }
    protected get midt() {
        return (this.plass ?? { x: 1e6, z: 1e6 }) as P & { i: number; navn: string; land: 'skog' };
    }
    protected skritt(): Skritt | null {
        return null;
    }
    protected begynn(): Skritt | null {
        return null;
    }
    /** Ser etter om det er noe å komme til. Et par ganger i sekundet er nok. */
    protected abstract speid(): void;
    steg(dt: number) {
        if ((this.se -= dt) < 0) {
            this.se = 0.5;
            this.speid();
        }
        super.steg(dt);
    }
}

/* ---------- vaktene til Sigrun ---------- */
/** Prøvene der du slåss i leirer og på gårder, og hvilken flokk som teller. I hulene går du alene. */
const TELLER: Record<string, (bo: string) => boolean> = {
    vaktsjef2: (bo) => /^-?\d/.test(bo) && !GARDRUTER.includes(bo),
    vaktsjef3: (bo) => GARDRUTER.includes(bo),
    vaktsjef7: (bo) => bo.startsWith('L'),
};
const GARDRUTER = GARDER.map(gardrute);
const SIER = {
    kom: [
        ['v1', 'Sigrun sendte oss! Vi tar dem fra siden!', 'peke'],
        ['v2', 'Du tar den største!', null],
    ],
    slaass: ['For Klokkeheim!', 'Bak deg!', 'Godt slag!', 'Den er min!', 'Ikke gi dere!'],
    vant: [
        ['v1', 'Vi klarte det! Her er flagget. Reis det!', 'juble'],
        ['v2', 'Så ser alle at stedet er vårt.', 'vinke'],
    ],
    flagg: [
        ['v1', 'Hurra! Nå er det trygt å gå forbi!', 'juble'],
        ['v2', 'Vi holder vakt her en stund.', 'juble'],
    ],
} satisfies Record<string, Replikk[] | string[]>;
export class Vakthjelp extends Besok {
    private bo = '';
    private fase: 'kamp' | 'flagg' | 'ferdig' = 'kamp';
    private flagg: Mesh | null = null;
    private siden = 0;
    private ropt = 4;
    private tur = false;
    private hogg = new Map<string, number>();
    private gamle = new Set<string>();
    private dt = 0;
    constructor(s: Spill) {
        super(s, 'vakthjelp');
    }
    private get gjelder() {
        const p = provaHos(this.s.sp, 'vaktsjef');
        return (p && !this.s.hule && TELLER[p.id]) || null;
    }
    /** Prøven venter litt, så du rekker å reise flagget. */
    get venter() {
        return (
            this.fase === 'flagg' && !!this.plass && this.siden < 45 && this.naer(this.plass, 45)
        );
    }
    private get dem(): Kryp[] {
        return this.s.fiender.liste.filter((k) => k.bo === this.bo && k.liv > 0 && k.t !== 'dod');
    }
    protected speid() {
        const { s } = this,
            j = s.jeg;
        if (this.plass) {
            const langt = L(this.plass, j) > (this.fase === 'kamp' ? 75 : 60);
            if (s.hule || langt) this.hjem();
            return;
        }
        const teller = this.gjelder;
        if (!teller || s.nede > 0) return;
        const flokker = new Map<string, Kryp[]>();
        for (const k of s.fiender.liste) {
            if (
                !k.bo ||
                !teller(k.bo) ||
                k.liv <= 0 ||
                this.gamle.has(k.bo) ||
                Math.hypot(k.hx - j.x, k.hz - j.z) > 30
            )
                continue;
            flokker.set(k.bo, [...(flokker.get(k.bo) ?? []), k]);
        }
        const [bo, l] = [...flokker].sort((a, b) => b[1].length - a[1].length)[0] ?? [];
        if (!bo || !l || l.length < 2) return;
        this.bo = bo;
        this.fase = 'kamp';
        this.siden = 0;
        this.plass = {
            x: l.reduce((a, k) => a + k.hx, 0) / l.length,
            z: l.reduce((a, k) => a + k.hz, 0) / l.length,
        };
        this.lagFolk();
        // De kommer løpende bakfra, fra den veien du kom.
        const a = Math.atan2(j.x - this.plass.x, j.z - this.plass.z);
        ['v1', 'v2'].forEach((id, i) =>
            this.plasser(
                id,
                {
                    x: j.x + Math.sin(a + (i ? 0.4 : -0.4)) * 15,
                    z: j.z + Math.cos(a + (i ? 0.4 : -0.4)) * 15,
                },
                a + Math.PI
            )
        );
        this.siAlt(SIER.kom);
        lyd('fro', 0.6);
    }
    private hjem() {
        if (this.fase !== 'kamp') this.gamle.add(this.bo);
        this.plass = null;
        if (this.flagg) this.flagg.visible = false;
        this.ties();
    }
    private lagFolk() {
        if (this.personer.v1) return;
        ['Torgny', 'Runa'].forEach((navn, i) => {
            const id = `v${i + 1}`,
                q = vakt(navn, i, { sted: [] }),
                f = nyFigur(q.klaer as Parameters<typeof nyFigur>[0]);
            navngi(f, { id: `vakthjelp:${id}`, navn, rolle: 'Vakt', langt: 40 });
            f.holder = 'sverd';
            this.personer[id] = {
                f,
                sted: () => this.stedet(i),
                mot: () => this.midt,
                fart: 6.4,
                fri: () => this.slaass2(id),
            };
        });
    }
    private stedet(i: number): P | null {
        const { plass: p } = this,
            j = this.s.jeg;
        if (!p) return null;
        if (this.fase !== 'kamp') return { x: p.x + (i ? 2.4 : -2.4), z: p.z + 1.6 };
        const k = i ? 1 : -1;
        return {
            x: j.x - Math.sin(j.r) * 1.8 + Math.cos(j.r) * 2 * k,
            z: j.z - Math.cos(j.r) * 1.8 - Math.sin(j.r) * 2 * k,
        };
    }
    private slaass2(id: string) {
        const { f } = this.personer[id],
            { dt, s } = this;
        if (f.slag >= 0 && (f.slag += dt * 2.6) > 1) f.slag = -1;
        if (this.fase !== 'kamp') return false;
        // De går ikke på før du gjør det.
        const k = this.dem
            .filter((k) => k.t !== 'ro' && L(k, s.jeg) < 26)
            .sort((a, b) => L(a, f) - L(b, f))[0];
        if (!k) return false;
        if (L(k, f) > 2.1) {
            this.gaar(f, k, 5.6, dt);
            return true;
        }
        f.fart *= Math.exp(-8 * dt);
        f.vilR = Math.atan2(k.x - f.x, k.z - f.z);
        drei(f, dt, 9);
        const om = (this.hogg.get(id) ?? 0.5) - dt;
        this.hogg.set(id, om < 0 ? 1.9 : om);
        if (om < 0) {
            f.slag = 0;
            lyd('sving', 0.4);
            // Det siste slaget er ditt.
            const n = Math.min(2 + k.maks * 0.05, k.liv - k.maks * 0.12);
            if (n > 0) s.fiender.slaa(k, n, f.x, f.z, 2, []);
        }
        return true;
    }
    protected bygg() {
        this.flagg = this.mesh(jobbmodell('flagg'), this.midt);
        this.flagg.visible = false;
    }
    protected stegHer(dt: number) {
        this.dt = dt;
        this.siden += dt;
        if (this.fase === 'kamp') {
            if ((this.ropt -= dt) < 0 && !this.prater) {
                this.ropt = 6;
                this.tur = !this.tur;
                this.si(this.tur ? 'v1' : 'v2', this.neste(SIER.slaass), null);
            }
            // Stedet er tatt først når prøven også sier det.
            const p = provaHos(this.s.sp, 'vaktsjef');
            if (p && kanLeveres(this.s.sp, p) && !this.dem.length && this.naer(this.midt, 45)) {
                this.fase = 'flagg';
                this.siden = 0;
                this.ties();
                this.siAlt(SIER.vant);
            }
        }
    }
    protected handlinger(): Handling[] {
        const { s, plass: p } = this;
        if (this.fase !== 'flagg' || !p || s.lager.naa || s.fiender.fare > 0.2) return [];
        return [
            {
                p,
                r: 6,
                tekst: 'Reis flagget',
                gjor: () =>
                    s.lager.jobb({
                        navn: 'Reis flagget',
                        ikon: 'bygg:banner',
                        tid: 1.6,
                        figur: 'baere',
                        lyd: 'tre',
                        ferdig: () => this.reis(p),
                    }),
            },
        ];
    }
    private reis(p: P) {
        this.fase = 'ferdig';
        if (this.flagg) {
            this.flagg.position.set(p.x, this.s.gulv(p.x, p.z), p.z);
            this.flagg.visible = true;
        }
        lyd('seier', 0.7);
        this.glitter(p, 24);
        this.ties();
        this.siAlt(SIER.flagg);
        this.s.tavle.endret();
    }
}

/* ---------- Tyra på tomta ---------- */
/** Det hun sier når hun kommer, mens du bygger. Takken står i prøven. */
const TYRA: Record<string, [string, string]> = {
    snekker3: ['Jeg måtte bare se hvordan det går!', 'Husk tak! Det regner snart.'],
    snekker4: ['Banke på! Er det noen hjemme?', 'Her kan det bli skikkelig koselig.'],
    snekker7: ['Er det stein du bygger i nå?', 'Den veggen kommer til å stå lenge.'],
    snekker9: ['Jeg kan nesten se det helt fra byen!', 'Høyere! Jeg tør hvis du tør.'],
    snekker10: ['En borg! Du bygger faktisk en borg!', 'Denne må jeg gå rundt én gang til.'],
};
export class Tomtebesok extends Besok {
    private id = '';
    private hilst = false;
    private bestaatt = 0;
    constructor(s: Spill) {
        super(s, 'tomtebesok');
    }
    /** Er hun her hos deg? Da er hun ikke i byen. */
    get tyra() {
        return this.plass ? (this.personer.tyra?.f ?? null) : null;
    }
    protected speid() {
        const { s } = this,
            { teig } = s.sp,
            j = s.jeg,
            p = provaHos(s.sp, 'snekker');
        if (this.plass) {
            // Prøven er bestått. Hun blir til du går, men hun har ikke mer å si.
            if (p?.id !== this.id) this.bestaatt = 1;
            if (s.hule || L(this.plass, j) > 70) this.plass = null;
            return;
        }
        if (!teig || !p || !TYRA[p.id] || s.hule || s.nede > 0 || L(teig, j) > 22) return;
        // Hun kommer når du er i gang, og ikke med en gang du setter foten på tomta.
        if (!framgang(s.sp, p).some((n) => n > 0)) return;
        this.id = p.id;
        this.hilst = false;
        this.bestaatt = 0;
        const a = Math.atan2(-teig.x, -teig.z);
        this.plass = { x: teig.x + Math.sin(a) * 14, z: teig.z + Math.cos(a) * 14 };
        if (!this.personer.tyra) {
            const f = nyRolle('snekker');
            navngi(f, { ...hvemEr('snekker')!, langt: 60 });
            f.holder = 'oks';
            this.personer.tyra = {
                f,
                sted: () => this.plass,
                mot: () => this.s.sp.teig ?? this.midt,
                fart: 4,
            };
        }
        this.plasser(
            'tyra',
            { x: teig.x + Math.sin(a) * 34, z: teig.z + Math.cos(a) * 34 },
            a + Math.PI
        );
    }
    protected bygg() {}
    protected stegHer() {
        const f = this.personer.tyra?.f;
        if (!f || !this.plass || this.hilst || L(f, this.plass) > 2) return;
        this.hilst = true;
        this.si('tyra', TYRA[this.id][0], 'vinke');
        this.si('tyra', TYRA[this.id][1], 'prate');
    }
    protected handlinger(): Handling[] {
        if (!this.plass || this.s.lager.naa) return [];
        return this.prat('tyra', 'Snakk med Tyra', () =>
            this.si(
                'tyra',
                this.bestaatt ? 'Jeg kunne stått og sett på det hele dagen.' : TYRA[this.id][1],
                'prate'
            )
        );
    }
}
