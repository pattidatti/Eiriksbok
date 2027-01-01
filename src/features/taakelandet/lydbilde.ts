// Lytter for eleven: ser hva som er rundt deg akkurat nå, og sier fra til løkkene, fuglene og musikken.

import {
    hentResten,
    lokkene,
    lyd,
    lydanlegg,
    lydtid,
    settSted,
    stedlyd,
    type Lokke,
    type Underlag,
} from './lyd';
import { Musikk } from './musikk';
import { baseVed } from './regler/baser';
import { borgVed, skrogbredde, tilPlan } from './regler/borgplan';
import { UTKIKKEN, bakke, elvVed, markdel, veiVed, type Land } from './regler/kart';
import { formerNaer, fossAv } from './regler/former';
import { vedKlatrevei } from './regler/klatreveier';
import { klem } from './regler/tall';
import type { Spill } from './spill';

const RETNINGER = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [
    Math.sin((i * Math.PI) / 4),
    Math.cos((i * Math.PI) / 4),
]);
/** Fra 0 til 1 og tilbake: 1 mellom `a` og `b` på klokka, med en myk time på hver side. */
const mellom = (t: number, a: number, b: number) =>
    klem(Math.min((t - a) / 0.8 + 0.5, (b - t) / 0.8 + 0.5), 0, 1);

export class Lydbilde {
    private readonly s: Spill;
    private readonly musikk = new Musikk();
    private sjekk = 0;
    /** Det som endrer seg sakte, og bare regnes ut noen ganger i sekundet. */
    private hvor = {
        bekk: 0,
        foss: 0,
        hav: 0,
        land: 'dal' as Land | 'hav',
        underlag: 'gress' as Underlag,
        over: 0,
        tak: false,
        /** Id-en til borgen du er i, eller tomt. */
        borg: '',
    };
    private vent = { fugl: 2, ugle: 8, drypp: 1, hammer: 4, torden: 6, borg: 3 };
    private slag = 0;
    private side = 0;

    constructor(s: Spill) {
        this.s = s;
    }

