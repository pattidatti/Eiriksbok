// Hendelseslederen i spillet. Regissøren (regler/regissor.ts) velger hva som skal skje. Lederen finner et
// sted foran eleven, setter opp scenen, lar den spille og rydder etterpå.
//
// En ny scene: legg et kort i regler/scener.ts, og skriv en funksjon med samme navn i en av filene her.
// Funksjonen får et Rom og gir tilbake noe med `steg(dt)`, som svarer ja når scenen er over. Har scenen
// monstre, skriver du hva de gjør i regler/manus.ts, med samme navn. Se også toppen av rom.ts.
//
// Sammen med andre: når tjeneren styrer monstrene, er den med lavest nummer vert. Regissøren hans velger,
// og alle får den samme scenen med én beskjed (`scene` i nett/pakker.ts). Tjeneren kjører manuset. Skiller
// dere lag, eller møtes dere midt i en scene, flytter manuset seg mellom maskinen din og tjeneren.

import * as T from 'three';
import { trygtHer } from '../regler/baser';
import { BYRADIUS, bakke, landsdel, veiVed, type Land } from '../regler/kart';
import { bakholdNaer } from '../regler/bakhold';
import { funnRundt, opptatt } from '../regler/funn';
import { REIR, reirI } from '../regler/reir';
import { Regissor, TRAPP, farlighet, morkere, type Kort, type Situasjon } from '../regler/regissor';
import { EGNE_KORT, ENGTYVER, KORT, VEVVAKT, kampniva } from '../regler/scener';
import {
    FORSTE,
    FRED,
    LYSRING,
    MERMAKS,
    VENN,
    glidManus,
    harManus,
    kortManus,
    stegManus,
    valgManus,
    type Bane,
    type Manus,
    type Med,
} from '../regler/manus';
import { TEIGSIDE } from '../regler/teig';
import { nykommer } from '../regler/rolig';
import { styrkeFor } from '../regler/kryp';
import { nivaVed } from '../regler/nivaer';
import { maksLiv, niva } from '../regler/spiller';
import { bland, klem, lagTilfeldig } from '../regler/tall';
import { felles } from '../scene/bygg';
import { Ildsted } from '../scene/ild';
import { Myk } from '../scene/myk';
import type { Rekvisitter } from '../scene/rekvisitter';
import { fritt } from '../scene/ri';
import { FLAGG } from '../nett/pakker';
import type { Bruk, Spill } from '../spill';
import type { Kjemper } from '../scene/kjemper';
import { Rom, type Baal, type Spilling } from './rom';
import { DYRESCENER } from './dyrene';
import { kampen } from './fortelling';
import { FOLKESCENER } from './folkene';
import { MONSTERSCENER } from './monstrene';
import { NATTSCENER } from './natta';
import { engtyvene, vevvakta } from './forste';

export type Scene = {
    /** Så mye åpen plass den trenger, i meter. */
    plass: number;
    /** Hvor langt foran eleven den settes, fra og til. */
    langt: [number, number];
    /** Noen roper på deg. Da venter de så lenge du er i nærheten og leter. */
    roper?: boolean;
    /** Er eleven nærmere enn dette, er den med på det. 27 meter om ingenting er sagt. */
    nok?: number;
    lag: (r: Rom) => Spilling | null;
};
const SCENER: Record<string, Scene> = {
    ...DYRESCENER,
    ...FOLKESCENER,
    ...MONSTERSCENER,
    ...NATTSCENER,
    [ENGTYVER.id]: engtyvene,
    [VEVVAKT.id]: vevvakta,
    ...Object.fromEntries(
        EGNE_KORT.filter((k) => k !== ENGTYVER && k !== VEVVAKT).map((k) => [k.id, kampen])
    ),
};
const KORTENE = [...KORT, ...EGNE_KORT];
/** Hvor mye belønningen er verd i hvert land. */
const VERD: Record<Land | 'hav', number> = {
    dal: 1,
    skog: 1.4,
    kyst: 1.5,
    fjell: 1.8,
    ild: 2.3,
    taake: 2.4,
    hav: 1,
};

