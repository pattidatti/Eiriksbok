// Å ri: plystre, så kommer dyret ditt løpende og du sitter på ryggen. Dyrene får du hos Ragna i stallen
// (regler/ridedyr.ts). Her ligger ridninga selv, dyret som venter på deg, og dyrene de andre elevene rir på.
// De ville dyrene lar seg ikke ri lenger, men står du stille, kommer de bort og vil bli klappet.

import * as T from 'three';
import { lyd } from '../lyd';
import { LANDVARE, type Tingen } from '../regler/ting';
import { gang, nyttGanglag, takt } from '../regler/ganglag';
import { bakke, BYRADIUS, landsdel, vannflate, veiVed } from '../regler/kart';
import {
    RIDEDYR,
    fartMed,
    harDyr,
    lesDyr,
    nummerAv,
    salen,
    valgtDyr,
    velgDyr,
    type Dyreevne,
    type Ridedyrid,
} from '../regler/ridedyr';
import { gjor, maksLiv } from '../regler/spiller';
import { bland, klem, vinkel } from '../regler/tall';
import type { Trinn } from '../regler/ting';
import type { Spill } from '../spill';
import { felles } from './bygg';
import type { Dyr, Gloen } from './dyr';
import type { Dyreslag } from './dyremodeller';
import type { Modellhjelp } from './modellhjelp';
import { rigg } from './ridedyrmodeller';
import { Rideflokk, type Stilling } from './rideflokk';
import { RYGG } from './stormfugl';

/** De ville dyrene som er nysgjerrige på deg, og det du kaller dem. */
const VILLE: Partial<Record<Dyreslag, string>> = {
        hjort: 'hjorten',
        hind: 'hinden',
        geit: 'geita',
    },
    /** Hofta til figuren når den sitter, over føttene, og hvor mye salen løfter deg. */
    HOFTE = 0.74,
    SAL = 0.075,
    STJERNE = new T.Color('#9fe0ff'),
    GLO = new T.Color('#ff8a3c'),
    LYS = new T.Color('#fff0c4');