    /** Kalles hvert steg. `baal` sier om det brenner et bål eller en fakkel like ved. */
    steg(dt: number, baal: boolean) {
        const { s } = this,
            j = s.jeg,
            hule = !!s.hule,
            { modus, vy } = s.kropp,
            t = s.himmel.klokke;
        if ((this.sjekk -= dt) < 0) {
            this.sjekk = 0.25;
            this.rundt(j.x, j.y, j.z, hule);
        }
        const h = this.hvor,
            by = hule ? 1e9 : Math.hypot(j.x, j.z),
            dag = mellom(t, 5.2, 20.3),
            fare = s.fiender.fare,
            // Været kommer fra himmelen. Fugler og gresshopper tier når det regner.
            regn = hule ? 0 : s.himmel.regn,
            torrt = klem(1 - regn * 2.2, 0, 1),
            // Høyt til værs hører du nesten bare vind.
            nede = hule ? 0 : klem(1.15 - h.over / 32, 0, 1),
            gront = h.land === 'dal' || h.land === 'skog' || h.land === 'kyst';
        // I festningene høres stedet: havet slår mot skroget, isen drypper, og lavaen brummer.
        const borg = hule ? '' : h.borg,
            isen = s.himmel.iIsen;
        settSted(h.underlag, hule || isen);

        const styrker: Record<Lokke, number> = {
            vind: hule ? 0 : isen ? 0.04 : 0.05 + 0.14 * klem(j.y / 130, 0, 1) + (gront ? 0 : 0.07),
            fart: hule
                ? 0
                : modus === 'sveve'
                  ? 0.2
                  : modus === 'luft'
                    ? 0.4 * klem((-vy - 7) / 20, 0, 1)
                    : 0,
            bekk: 0.28 * h.bekk * nede,
            foss: 0.6 * h.foss,
            hav: Math.max(0.34 * h.hav, borg === 'kyst' ? 0.2 : 0) * nede,
            natt: gront || h.land === 'taake' ? 0.14 * (1 - dag) * nede * torrt : 0,
            by: 0.11 * klem(1.2 - by / 75, 0, 1) * (0.2 + 0.8 * mellom(t, 6, 21.5)) * nede,
            ild:
                0.3 *
                klem(
                    s.effekter.brann[0].intensity / 40 +
                        (baal ? 0.5 : 0) +
                        (borg === 'ild' ? 0.75 : 0),
                    0,
                    1
                ),
            hule: hule ? 0.25 : isen ? 0.22 : borg === 'taake' ? 0.13 : 0,
            // Under tak trommer regnet på treverket, og resten høres gjennom veggen.
            regn: regn ** 0.7 * (h.tak ? 0.04 : 0.24),
            tak: h.tak ? regn ** 0.7 * 0.15 : 0,
        };
        lokkene(styrker);
        // I det første minuttet hentes bare det som trengs på stupet og i lufta.
        if (lydtid() > 60 || (fare > 0.3 && h.over < 6) || hule || dag < 0.6) hentResten();
        this.smaalyder(dt, hule || isen, by, dag, nede * (1 - fare) * torrt, gront);
        if ((borg === 'kyst' || borg === 'ild') && (this.vent.borg -= dt) < 0) {
            // Plankene knaker i skipet, og i smia slår noen på jern et sted lenger inne.
            if (borg === 'kyst') lyd('knak', 0.12 + 0.12 * Math.random());
            else stedlyd('hammer', 0.22 + 0.2 * Math.random(), Math.random() * 1.6 - 0.8);
            this.vent.borg = borg === 'kyst' ? 5 + Math.random() * 9 : 1 + Math.random() * 5;
        }
        if (regn > 0.7 && (this.vent.torden -= dt) < 0) {
            // Fjernt og sjelden. Er ikke fila framme ennå, prøver vi igjen snart.
            const v = 0.25 + 0.45 * Math.random() * regn;
            this.vent.torden = stedlyd('torden', v, Math.random() * 1.2 - 0.6)
                ? 45 + Math.random() * 60
                : 5;
        }
        const { sjef } = s.tavle.s;
        this.musikk.steg(lydanlegg(), {
            naa: s.naa,
            modus,
            hoyde: h.over,
            fare,
            klokke: t,
            hule,
            land: h.land,
            base: hule ? -1 : baseVed(j.x, j.z),
            sjef: sjef ? klem(sjef.liv / sjef.maks, 0, 1) : undefined,
            rir: !!s.kropp.ritt,
            by,
            bygger: !!s.bygging.valgt,
            stupet: Math.hypot(j.x - UTKIKKEN.x, j.z - UTKIKKEN.z) < 45,
            svevd: !!s.sp.gjort.svevd,
            oyeblikk:
                s.lysene.viser || s.baatturen.paaSjoen || s.brutroll.stort
                    ? 'stort'
                    : s.gardene.feirer
                      ? 'fest'
                      : s.dagen.storre || s.hulene.forPorten || s.bryllup.her
                        ? 'stille'
                        : s.oya.stemning.oyeblikk,
            helst: s.oya.stemning.helst,
            fart: klem(Math.hypot(s.kropp.v.x, s.kropp.v.z) / 6, 0, 1),
        });
    }
    private rundt(x: number, y: number, z: number, hule: boolean) {
        const h = this.hvor;
        if (hule) {
            Object.assign(h, {
                bekk: 0,
                foss: 0,
                hav: 0,
                over: 0,
                tak: false,
                borg: '',
                underlag: 'stein',
            });
            return;
        }
        const e = elvVed(x, z),
            b = bakke(x, z);
        h.land = markdel(x, z);
        const borg = borgVed(x, z);
        h.borg = borg?.id ?? '';
        h.over = Math.max(0, this.s.kropp.over());
        const o = this.s.hoyder.stotte(x, z, y + 12, 0);
        h.tak = o !== null && o > y + 1.7;
        h.bekk = klem(1 - (e.d - e.bred * 0.5) / 34, 0, 1) ** 1.5;
        h.foss = formerNaer(x, z, 130).reduce((v, f) => {
            const q = fossAv(f);
            if (!q) return v;
            const d = Math.hypot(q.x - x, q.y - y, q.z - z);
            return Math.max(v, klem(1.1 - d / 85, 0, 1) ** 2 * klem(q.bred / 9, 0.45, 1));
        }, 0);
        // Havet: hvor mange av retningene rundt deg er sjø?
        h.hav = RETNINGER.reduce(
            (v, [a, c]) =>
                v +
                (markdel(x + a * 28, z + c * 28) === 'hav' ? 0.16 : 0) +
                (markdel(x + a * 70, z + c * 70) === 'hav' ? 0.08 : 0),
            0
        );
        h.hav = klem(h.hav, 0, 1);
        const vei = veiVed(x, z);
        if (borg) {
            const [px, pz] = tilPlan(borg, x, z);
            h.underlag =
                borg.id === 'kyst'
                    ? Math.abs(px) < skrogbredde(pz) && (pz > 27 || pz < 13.6)
                        ? 'tre'
                        : 'jord'
                    : borg.id === 'fjell'
                      ? 'jord'
                      : 'stein';
            return;
        }
        h.underlag =
            y > b + 0.35
                ? // Oppe på et troll av stein klinger det i stein.
                  vedKlatrevei(x, z)
                    ? 'stein'
                    : 'tre'
                : Math.hypot(x, z) < 34 || h.land === 'ild' || (h.land === 'fjell' && b > 90)
                  ? 'stein'
                  : vei.d < vei.bred * 0.5 + 0.6 || (h.land === 'kyst' && b < 3.5)
                    ? 'jord'
                    : 'gress';
    }
    /** Fugler, ugle, dråper og smeden. De kommer litt på måfå, så det aldri går i ring. */
    private smaalyder(
        dt: number,
        hule: boolean,
        by: number,
        dag: number,
        nede: number,
        gront: boolean
    ) {
        const v = this.vent,
            r = Math.random,
            side = () => r() * 1.6 - 0.8,
            t = this.s.himmel.klokke;
        if ((v.fugl -= dt) < 0) {
            const skog = this.hvor.land === 'skog',
                morgen = t < 8.5;
            v.fugl = (skog || morgen ? 1.2 : 2.2) + r() * r() * (skog ? 5 : 9);
            if (gront) stedlyd('fugl', dag * nede * (0.08 + 0.34 * r() * r()), side());
        }
        if ((v.ugle -= dt) < 0) {
            v.ugle = 16 + r() * 26;
            if (gront && by > 70) stedlyd('ugle', (1 - dag) * nede * (0.14 + 0.25 * r()), side());
        }
        if (hule && (v.drypp -= dt) < 0) {
            v.drypp = 0.7 + r() * 4;
            stedlyd('drypp', 0.08 + 0.4 * r() * r(), side());
        }
        if (by < 110 && (v.hammer -= dt) < 0) {
            // Smeden slår noen slag, og så varmer han jernet igjen.
            if (!this.slag) {
                this.slag = 3 + Math.floor(r() * 5);
                this.side = side() * 0.6;
            }
            v.hammer = --this.slag ? 0.52 + r() * 0.05 : 7 + r() * 9;
            if (t > 7 && t < 19)
                stedlyd('hammer', nede * 0.5 * klem(1.15 - by / 95, 0, 1), this.side);
        }
    }
}