export class Leder {
    readonly s: Spill;
    readonly regissor: Regissor;
    private ting: Rekvisitter;
    private kjemper: Kjemper;
    /** Det som skjer nå. */
    naa: { k: Kort; rom: Rom; spill: Spilling } | null = null;
    /** Scener som er over, men ikke ryddet bort ennå. */
    private rester: Rom[] = [];
    readonly glo: Myk;
    readonly royk: Myk;
    /** Bål som scenene har tent, til lampene i spillet. */
    baal: Ildsted[] = [];
    /** Lykter som lyser i dette bildet. */
    readonly lykter: Ildsted[] = [];
    private sist = { x: 0, z: 0, r: 0 };
    private slaatt = 0;
    /** Sekunder ute i mørket uten lys i nærheten (TRAPP i regissor.ts). */
    morke = 0;
    /** Hvem natta sender. Den bytter, så du aldri er helt sikker. */
    private nattens = 0;
    /** Sist noe begynte eller sluttet mens vi var flere sammen. */
    private siste = -1e9;
    /** Hendelser som er over for min del. */
    private ferdige = new Set<number>();
    /** Tjeneren svarte ikke på en scene. Da er den eldre enn dette spillet. */
    gammelTjener = false;
    /** Bål de andre har tent. */
    private tente: (Baal & { til: number })[] = [];
    private rydding = 0;
    /** Alle som er med her: du først, og så de andre når dere er sammen. */
    folk: Med[] = [];