/** Er det ledig bakke her, uten hus eller tak over? */
export const fritt = (s: Spill, x: number, z: number) => {
    const g = bakke(x, z),
        h = s.hoyder.stotte(x, z, g + 16);
    return h === null || h < g + 0.7;
};
/** Ett ridedyr, ditt, et vilt eller en annen elevs, og hvordan det står akkurat nå. */
export class Kropping {
    id: Ridedyrid;
    sal: Trinn | null;
    x = 0;
    y = 0;
    z = 0;
    r = 0;
    s = 1;
    fart = 0;
    fase = Math.random();
    vis = 1;
    readonly st: Stilling = { ...nyttGanglag(), vri: 0, hale: 0 };
    /** Hodet ned for å gresse, 0-1, og dit det ser. */
    gress = 0;
    ser = 0;
    /** Hvor mye det legger seg i svingen, og hvor bratt bakken er. */
    krenk = 0;
    private bakken = 0;
    private r0 = 0;
    private pust = Math.random() * 50;
    /** Løft og vipp fra bakken eller et kast, i tillegg til ganglaget. */
    kast = { loft: 0, vipp: 0, krenk: 0 };
    constructor(id: Ridedyrid, sal: Trinn | null) {
        this.id = id;
        this.sal = sal;
    }
    /** `vy` er farten opp og ned i et hopp, ellers null. Svarer sant når en fot treffer bakken i trav og galopp. */
    lev(dt: number, vy: number | null, svom = false) {
        const m = rigg(this.id).maal,
            st = this.st,
            for_ = Math.floor(this.fase * 2);
        this.pust += dt;
        this.fase += svom ? dt * 1.1 : takt(this.fart, m) * dt;
        gang(st, m, this.fase, this.fart, vy, svom);
        // Bakken foran og bak: dyret går opp ei bratt bakke med nesa opp.
        const l = m.foran.z - m.bak.z,
            sx = Math.sin(this.r),
            cz = Math.cos(this.r),
            stiger =
                vy !== null || svom
                    ? 0
                    : klem(
                          (bakke(this.x + sx * m.foran.z, this.z + cz * m.foran.z) -
                              bakke(this.x + sx * m.bak.z, this.z + cz * m.bak.z)) /
                              l,
                          -0.9,
                          0.9
                      ),
            // Står den på en brygge eller ei bru, er det ikke bakken som teller.
            paa = Math.abs(this.y - bakke(this.x, this.z)) < 0.5 ? 1 : 0;
        this.bakken = bland(this.bakken, Math.atan(stiger) * paa, Math.min(1, dt * 7));
        const snur = vinkel(this.r0, this.r) / Math.max(dt, 1e-3);
        this.r0 = this.r;
        this.krenk = bland(
            this.krenk,
            klem(-snur * this.fart * 0.012, -0.22, 0.22),
            Math.min(1, dt * 6)
        );
        st.vipp += -this.bakken + this.kast.vipp;
        // Hodet holder seg vannrett, og ser dit det svinger.
        const rolig = this.fart < 0.6 && vy === null && !svom;
        st.nikk += this.bakken * 0.5 + this.gress * 1.25 + (rolig ? 0.03 * Math.sin(this.pust) : 0);
        st.vri = bland(st.vri, this.ser || klem(snur * 0.16, -0.5, 0.5), Math.min(1, dt * 5));
        st.hale =
            0.1 * Math.sin(this.pust * 1.7) +
            (Math.sin(this.pust * 0.41) > 0.8 ? 0.35 * Math.sin(this.pust * 7) : 0) -
            this.krenk * 1.4;
        return this.fart > 2.2 && vy === null && !svom && Math.floor(this.fase * 2) !== for_;
    }
    /** Hvor ryggen er akkurat nå: hvor høyt, og hvor langt fram for midten av dyret. */
    sete() {
        const q = rigg(this.id),
            v = this.st.vipp,
            y = q.rygg + (this.sal ? SAL : 0.02);
        return {
            y: (y * Math.cos(v) - q.sete * Math.sin(v) + this.st.loft) * this.s + this.kast.loft,
            fram: (Math.sin(v) * y + q.sete * Math.cos(v)) * this.s,
        };
    }
    tegn(f: Rideflokk, farge: T.Color | null, gloen: Gloen | null) {
        if (this.vis <= 0) return;
        const v = this.vis * this.vis * (3 - 2 * this.vis),
            { evne } = RIDEDYR[this.id];
        f.legg(
            this.id,
            this.sal,
            { x: this.x, y: this.y + this.kast.loft, z: this.z, r: this.r, s: this.s * v },
            this.st,
            farge,
            this.krenk + this.kast.krenk
        );
        const natt = felles.natt.value;
        if (!gloen || (evne !== 'lyser' && evne !== 'svever' && evne !== 'ildfast')) return;
        // Et svakt skinn rundt hodet på dem som lyser, sterkest om natta.
        const { om, nakke } = rigg(this.id),
            c = evne === 'svever' ? STJERNE : evne === 'lyser' ? LYS : GLO,
            y = nakke[1] + (evne === 'ildfast' ? 0.1 : 0.45),
            z = (nakke[2] + om[2]) / 2 + 0.1;
        gloen(
            this.x + Math.sin(this.r) * z,
            this.y + this.st.loft + y,
            this.z + Math.cos(this.r) * z,
            evne === 'ildfast' ? 1.5 : 2.4,
            c,
            (0.08 + 0.42 * natt) * v
        );
    }
}
type Mitt = Kropping & { t: 'borte' | 'kommer' | 'staar' | 'gaar'; tid: number };
export class Ridet {
    /** Sitter du på dyret akkurat nå? */
    oppe = false;
    /** Et vilt dyr som er nysgjerrig på deg. */
    nys: Dyr | null = null;
    readonly flokk: Rideflokk;
    private s: Spill;
    /** Dyret ditt, når det er her. */
    private mitt: Mitt | null = null;
    private stille = 0;
    private hjerte = 0;
    private staar = 0;
    private satte = 0;
    private andre = new Map<number, Kropping & { y0: number; vy: number; sett: number }>();
    constructor(s: Spill, hjelp: Modellhjelp | null, hoy: boolean) {
        this.s = s;
        this.flokk = new Rideflokk(s.ute, hjelp, hoy ? 1 : 0.5, hoy);
        s.rydd.push(() => this.flokk.dispose());
    }
    /** Det dyret du rir på, kan. */
    evne(e: Dyreevne) {
        return this.oppe && !!this.mitt && RIDEDYR[this.mitt.id].evne === e;
    }
    /** Dyret og salen, til de andre elevene. */
    get rir(): { id: Ridedyrid; sal: Trinn } | null {
        const m = this.mitt,
            vill = this.s.temming.id;
        // Prøver du å temme et dyr, ser de andre at du sitter på det.
        if (vill) return { id: vill, sal: 0 };
        return this.oppe && m ? { id: m.id, sal: m.sal ?? 0 } : null;
    }
    /** Hvilket dyr du sitter på. 0 er ingen. */
    get nummer() {
        return this.rir ? nummerAv(this.rir.id) : 0;
    }
    /** Dyret som er ute hos deg nå, så det ikke står i stallen samtidig. */
    get ute() {
        return this.mitt?.id ?? null;
    }
    get har() {
        return !!valgtDyr(this.s.sp);
    }

