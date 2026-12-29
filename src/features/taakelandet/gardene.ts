// Å jage monstrene ut av et sted, og se det bli til en landsby igjen. Gårdene i Dalen er dine egne, og
// stedene på kartet er felles for alle, men feiringen er den samme: røyken letter, husene reiser seg ett
// for ett, og folkene kommer løpende ut av skogen.

import { BUDET, budet } from './hendelser/forste';
import { lyd } from './lyd';
import { GARDER, GARDSRAD, erFri, type Gard } from './regler/gardene';
import { bakke, vannflate } from './regler/kart';
import { gjor } from './regler/spiller';
import { klem } from './regler/tall';
import type { Oppdrag } from './regler/verden';
import type { Tegnested } from './scene/steder';
import type { Spill } from './spill';

/** Oppdraget på tavla om en gård. */
export const gardoppdrag = (g: Gard): Oppdrag => ({
    id: `gard:${g.id}`,
    slag: 'gard',
    gard: g.id,
    n: 1,
    lonn: g.lonn,
    tekst: g.tekst,
    om: g.om,
});
const TAKK = [
    'De er borte!',
    'Takk! Tusen takk!',
    'Huset mitt! Det står!',
    'Så dere det, alle sammen?',
    'Kom innom når du vil!',
    'Kua mi! Hvor er kua mi?',
    'Jeg gjemte meg i et tre.',
];