    constructor(s: Spill, ting: Rekvisitter, kjemper: Kjemper) {
        this.s = s;
        this.ting = ting;
        this.kjemper = kjemper;
        this.regissor = new Regissor(KORT, lagTilfeldig(Date.now() % 1e7), 16);
        this.glo = new Myk(s.ute, 440, { lys: true, kant: 0.12 });
        this.royk = new Myk(s.ute, 120, { kant: 0 });
        const g = s.sp.gjort;
        this.slaatt = g.slaatt ?? 0;
        // Den som har spilt lenge før hendelsene kom, skal ikke begynne som helt ny.
        if (g.utetid === undefined && (g.drept ?? 0) > 12) g.utetid = 900;
    }
    /** Monstrene i en scene er like sterke som de andre på stedet. De er svakere
     * til eleven har fått litt mer liv og sett seg om. */
    get styrke() {
        const { jeg, sp } = this.s,
            erfaren = klem((niva(sp, 'slaas') - 1) / 9, 0, 1),
            tid = klem((this.utetid - 600) / 2600, 0, 1);
        return styrkeFor(nivaVed(jeg.x, jeg.z)) * bland(0.6, 1, Math.max(erfaren, tid * 0.6));
    }
    get rik() {
        return VERD[landsdel(this.s.jeg.x, this.s.jeg.z)];
    }
    get utetid() {
        return this.s.sp.gjort.utetid ?? 0;
    }
    /** De første minuttene etter åpningen er fredelige. */
    get ny() {
        return this.utetid < 200;
    }
    situasjon(): Situasjon {
        const { s } = this,
            j = s.jeg,
            land = landsdel(j.x, j.z);
        return {
            naa: s.naa,
            utetid: this.utetid,
            natt: felles.natt.value,
            vei: veiVed(j.x, j.z).d,
            land: land === 'hav' ? 'kyst' : land,
            fare: s.fiender.fare,
            liv: s.sp.liv / maksLiv(s.sp),
            styrt: !!s.nett?.styrt && this.gammelTjener,
            ny: this.ny,
        };
    }
    /** Er eleven på vandring ute i verden? */
    private vandrer() {
        const { s } = this,
            j = s.jeg;
        // Den første dagen er det mestrene som har noe å si. Fremmede på veien venter til neste morgen.
        if (nykommer(s.sp)) return false;
        return (
            !s.hule &&
            !s.apning.kista &&
            !s.tavle.s.vindu &&
            !s.bygging.valgt &&
            !s.himmel.iHus &&
            !s.fiske.fase &&
            s.nede <= 0 &&
            !s.kamera.flyr &&
            // Reven eier øyeblikket så lenge den viser vei.
            s.funn.dyr.rev.vis <= 0 &&
            Math.hypot(j.x, j.z) > BYRADIUS + 24 &&
            (s.kropp.modus === 'gaa' || s.kropp.over() < 14)
        );
    }
    /** Finner et sted foran eleven med nok plass. */
    private finnPlass(c: Scene, k: Kort): [number, number, number] | null {
        const { s } = this,
            j = s.jeg,
            v = s.farten > 1.5 ? s.fartsretning : s.kamera.vend,
            R = Math.random;
        for (let n = 0; n < 26; n++) {
            const a = v + (n % 2 ? 1 : -1) * (n / 26) * 1.5 + (R() - 0.5) * 0.2,
                d = bland(c.langt[0], c.langt[1], R());
            let x = j.x + Math.sin(a) * d,
                z = j.z + Math.cos(a) * d;
            if (k.vei === 'ved') {
                // Trekk punktet inn til veikanten.
                for (let q = 0; q < 14 && veiVed(x, z).d > 3.4; q++) {
                    const e = veiVed(x, z).d,
                        gx = veiVed(x + 1, z).d - e,
                        gz = veiVed(x, z + 1).d - e,
                        l = Math.hypot(gx, gz) || 1;
                    x -= (gx / l) * Math.min(e, 8);
                    z -= (gz / l) * Math.min(e, 8);
                }
                if (veiVed(x, z).d > 5) continue;
                const e = Math.hypot(x - j.x, z - j.z);
                if (e < 26 || e > 90) continue;
            }
            if (this.ledig(x, z, c.plass)) return [x, z, Math.atan2(x - j.x, z - j.z)];
        }
        return null;
    }
    ledig(x: number, z: number, plass: number) {
        const { s } = this,
            h = bakke(x, z);
        if (
            opptatt(x, z, plass) ||
            // Ikke oppi de andre.
            this.folk.some((f) => Math.hypot(f.x - x, f.z - z) < 22) ||
            !fritt(s, x, z) ||
            Math.hypot(x, z) < BYRADIUS + 30 ||
            // Et bakhold får være i fred. Det er nok som skjer der.
            bakholdNaer(x, z, plass + 38) ||
            this.kjemper.opptar(x, z, 34) ||
            funnRundt(x, z, 60).some((f) => Math.hypot(f.x - x, f.z - z) < plass + 13) ||
            s.samfunn.alleTeiger.some((t) => Math.hypot(t.x - x, t.z - z) < plass + 32)
        )
            return false;
        for (let k = 0; k < 8; k++) {
            const a = x + Math.sin(k * 0.785) * plass,
                b = z + Math.cos(k * 0.785) * plass;
            if (!Rom.prototype.fri(a, b) || Math.abs(bakke(a, b) - h) > 0.4 * plass + 0.5)
                return false;
        }
        const i = Math.floor(x / REIR),
            q = Math.floor(z / REIR);
        for (let a = -1; a <= 1; a++)
            for (let b = -1; b <= 1; b++) {
                const l = reirI(i + a, q + b, s.trykkVed(x, z));
                if (l && Math.hypot(l.x - x, l.z - z) < plass + 24) return false;
            }
        return true;
    }
    /** Setter opp en scene. Brukes av regissøren, og når vi vil prøve en bestemt. */
    spill(id: string, sted?: [number, number]) {
        const k = KORT.find((q) => q.id === id)!,
            c = SCENER[id],
            j = this.s.jeg,
            p = sted
                ? ([...sted, Math.atan2(sted[0] - j.x, sted[1] - j.z)] as const)
                : this.finnPlass(c, k);
        return !!p && this.spillEgen(k, c, p);
    }
    /** En scene som ikke ligger i bunken, men hører til et bestemt øyeblikk i historien. */
    spillEgen(
        k: Kort,
        c: Scene,
        p: readonly [number, number, number] | readonly [number, number],
        /** Så sterke er de, ganger det vanlige. */
        ganger = 1
    ): boolean {
        const { s } = this,
            j = s.jeg,
            g = s.sp.gjort,
            { nett } = s,
            u = this.utetid,
            forste = !g.folgeren,
            // Litt flere monstre når dere er flere.
            flere = nett?.styrt ? this.naere(110).length : 0,
            m = kortManus({
                id: k.id,
                nr: (Math.floor(Date.now() / 1000) % 1e6) * 1000 + ((nett?.id ?? 0) % 1000) + 1,
                x: p[0],
                z: p[1],
                r: p[2] ?? Math.atan2(p[0] - j.x, p[1] - j.z),
                fro: Math.floor(Math.random() * 1e6),
                t: 0,
                fase: 0,
                ft: 0,
                styrke:
                    ganger * (k.niva ? styrkeFor(kampniva(k, niva(s.sp, 'slaas'))) : this.styrke),
                mer: Math.min(
                    MERMAKS,
                    flere +
                        (k.id !== 'folgeren'
                            ? +(u > 1500)
                            : forste
                              ? 0
                              : Math.min(2, Math.floor(u / 1200)))
                ),
                flagg:
                    ((g.ulvevenn ?? 0) > 0 && Math.random() < 0.6 ? VENN : 0) |
                    (forste ? FORSTE : 0) |
                    (this.ny || this.regissor.fredet ? FRED : 0),
                n: -1,
                d: [],
            }),
            // Det meste i historien er bare ditt. Men er det monstre med, er dere sammen om dem.
            felles = !!nett?.styrt && (!k.historie || harManus(k.id));
        if (!this.start(k, c, m, felles)) return false;
        if (felles) {
            this.naa!.rom.venter = 4;
            nett!.si(['scene', m], true);
        }
        return true;
    }
    private start(k: Kort, c: Scene, m: Manus, felles: boolean) {
        if (this.naa) this.avslutt(true);
        const rom = new Rom(this, m);
        rom.felles = felles;
        const spill = c.lag(rom);
        if (!spill) {
            rom.rydd(0, true);
            return false;
        }
        this.naa = { k, rom, spill };
        this.siste = this.s.naa;
        this.regissor.startet(k, this.s.naa);
        return true;
    }
    private avslutt(opplevd: boolean) {
        const n = this.naa!;
        n.spill.slutt?.();
        n.rom.slipp();
        this.rester.push(n.rom);
        this.ferdige.add(n.rom.m.nr);
        this.naa = null;
        this.siste = this.s.naa;
        this.s.fiender.manus = null;
        this.regissor.slutt(n.k, this.situasjon(), opplevd);
    }
    /* ---------- sammen med andre ---------- */
    private naere(d: number) {
        const { nett, jeg: j } = this.s;
        return nett
            ? [...nett.andre.liste.values()].filter((a) => Math.hypot(a.x - j.x, a.z - j.z) < d)
            : [];
    }
    private get bane(): Bane {
        const f = this.s.fiender;
        return {
            liste: f.liste,
            folk: this.folk,
            kolliderer: this.s.kolliderer,
            ny: (k) => f.legg(k),
            fjern: (k) => {
                f.fjern([k]);
            },
        };
    }
    private finnFolk() {
        const { s } = this,
            j = s.jeg;
        this.folk = [
            {
                id: s.nett?.styrt ? s.nett.id : 0,
                x: j.x,
                z: j.z,
                r: s.kamera.vend,
                fart: s.farten,
                borte: s.nede > 0 || trygtHer(j.x, j.z),
                lys: s.fiender.trygt(j.x, j.z),
                oppe: s.kropp.modus === 'sveve',
            },
        ];
        if (s.nett?.styrt)
            for (const a of this.naere(130))
                this.folk.push({
                    id: a.id,
                    x: a.f.x,
                    z: a.f.z,
                    r: a.r,
                    fart: a.fart,
                    borte: !!(a.flagg & FLAGG.nede),
                    lys: !!(a.flagg & FLAGG.lys),
                    oppe: !!(a.flagg & FLAGG.sveve),
                });
    }
    /** En i nærheten med lavere nummer er vert. Jo flere av dem, jo lenger venter min regissør på dem. */
    private get rang() {
        const { nett } = this.s;
        return nett?.styrt ? this.naere(110).filter((a) => a.id < nett.id).length : 0;
    }
    /** Eleven gjør noe som teller for alle som er med. */
    velg(rom: Rom, v: string) {
        const n = this.naa;
        if (!n || n.rom !== rom) return;
        n.spill.valg?.(v, true);
        if (rom.felles) this.s.nett?.si(['valg', rom.m.nr, v], true);
        else valgManus(rom.m, v, this.folk[0], this.bane);
    }
    /** En av de andre gjorde det. */
    valgt(nr: number, v: string) {
        const n = this.naa;
        if (n?.rom.m.nr === nr) n.spill.valg?.(v, false);
    }
    /** Tjeneren tar over monstrene. Er noe i gang, følger det med dit. */
    deles(): Manus | undefined {
        const n = this.naa;
        this.siste = this.s.naa;
        if (!n || !SCENER[n.k.id] || n.rom.m.over) return undefined;
        n.rom.felles = true;
        n.rom.venter = 4;
        return kortManus(n.rom.m);
    }
    /** Du er alene igjen, og får monstrene tilbake. Det som var i gang, fortsetter her. */
    slippes(l: Manus[]) {
        const n = this.naa;
        if (!n?.rom.felles) return;
        const m = l.find((q) => q.nr === n.rom.m.nr);
        n.rom.felles = false;
        n.rom.venter = 0;
        if (m) Object.assign(n.rom.m, m);
        // Gikk monstrene med en annen, er det over for deg.
        else if (n.k.monstre) this.avslutt(false);
    }
    /** Tjeneren forteller om en hendelse her: en ny, eller hvor langt den er kommet. */
    fikk(m: Manus) {
        const { s } = this,
            k = KORTENE.find((q) => q.id === m.id);
        let n = this.naa;
        if (n?.rom.m.nr === m.nr) {
            const q = n.rom.m,
                // Vi teller selv mellom beskjedene, og retter bare når det er langt unna.
                lik = m.fase === q.fase && Math.abs(m.ft - q.ft) < 1;
            n.rom.venter = 0;
            n.rom.felles = true;
            return void Object.assign(q, m, lik ? { t: q.t, ft: q.ft } : {});
        }
        if (!k || s.hule || m.over || this.ferdige.has(m.nr)) return;
        const l = Math.hypot(m.x - s.jeg.x, m.z - s.jeg.z);
        if (l > 130) return;
        // Et rolig bål eller en som spiller, må vike når en venn begynner en kamp i historien rett ved deg.
        if (n && !n.k.monstre && k.monstre && k.historie && l < 40) {
            this.avslutt(true);
            n = null;
        }
        if (n) return;
        if (!this.start(k, SCENER[k.id], m, true)) this.ferdige.add(m.nr);
        else if (k.monstre) this.morke = 0;
    }
    /** Det ble ikke noe av den scenen. */
    avvist(nr: number) {
        if (this.naa?.rom.m.nr === nr) this.avslutt(false);
    }
    /** En annen har tent et bål. */
    tent(x: number, z: number, s: number, sek: number) {
        this.tente = this.tente.filter((b) => Math.hypot(b.x - x, b.z - z) > 1);
        this.tente.push({ x, y: bakke(x, z), z, s, brenner: true, til: this.s.naa + sek });
    }
    /** Vi mistet tjeneren mens den styrte. Da tar vi over det vi så sist. */
    mistet() {
        const n = this.naa;
        if (!n) return;
        n.rom.felles = false;
        n.rom.venter = 0;
    }
    steg(dt: number) {
        const { s } = this,
            ute = this.vandrer();
        this.finnFolk();
        if (s.hule) {
            if (this.naa) this.avslutt(true);
            for (const r of this.rester) r.rydd(dt, true);
            this.rester = [];
            return;
        }
        const n = s.sp.gjort.slaatt ?? 0;
        // Så lenge du ligger der, kan noen reise deg opp, og da er du fortsatt med.
        if (n !== this.slaatt && s.nede <= 0) {
            this.slaatt = n;
            this.regissor.slaatt();
            if (this.naa) this.avslutt(true);
        }
        // Mens noe skjer, står trappa stille.
        if (!this.naa)
            // Ildfluene lyser for deg, så da kommer natta saktere.
            this.morke = morkere(this.morke, this.ildfluer() ? dt * 0.4 : dt, {
                mork: felles.natt.value > 0.6 && !!s.sp.gjort.skjote,
                lys: this.iLys,
                vei: veiVed(s.jeg.x, s.jeg.z).d,
            });
        // Til den første tomta er valgt, går klokka saktere. Da er det fredelig lenger.
        if (ute) s.sp.gjort.utetid = this.utetid + (s.sp.gjort.teig ? dt : dt * 0.4);
        this.rester = this.rester.filter((r) => !r.rydd(dt));
        this.ryddMonstre(dt);
        const a = this.naa;
        if (a) {
            const { rom, spill, k } = a,
                p = spill.sted?.() ?? rom,
                d = rom.naer(p.x, p.z);
            rom.tid += dt;
            if (!rom.felles) stegManus(rom.m, dt, this.bane);
            else {
                glidManus(rom.m, dt, this.bane);
                if (rom.venter > 0 && (rom.venter -= dt) <= 0) {
                    this.gammelTjener = true;
                    return this.avslutt(false);
                }
            }
            s.fiender.manus = rom.felles ? null : rom.m;
            rom.kortest = Math.min(rom.kortest, d);
            if (d < (SCENER[k.id]?.roper ? 80 : (SCENER[k.id]?.nok ?? 27))) rom.sistNaer = rom.tid;
            this.sist = { x: p.x, z: p.z, r: d };
            const gikk =
                d > (rom.felles ? 135 : 105) ||
                (!k.historie &&
                    ((rom.tid > 12 && d > 68 && rom.kortest < 34) ||
                        // Eleven bryr seg ikke om det, eller er ferdig med det. Da er det plass til noe nytt.
                        (rom.tid > 42 && rom.tid - rom.sistNaer > 28) ||
                        rom.tid > 300));
            if (gikk || spill.steg(dt)) this.avslutt(rom.kortest < 24);
        } else {
            // Lengre mellom hendelsene så lenge eleven leter etter et sted å bo.
            const q = this.situasjon(),
                { rang } = this,
                // Er dere flere, velger verten. De andre venter, og tar over hvis han ikke gjør noe.
                venter = rang > 0 && s.naa - this.siste < 45 + 20 * rang,
                k =
                    (venter
                        ? null
                        : this.regissor.steg(s.sp.gjort.teig ? dt : dt * 0.75, q, ute)) ??
                    // Natta tar den som går i mørket, uansett hvem som er vert.
                    (ute && this.morke > TRAPP.folger + rang * 9 ? this.natta(q) : null);
            if (k && !this.spill(k.id)) this.regissor.ikkePlass(k);
        }
        // Bålene varmer, og de små monstrene holder seg unna lyset.
        s.fiender.lys = [...this.alleBaal().map((b) => ({ x: b.x, z: b.z, r: LYSRING * b.s }))];
        this.tente = this.tente.filter((b) => b.til > s.naa);
        // Ved et bål får du kreftene tilbake.
        if (
            s.fiender.fare < 0.2 &&
            s.fiender.lys.some((b) => Math.hypot(b.x - s.jeg.x, b.z - s.jeg.z) < b.r)
        )
            s.sp.liv = Math.max(s.sp.liv, Math.min(maksLiv(s.sp), s.sp.liv + dt * 5));
    }
    /** Monstrene fra hendelser som er over, får gå når de er langt unna. Og hjemme skal det være trygt. */
    private ryddMonstre(dt: number) {
        const { s } = this,
            j = s.jeg;
        if ((this.rydding -= dt) > 0) return;
        this.rydding = 1;
        s.fiender.hjem = s.samfunn.alleTeiger
            .filter((t) => Math.hypot(t.x - j.x, t.z - j.z) < 160)
            .map((t) => ({ x: t.x, z: t.z, r: TEIGSIDE * 0.7 }));
        if (s.nett?.styrt) return;
        const bort = s.fiender.liste.filter(
            (k) =>
                k.rolle &&
                k.rolle[0] !== this.naa?.rom.m.nr &&
                Math.hypot(k.x - j.x, k.z - j.z) > 85
        );
        if (bort.length) s.fiender.fjern(bort);
    }
    /** Du har gått lenge nok i mørket. Nå kommer det noe. */
    private natta(q: Situasjon) {
        const l = ['folgeren', 'jakten', 'folgeren', 'krigen'],
            k =
                this.regissor.krev(l[this.nattens % l.length], q, 150) ??
                this.regissor.krev('folgeren', q, 100);
        this.morke = k ? 0 : TRAPP.folger - 6;
        if (k) this.nattens++;
        return k;
    }
    /** Er det lys her: et bål, byen, tomta di eller et hus? */
    get iLys() {
        const { s } = this,
            j = s.jeg;
        return (
            Math.hypot(j.x, j.z) < BYRADIUS + 34 ||
            s.bygging.hjemme ||
            s.himmel.iHus ||
            s.fiender.lys.some((b) => Math.hypot(b.x - j.x, b.z - j.z) < b.r + 3)
        );
    }
    /** Følger det ildfluer med deg? */
    ildfluer: () => boolean = () => false;
    /** Bål som ikke hører til en scene: de langs veien, og de du har tent selv. */
    faste: () => Baal[] = () => [];
    private alleBaal() {
        return [
            ...(this.naa ? [this.naa.rom] : []).flatMap((r) => r.baal),
            ...this.rester.flatMap((r) => r.baal),
            ...this.faste(),
            ...this.tente,
        ].filter((b) => b.brenner);
    }
    private tegnBaal(b: Baal, t: number) {
        const { s } = this;
        this.ting.legg('baal', b.x, b.y, b.z, 0, b.s);
        this.roykfra(b.x, b.y + 0.9, b.z, b.brenner ? 1 : 0.55, t);
        if (!b.brenner) {
            this.glo.legg(b.x, b.y + 0.25, b.z, 0.9, GLO, 0.35 + 0.12 * Math.sin(t * 2), {
                glo: 1,
            });
            return;
        }
        s.effekter.ildsted(b.x, b.y + 0.3, b.z, b.s);
        this.baal.push(new Ildsted(b.x, b.y + 0.7, b.z, b.s, 0.5));
    }
    bruk(): Bruk {
        return this.naa?.spill.bruk?.() ?? null;
    }
    tegn() {
        const { s } = this,
            t = felles.tid.value;
        this.glo.tom();
        this.royk.tom();
        this.baal.length = this.lykter.length = 0;
        for (const r of [...(this.naa ? [this.naa.rom] : []), ...this.rester]) {
            for (const f of r.folk) s.folk.tegn(f);
            for (const q of r.ting)
                if (q.vis > 0.01)
                    this.ting.legg(q.navn, q.x, q.y, q.z, q.r, q.s * q.vis, q.rx, q.rz, q.farge);
            for (const b of r.baal) this.tegnBaal(b, t);
        }
        for (const b of [...this.faste(), ...this.tente]) this.tegnBaal(b, t);
        this.naa?.spill.tegn?.();
        this.baal.push(...this.lykter);
        s.villmark.ekstra();
        s.bakhold.tegn();
        this.glo.ferdig();
        this.royk.ferdig();
    }
    /** Scener som tegner sine egne ting, bruker disse. */
    rekvisitt(...q: Parameters<Rekvisitter['legg']>) {
        this.ting.legg(...q);
    }
    mynt(x: number, y: number, z: number, stor = 1) {
        this.ting.legg('mynt', x, y, z, felles.tid.value * 3 + x, stor, 1.571);
        this.glo.legg(x, y, z, 0.7 * stor, GULL, 0.4, { glo: 1 });
    }
    /** Et lys flyr mot det nærmeste stedet du ikke har funnet. Svarer med navnet på det, eller null. */
    visVei: (x: number, y: number, z: number) => string | null = () => null;
    /** En tynn røykstripe som synes over trærne. */
    roykfra(x: number, y: number, z: number, v: number, t: number) {
        const n = this.s.hoy ? 13 : 6;
        for (let k = 0; k < n; k++) {
            const f = (t * 0.055 + k / n) % 1;
            this.royk.legg(
                x + f * f * 6 + Math.sin(k * 2.1 + f * 5) * f,
                y + f * 19,
                z + Math.cos(k * 1.7 + f * 4) * f,
                0.35 + f * 2.7,
                '#c4bcc6',
                0.5 * v * Math.min(1, f * 8) * (1 - f),
                { r: k + f * 2 }
            );
        }
    }
    /** Det som er framme nå, til målingene. */
    malt() {
        const n = this.naa;
        if (!n) return [];
        const p = n.spill.sted?.() ?? n.rom;
        return [
            {
                id: n.rom.tid + n.k.id,
                navn: n.k.id,
                x: p.x,
                z: p.z,
                d: this.sist.r,
                fare: farlighet(this.situasjon()),
            },
        ];
    }
    dispose() {
        this.glo.dispose();
        this.royk.dispose();
    }
}
const GLO = new T.Color('#ff7a2e'),
    GULL = new T.Color('#ffd98a');