    /* ---------- plystre ---------- */
    /** Knappen for dyret: plystre på det, eller stig av. */
    knapp() {
        const s = this.s;
        if (this.oppe) return this.av();
        const id = valgtDyr(s.sp);
        if (!id) return;
        const nei = this.hindret();
        if (nei) {
            lyd('nei', 0.5);
            return s.tavle.si(nei);
        }
        lyd('plystre');
        this.kall(id);
    }
    /** Hvorfor dyret ikke kan komme nå, med få ord. */
    private hindret() {
        const s = this.s,
            j = s.jeg;
        if (s.hule) return 'Dyret tør ikke gå ned hit';
        if (s.baatturen.paaSjoen || s.temming.paa || s.funn.rir || s.nede > 0)
            return 'Ikke akkurat nå';
        if (s.fiender.fare > 0.45) return 'Ikke midt i en kamp';
        if (s.kropp.modus !== 'gaa') return 'Dyret når deg ikke her';
        if (!fritt(s, j.x, j.z) || Math.abs(j.y - bakke(j.x, j.z)) > 1.2)
            return 'Det er ikke plass til dyret her';
        return null;
    }
    /** Dyret kommer løpende. `ny` er første gang, da er det litt fest. */
    kall(id: Ridedyrid) {
        const s = this.s,
            j = s.jeg,
            sal = salen(s.sp);
        velgDyr(s.sp, id);
        // Står det alt ved siden av deg, kommer det derfra.
        const m = this.mitt;
        if (m?.id === id && m.t !== 'borte' && Math.hypot(m.x - j.x, m.z - j.z) < 26) {
            m.sal = sal;
            m.t = 'kommer';
            m.tid = 0;
            return;
        }
        const ny = Object.assign(new Kropping(id, sal), { t: 'kommer', tid: 0 }) as Mitt,
            bak = s.kamera.vend + Math.PI;
        let best: [number, number] | null = null;
        for (const a of [17, 12, 7, 4])
            for (let k = 0; k < 10 && !best; k++) {
                // Helst skrått bakfra, så du ser det komme inn i bildet.
                const v = bak + (k % 2 ? 1 : -1) * (0.75 + Math.floor(k / 2) * 0.5),
                    x = j.x + Math.sin(v) * a,
                    z = j.z + Math.cos(v) * a;
                if (this.vei(x, z, j.x, j.z)) best = [x, z];
            }
        const [x, z] = best ?? [j.x - Math.sin(j.r) * 1.5, j.z - Math.cos(j.r) * 1.5];
        ny.x = x;
        ny.z = z;
        ny.y = bakke(x, z);
        ny.r = Math.atan2(j.x - x, j.z - z);
        ny.vis = 0;
        ny.fart = 9;
        this.mitt = ny;
    }
    /** Er det fri bakke hele veien? */
    private vei(x: number, z: number, tx: number, tz: number) {
        const n = Math.ceil(Math.hypot(tx - x, tz - z) / 1.4);
        let h0 = bakke(x, z);
        for (let i = 0; i <= n; i++) {
            const a = bland(x, tx, i / n),
                b = bland(z, tz, i / n),
                h = bakke(a, b);
            if (!fritt(this.s, a, b) || vannflate(a, b) > h + 0.5 || Math.abs(h - h0) > 1.9)
                return false;
            h0 = h;
        }
        return true;
    }