export class Gardene {
    private s: Spill;
    private sett = false;
    private alene = 0;
    /** Hvor mange som sto igjen da du falt. De du slo, kommer ikke tilbake. */
    private igjen = new Map<string, number>();
    private her: Gard | null = null;
    private ferdigTid = -1;
    /** Stedet reiser seg, og folkene er på vei hjem. Da skal ingenting annet komme foran. */
    get feirer() {
        return this.s.naa < this.ferdigTid;
    }
    private vent = 0;
    constructor(s: Spill) {
        this.s = s;
        const { steder } = s.samfunn;
        steder.garder = () => this.ledige.map((g) => this.tegnested(g));
        steder.smell = (x, y, z, stort) => this.smell(x, y, z, stort);
        steder.liv.rop = (f, nr) =>
            s.tall.vis(TAKK[nr % TAKK.length], f.x, f.y + 2.35, f.z, 'tale', 1, 2.6);
        for (const g of GARDER) s.natur.rydd(g.x, g.z, GARDSRAD);
    }
    /** Bor noen alt der gården ligger, er det deres tomt. */
    private get ledige() {
        return GARDER.filter(
            (g) =>
                !this.s.samfunn.alleTeiger.some(
                    (t) => Math.hypot(t.x - g.x, t.z - g.z) < GARDSRAD + 20
                )
        );
    }
    private tegnested(g: Gard): Tegnested {
        const fri = erFri(this.s.sp.gjort, g);
        return { i: 100 + GARDER.indexOf(g), x: g.x, z: g.z, land: 'dal', hus: 2, stengt: !fri };
    }
    /** Den neste gården som trenger deg: den du har tatt oppdrag på, ellers den første på lista. */
    get neste(): Gard | null {
        const l = this.ledige.filter((g) => !erFri(this.s.sp.gjort, g));
        return l.find((g) => this.s.samfunn.mine.some((q) => q.o.gard === g.id)) ?? l[0] ?? null;
    }
    /** Gårdene du har vært på eller vet om, til kartet. */
    get kjente() {
        const { sp, samfunn } = this.s;
        return this.ledige.filter(
            (g) =>
                erFri(sp.gjort, g) ||
                sp.gjort[`sett:${g.id}`] ||
                (sp.gjort.tavlelest && this.neste === g) ||
                samfunn.mine.some((q) => q.o.gard === g.id)
        );
    }
    private vaktene(g: Gard) {
        return this.s.fiender.liste.filter(
            (k) => k.t !== 'dod' && k.liv > 0 && Math.hypot(k.hx - g.x, k.hz - g.z) < 13
        );
    }
    steg(dt: number) {
        if ((this.vent -= dt) > 0) return;
        this.vent = 0.25;
        const { s } = this,
            j = s.jeg,
            g = s.hule
                ? null
                : (this.ledige.find(
                      (q) => !erFri(s.sp.gjort, q) && Math.hypot(q.x - j.x, q.z - j.z) < 75
                  ) ?? null);
        if (g !== this.her) {
            this.her = g;
            this.sett = false;
            this.alene = 0;
            if (!g) s.tavle.sett({ sjef: null });
        }
        this.sendBud();
        if (!g) return;
        const d = Math.hypot(g.x - j.x, g.z - j.z);
        if (d < 62 && !s.sp.gjort[`sett:${g.id}`]) {
            s.sp.gjort[`sett:${g.id}`] = 1;
            s.tavle.nyttSted(g.navn, 'Monstrene har tatt gården');
        }
        if (s.nede > 0) return;
        const l = this.vaktene(g),
            foer = this.igjen.get(g.id) ?? g.n;
        // Falt du, står bare de igjen som du ikke rakk.
        if (l.length > foer && !s.nett?.styrt) s.fiender.fjern(l.splice(foer));
        if (l.length) {
            this.sett = true;
            this.alene = 0;
            this.igjen.set(g.id, Math.min(foer, l.length));
        } else if (this.sett || d < 30) this.alene += 0.25;
        const n = l.length || (this.sett ? 0 : foer);
        s.tavle.sett({ sjef: d < 60 ? { navn: g.hvem, liv: n, maks: g.n } : null });
        // Var det ingen her, stakk de av da de hørte at du kom.
        if (this.alene > (this.sett ? 0.6 : 5)) this.fri(g);
    }
    /** Halvveis til gården kommer det noen løpende mot deg. Da er ikke turen dit bare gress. */
    private sendBud() {
        const { s } = this,
            g = GARDER.find((q) => q.id === s.samfunn.fulgt?.o.gard),
            j = s.jeg;
        if (!g || s.hule || s.sp.gjort[`bud:${g.id}`] || s.villmark.leder.naa) return;
        const d = Math.hypot(g.x - j.x, g.z - j.z);
        if (d > 330 || d < 130 || s.kropp.modus === 'sveve' || s.fiender.fare > 0.2) return;
        const v = Math.atan2(g.x - j.x, g.z - j.z);
        for (const u of [0.25, -0.25, 0.5, -0.5, 0]) {
            const x = j.x + Math.sin(v + u) * 38,
                z = j.z + Math.cos(v + u) * 38;
            if (vannflate(x, z) > bakke(x, z) - 0.2) continue;
            if (!s.villmark.leder.spillEgen(BUDET, budet(g), [x, z])) return;
            s.sp.gjort[`bud:${g.id}`] = 1;
            return;
        }
    }
    private fri(g: Gard) {
        const { s } = this;
        gjor(s.sp, `gard:${g.id}`);
        gjor(s.sp, 'tattsted');
        this.her = null;
        s.tavle.sett({ sjef: null });
        this.feir(g, 'Alle kan flytte hjem igjen, takket være deg');
        s.gaXp('slaas', 70);
        const y = bakke(g.x, g.z);
        s.slippTing('gullskaal', 1, g.x, y + 1.5, g.z);
        s.slippTing('suppe', 2, g.x + 0.6, y + 1.5, g.z);
        // Pengene kommer etter at du har sett det skje.
        setTimeout(() => s.samfunn.sjekkOppdrag(), 9000);
        s.lagre?.();
    }
    /** Stedet er fritt. Kameraet løfter seg så du ser hele plassen mens den reiser seg. */
    feir(g: { x: number; z: number; navn: string }, under: string) {
        const { s } = this,
            j = s.jeg,
            K = s.kamera,
            c = K.c.position,
            y = bakke(g.x, g.z),
            l = Math.hypot(j.x - g.x, j.z - g.z) || 1,
            // Ut fra midten gjennom deg, så både du og husene er i bildet.
            ux = l > 3 ? (j.x - g.x) / l : -Math.sin(K.vend),
            uz = l > 3 ? (j.z - g.z) / l : -Math.cos(K.vend);
        this.ferdigTid = s.naa + 14;
        s.samfunn.steder.feir = true;
        s.samfunn.straks();
        s.samfunn.steder.liv.kommerHjem(g.x, g.z);
        lyd('seier');
        K.stot(0.25);
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches && l < 60)
            K.fly(
                [
                    [c.x, c.y, c.z],
                    [g.x + ux * 38, y + 19, g.z + uz * 38],
                    [g.x + ux * 46 + uz * 14, y + 25, g.z + uz * 46 - ux * 14],
                    [g.x + ux * 42 + uz * 22, y + 22, g.z + uz * 42 - ux * 22],
                ],
                [
                    [g.x, y + 3, g.z],
                    [g.x, y + 3, g.z],
                    [g.x, y + 3, g.z],
                ],
                9.5
            );
        s.usaarbar = Math.max(s.usaarbar, 8);
        setTimeout(() => s.tavle.nyttSted(`${g.navn} er fri`, under), 5200);
        s.tavle.endret();
    }
    private smell(x: number, y: number, z: number, stort: boolean) {
        const { s } = this,
            v = klem(1.3 - Math.hypot(x - s.jeg.x, z - s.jeg.z) / 60, 0.15, 1);
        lyd('bygg', v);
        lyd('dunk', v * (stort ? 0.8 : 0.4));
        s.kamera.stot(0.12 * v);
        for (let k = 0; k < 8; k++) {
            const a = k * 0.785;
            s.effekter.sprut(
                x + Math.sin(a) * (stort ? 3 : 7),
                y + 0.3,
                z + Math.cos(a) * (stort ? 3 : 7),
                4,
                ['#d9cba6', '#b9b089', '#fff4dc'],
                { fart: 3.6, opp: 2.6, s: 0.5, g: 0.8, liv: 1.2, spred: 1.1 }
            );
        }
        s.effekter.sprut(x, y + 5, z, 12, ['#ffcf4a', '#fff2b0', '#9fdc7a'], {
            fart: 4,
            opp: 6,
            s: 0.2,
            liv: 1.5,
            glo: true,
        });
    }
}