    /* ---------- opp og av ---------- */
    private opp() {
        const s = this.s,
            j = s.jeg,
            d = this.mitt!,
            q = RIDEDYR[d.id];
        gjor(s.sp, 'ri');
        gjor(s.sp, `ridd:${d.id}`);
        s.tavle.endret();
        this.nys = null;
        this.oppe = true;
        this.satte = 0;
        this.staar = -1;
        d.sal = salen(s.sp);
        d.vis = 1;
        d.gress = 0;
        d.kast = { loft: 0, vipp: 0, krenk: 0 };
        j.x = d.x;
        j.z = d.z;
        j.r = j.vilR = d.r;
        j.kvetsj = 0.2;
        s.kamera.ekstra = 1.6 + rigg(d.id).rygg * 0.4;
        s.kropp.ritt = {
            fart: fartMed(d.id, d.sal),
            spenst: q.spenst,
            svom: q.evne === 'svommer' ? 9.4 : 5.4,
            evne: q.evne,
        };
        // Farten er med deg opp i sadelen.
        s.kropp.v.x = Math.sin(d.r) * Math.min(d.fart, 5);
        s.kropp.v.z = Math.cos(d.r) * Math.min(d.fart, 5);
        lyd('hopp', 0.8);
        lyd('puff', 0.5);
        s.stov(d.x, d.y, d.z, 6);
    }
    av() {
        const { s, mitt } = this,
            j = s.jeg;
        if (!this.oppe) return;
        this.oppe = false;
        s.kropp.ritt = null;
        s.kamera.ekstra = 0;
        j.gjor = null;
        j.hopp = j.lener = 0;
        if (!mitt) return;
        mitt.t = 'staar';
        mitt.tid = 0;
        mitt.fart = 0;
        // Du havner på siden av dyret, der det er plass.
        for (const k of [1, -1]) {
            const x = j.x + Math.cos(j.r) * 1.15 * k,
                z = j.z - Math.sin(j.r) * 1.15 * k;
            if (s.hule || !fritt(s, x, z) || Math.abs(bakke(x, z) - j.y) > 0.8) continue;
            j.x = x;
            j.z = z;
            break;
        }
    }
    bruk() {
        const s = this.s,
            j = s.jeg;
        // Det folk har å si, og det du kan bruke, går foran. Det er spill.ts som velger.
        if (this.oppe)
            return this.staar > 0.5 && s.kropp.modus === 'gaa'
                ? { tekst: 'Stig av', gjor: () => this.av() }
                : null;
        if (s.kropp.modus !== 'gaa') return null;
        const ser = (d: { x: number; y: number; z: number }, a: number, cos: number) => {
            const l = Math.hypot(d.x - j.x, d.z - j.z);
            return (
                l < a &&
                Math.abs(d.y - j.y) < 1.6 &&
                (l < 1.2 || Math.cos(vinkel(j.r, Math.atan2(d.x - j.x, d.z - j.z))) > cos)
            );
        };
        const m = this.mitt;
        if (m && (m.t === 'staar' || m.t === 'gaar') && ser(m, 3, -0.4))
            return { tekst: `Ri på ${RIDEDYR[m.id].den}`, gjor: () => this.opp() };
        const n = this.nys;
        if (n && !n.klappet && VILLE[n.slag] && ser(n, 3.2, 0.4))
            return { tekst: `Klapp ${VILLE[n.slag]}`, gjor: () => this.klapp(n) };
        return null;
    }
    /** Det ville dyret liker deg. Etterpå går det sin vei. */
    private klapp(d: Dyr) {
        const s = this.s;
        d.klappet = true;
        this.hjerte = 0;
        s.jeg.gjor = 'hjelpe';
        this.klapper = 1.1;
        lyd('puff', 0.4);
        s.effekter.sprut(d.x, d.y + 1.7, d.z, 14, ['#ff8fa8', '#ffd0dc', '#fff2c4'], {
            fart: 1.8,
            opp: 3,
            s: 0.19,
            liv: 1.1,
            g: 2.5,
            glo: true,
        });
        if (gjor(s.sp, 'klappet') === 1) s.tavle.si('Du har fått en venn', 'god');
        s.gaXp('dyrke', 4);
    }
    private klapper = 0;

    /* ---------- ett steg ---------- */
    steg(dt: number, dyr: Dyr[]) {
        const s = this.s,
            { kropp, jeg: j } = s;
        if (this.klapper > 0 && (this.klapper -= dt) <= 0 && j.gjor === 'hjelpe') j.gjor = null;
        if (s.hule || s.nede > 0) this.av();
        if (s.hule) return void (this.mitt = null);
        if (!this.oppe) {
            if (this.mitt) this.vente(this.mitt, dt);
            else if (s.naa > 6 && !this.varmet) this.varm();
            return this.nysgjerrig(dt, dyr);
        }
        const d = this.mitt!,
            fart = Math.hypot(kropp.v.x, kropp.v.z),
            luft = kropp.modus === 'luft',
            svom = kropp.modus === 'svom';
        this.satte += dt;
        this.staar = fart < 0.4 && !luft ? this.staar + dt : 0;
        if ((kropp.modus !== 'gaa' && !luft && !svom) || j.rull > 0 || j.slag >= 0)
            return this.av();
        d.r = j.r;
        d.fart = fart;
        d.vis = 1;
        // Høyden følger bakken mykt, så trapper og steiner ikke rister deg.
        d.y = j.y;
        const tramp = d.lev(dt, luft ? kropp.vy : null, svom),
            q = d.sete(),
            sx = Math.sin(j.r),
            cz = Math.cos(j.r);
        d.x = j.x - sx * q.fram;
        d.z = j.z - cz * q.fram;
        if (tramp) this.tramp(d, fart);
        // Et lite hopp opp i sadelen, og så vugger du med i spranget.
        const inn = Math.min(1, this.satte / 0.28);
        j.gjor = 'ri';
        j.fart = j.luft = j.vy = j.svommer = 0;
        // Du legger deg inn i svingen sammen med dyret.
        j.lener = d.krenk;
        j.hopp = (q.y - HOFTE) * inn + Math.sin(inn * Math.PI) * 0.5;
        this.evnene(dt, d, fart);
    }
    /** En fot treffer bakken: lyd, støv, og det de sjeldne dyrene legger etter seg. */
    private tramp(d: Kropping, fart: number) {
        const s = this.s,
            { evne } = RIDEDYR[d.id];
        lyd('dunk', (fart > 6 ? 0.11 : 0.05) * (evne === 'skremmer' ? 1.6 : 1));
        if (fart > 6) s.stov(d.x, d.y, d.z, 3);
        const spor = (farger: string[], n: number) =>
            s.effekter.sprut(
                d.x - Math.sin(d.r) * 0.6,
                d.y + 0.15,
                d.z - Math.cos(d.r) * 0.6,
                n,
                farger,
                {
                    fart: 0.7,
                    opp: 0.9,
                    s: 0.12,
                    liv: 1.2,
                    g: 0.6,
                    glo: true,
                }
            );
        if (evne === 'ildfast') spor(['#ff8a3c', '#ffc25a'], 3);
        else if (evne === 'svever') spor(['#9fe0ff', '#ffffff', '#c9a8ff'], 4);
        else if (evne === 'fryser') spor(['#dff6ff', '#ffffff'], 2);
    }
    private ridd = 0;
    private melk = 0;
    /** Det dyret kan, som ikke bor i kroppen: snuse opp ting, og gi melk. */
    private evnene(dt: number, d: Kropping, fart: number) {
        const s = this.s,
            { jeg: j, sp } = s;
        if (this.evne('melk')) {
            this.melk += dt;
            if (this.melk > 1.4) {
                this.melk = 0;
                if (sp.liv < maksLiv(sp)) {
                    sp.liv = Math.min(maksLiv(sp), sp.liv + 1);
                    s.tavle.endret();
                }
            }
        }
        if (!this.evne('snuser') || fart < 4) return;
        this.ridd += fart * dt;
        if (this.ridd < 260 || Math.hypot(j.x, j.z) < BYRADIUS + 20 || veiVed(j.x, j.z).d < 6)
            return;
        this.ridd = 0;
        const land = landsdel(j.x, j.z),
            t: Tingen = Math.random() < 0.6 || land === 'hav' ? 'urt' : LANDVARE[land];
        s.effekter.sprut(
            d.x + Math.sin(d.r) * 1.3,
            d.y + 0.2,
            d.z + Math.cos(d.r) * 1.3,
            12,
            ['#7a5a3c', '#a5804f', '#7fae4a'],
            {
                fart: 2.4,
                opp: 4,
                s: 0.16,
                liv: 0.7,
            }
        );
        lyd('plukk', 0.7);
        s.slippTing(t, 1, d.x + Math.sin(d.r) * 1.5, d.y + 0.5, d.z + Math.cos(d.r) * 1.5);
    }
    private varmet = false;
    /** Lager dyret ditt på forhånd, så det er her med en gang når du plystrer. */
    private varm() {
        const id = valgtDyr(this.s.sp);
        this.varmet = !id || this.flokk.varm(id, salen(this.s.sp));
    }
    /** Dyret ditt når du ikke sitter på det. */
    private vente(m: Mitt, dt: number) {
        const s = this.s,
            j = s.jeg,
            dx = j.x - m.x,
            dz = j.z - m.z,
            a = Math.hypot(dx, dz);
        m.tid += dt;
        let vil = 0,
            mot = m.r;
        if (m.t === 'kommer') {
            // Formene lages i en egen tråd. Dyret venter utenfor bildet til de er klare.
            if (!this.flokk.varm(m.id, m.sal)) return void (m.tid = 0);
            m.vis = Math.min(1, m.vis + dt * 4);
            mot = Math.atan2(dx, dz);
            // Det bremser først når det er helt framme.
            vil = klem(a * 1.6, 5, 13);
            m.gress = 0;
            if (a < 1.5 || (m.tid > 3.2 && a < 6)) {
                if (this.hindret()) {
                    m.t = 'staar';
                    m.tid = 0;
                } else return this.opp();
            }
            if (m.tid > 5) m.t = 'gaar';
        } else if (m.t === 'staar') {
            // Det gresser og venter. Går du langt bort, går det hjem til stallen.
            const by = Math.hypot(m.x, m.z) < BYRADIUS;
            m.gress = bland(
                m.gress,
                Math.sin(m.tid * 0.5) > -0.2 && m.tid > 3 ? 1 : 0,
                Math.min(1, dt * 2)
            );
            m.ser = m.gress > 0.3 ? 0 : klem(vinkel(m.r, Math.atan2(dx, dz)), -1, 1);
            if (a > 34 || m.tid > (by ? 14 : 90)) {
                m.t = 'gaar';
                m.tid = 0;
            }
        } else {
            m.gress = Math.max(0, m.gress - dt * 3);
            m.ser = 0;
            mot = Math.atan2(-dx, -dz);
            vil = 9;
            if (m.tid > 0.7) m.vis = Math.max(0, m.vis - dt * 1.1);
            if (m.vis <= 0 || !m.vis) return void (this.mitt = null);
        }
        m.fart = bland(m.fart, vil, Math.min(1, dt * (vil ? 5 : 9)));
        m.r += klem(vinkel(m.r, mot), -dt * 7, dt * 7);
        const x = m.x + Math.sin(m.r) * m.fart * dt,
            z = m.z + Math.cos(m.r) * m.fart * dt;
        if (m.t === 'gaar' && !fritt(s, x, z)) m.vis = Math.max(0, m.vis - dt * 3);
        else {
            m.x = x;
            m.z = z;
        }
        m.y = bland(
            m.y,
            Math.max(bakke(m.x, m.z), vannflate(m.x, m.z) - 1.1),
            Math.min(1, dt * 14)
        );
        if (m.lev(dt, null) && a < 30) lyd('dunk', 0.09 * klem(1 - a / 34, 0, 1));
        // Lander du på ryggen til det, sitter du.
        if (
            m.t === 'staar' &&
            s.kropp.modus === 'luft' &&
            s.kropp.vy < -1 &&
            j.slag < 0 &&
            a < 1.15 &&
            Math.abs(j.y - m.y - 1.4) < 1
        )
            this.opp();
    }
    /** Står du helt stille, vinner nysgjerrigheten hos de ville. */
    private nysgjerrig(dt: number, dyr: Dyr[]) {
        const s = this.s,
            j = s.jeg,
            n = this.nys;
        this.stille =
            s.farten < 0.3 && j.slag < 0 && s.kropp.modus === 'gaa' ? this.stille + dt : 0;
        if (n) {
            const a = Math.hypot(n.x - j.x, n.z - j.z);
            if (a > 46 || !dyr.includes(n) || (s.farten > 4.4 && a > 3.5) || j.slag >= 0)
                this.nys = null;
            // Små hjerter når det er framme, så du ser at det liker deg.
            if (a < 3.4 && (this.hjerte -= dt) < 0) {
                if (n.klappet) this.nys = null;
                this.hjerte = 1.1;
                s.effekter.sprut(n.x, n.y + 2.1, n.z, 2, ['#ff8fa8', '#ffc4d2'], {
                    fart: 0.5,
                    opp: 1.6,
                    s: 0.17,
                    liv: 1.1,
                    g: 1,
                    glo: true,
                });
            }
        } else if (this.stille > 1.1 && s.fiender.fare < 0.2 && !s.apning.kista) {
            let best = 27;
            for (const d of dyr) {
                const a = Math.hypot(d.x - j.x, d.z - j.z);
                if (!VILLE[d.slag] || d.klappet || d.s < 0.8 || a > best || d.hr < 0) continue;
                if (d.t === 'flykter' || d.t === 'borte' || Math.abs(d.y - j.y) > 6) continue;
                best = a;
                this.nys = d;
            }
        }
    }
    /** Styrer det ville dyret som er nysgjerrig. Svarer hvor fort det vil gå, eller null for de andre. */
    vil(d: Dyr): { fart: number; nikk: number; vri: number } | null {
        if (d !== this.nys) return null;
        const j = this.s.jeg,
            a = Math.hypot(d.x - j.x, d.z - j.z),
            ser = klem(vinkel(d.r, Math.atan2(j.x - d.x, j.z - d.z)), -1.2, 1.2);
        d.t = 'ser';
        d.tid = 2;
        // Den går rundt deg og stiller seg der du ser den.
        const her = Math.atan2(d.x - j.x, d.z - j.z),
            til = her + klem(vinkel(her, this.s.kamera.vend), -0.8, 0.8);
        d.mx = j.x + Math.sin(til) * (a < 12 ? 2.3 : 0);
        d.mz = j.z + Math.cos(til) * (a < 12 ? 2.3 : 0);
        const b = Math.hypot(d.mx - d.x, d.mz - d.z);
        // Den nøler litt, går noen skritt, og snuser når den er framme.
        const nol = Math.sin(this.s.naa * 1.3 + d.s * 40) > 0.75 && a > 6;
        return {
            fart: b > 0.5 && !nol ? (a > 13 ? 6.5 : a > 7 ? 3 : 1.7) : 0,
            nikk: b < 0.6 ? 0.55 + 0.2 * Math.sin(this.s.naa * 3) : 0.15,
            vri: ser,
        };
    }

    /* ---------- tegning ---------- */
    /** Dyret ditt og dyrene de andre elevene rir på. `fugl` tegner stormfuglen under dem som har fanget den. */
    tegn(
        dt: number,
        gloen: Gloen,
        fugl: (p: { x: number; y: number; z: number; r: number; s: number }, slaar: number) => void
    ) {
        const { s } = this,
            f = this.flokk;
        f.tom();
        this.mitt?.tegn(f, s.jeg.f.kjole, gloen);
        for (const v of this.gjester) v.tegn(f, null, gloen);
        this.gjester.length = 0;
        for (const a of s.nett?.andre.liste.values() ?? []) {
            const d = lesDyr(a.flagg);
            a.dyr = d ? RIDEDYR[d.id].navn : undefined;
            if ((a.flagg >> 8) & 4) {
                a.f.gjor = 'ri';
                a.f.fart = a.f.luft = a.f.hopp = 0;
                fugl(
                    { x: a.f.x, y: a.f.y - RYGG, z: a.f.z, r: a.f.r, s: 6 },
                    0.08 + Math.sin(s.naa * 2.9 + a.id) * 0.35
                );
                continue;
            }
            if (!d) {
                if (a.f.gjor === 'ri') {
                    a.f.gjor = null;
                    a.f.hopp = 0;
                }
                this.andre.delete(a.id);
                continue;
            }
            let q = this.andre.get(a.id);
            if (!q || q.id !== d.id || q.sal !== d.sal) {
                q = Object.assign(new Kropping(d.id, d.sal), { y0: a.f.y, vy: 0, sett: 0 });
                this.andre.set(a.id, q);
            }
            const g = Math.max(bakke(a.f.x, a.f.z), vannflate(a.f.x, a.f.z) - 1.08),
                vann = vannflate(a.f.x, a.f.z) - bakke(a.f.x, a.f.z) > 1.2,
                fryser = RIDEDYR[d.id].evne === 'fryser';
            q.vy = bland(q.vy, (a.f.y - q.y0) / Math.max(dt, 1e-3), Math.min(1, dt * 12));
            q.y0 = a.f.y;
            q.r = a.f.r;
            q.fart = a.fart;
            q.y = a.f.y;
            const luft = a.f.y > g + 0.7 && Math.abs(q.vy) > 1.2 && !fryser;
            q.lev(dt, luft ? q.vy : null, vann && !fryser);
            const w = q.sete();
            q.x = a.f.x - Math.sin(q.r) * w.fram;
            q.z = a.f.z - Math.cos(q.r) * w.fram;
            a.f.gjor = 'ri';
            a.f.fart = a.f.luft = 0;
            a.f.hopp = w.y - HOFTE;
            q.sett = s.naa;
            q.tegn(f, a.f.f.kjole, gloen);
        }
        for (const [id, q] of this.andre) if (s.naa - q.sett > 20) this.andre.delete(id);
        f.ferdig();
    }
    /** Dyr som noe annet styrer, som de ville som skal temmes. De tegnes i dette bildet. */
    private gjester: Kropping[] = [];
    gjest(v: Kropping) {
        this.gjester.push(v);
    }
    /** Dyret er ditt fra nå av, og du sitter alt på det. */
    overta(v: Kropping) {
        const s = this.s;
        if (!harDyr(s.sp, v.id)) return;
        this.mitt = Object.assign(v, { t: 'staar' as const, tid: 0 });
        velgDyr(s.sp, v.id);
        this.opp();
        this.satte = 1;
    }
}
