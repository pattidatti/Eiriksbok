// De små funnene i verden (regler/biter.ts): tegner dem, lar dem glimte, og gir deg det som ligger der.

import { kanTrolle } from '../regler/trolldom';
import * as T from 'three';
import { lyd } from '../lyd';
import { BITSLAG, biterRundt, type Bit, type Bitslag } from '../regler/biter';
import { bakke, vannflate } from '../regler/kart';
import type { Baal } from '../hendelser/rom';
import { gjor, maksLiv } from '../regler/spiller';
import { lagTilfeldig } from '../regler/tall';
import { antall, ta, type Tingen } from '../regler/ting';
import type { Bruk, Spill } from '../spill';
import { villyd } from '../villyd';
import { felles } from './bygg';
import type { Myk } from './myk';
import type { Rekvisitter } from './rekvisitter';

const GULL = new T.Color('#ffe08a'),
    BLAA = new T.Color('#8fe0ff'),
    VARM = new T.Color('#ffb45e');
/** Det som ligger i brevet, i fuglereiret og i hodet på den som skrev. */
const BREV = [
    'Til den som finner dette: lyset i natt gjør deg ikke noe. Det er han som bærer det.',
    'Vi gikk på ryggen til Skogkallen i tre dager. Han merket det aldri.',
    'Jeg gjemte alt under det største treet. Nå finner jeg ikke treet.',
    'Er du redd om natta, så tenn et bål. Ulver liker ikke ild.',
    'Hjorten av tåke gir deg krefter. Bare gå ved siden av den.',
    'Dyr som løper mot deg, løper fra noe.',
    'Den som gir en ulveunge mat, får sove trygt i skogen.',
];
type Skatt = { kobber: [number, number]; ting?: [Tingen, number][]; xp: number };
// prettier-ignore
const SKATT: Record<Bitslag, Skatt> = {
    gjerde:     { kobber: [2, 4], xp: 5 },
    varde:      { kobber: [0, 0], xp: 10 },
    gravhaug:   { kobber: [8, 14], ting: [['kobbermalm', 1]], xp: 12 },
    stovel:     { kobber: [4, 8], xp: 5 },
    reir:       { kobber: [3, 6], xp: 7 },
    bikube:     { kobber: [0, 0], xp: 8 },
    rune:       { kobber: [0, 0], xp: 10 },
    garn:       { kobber: [0, 0], ting: [['fisk', 3]], xp: 6 },
    hjul:       { kobber: [1, 4], ting: [['tre', 3]], xp: 5 },
    soppring:   { kobber: [0, 0], xp: 8 },
    flaske:     { kobber: [1, 3], xp: 8 },
    skremsel:   { kobber: [3, 6], xp: 6 },
    oksestubbe: { kobber: [0, 0], ting: [['tre', 5]], xp: 8 },
    snare:      { kobber: [2, 4], xp: 10 },
    alter:      { kobber: [0, 0], xp: 10 },
    baalplass:  { kobber: [0, 0], xp: 4 },
    lossekk:    { kobber: [3, 7], ting: [['ild', 1]], xp: 6 },
};

/** Så mye ved et bål koster. */
const VED = 2;

export class Biter {
    private s: Spill;
    private ting: Rekvisitter;
    private naere: Bit[] = [];
    private vent = 0;
    /** Det du har tatt siden du kom hit. Neste gang ligger det kanskje noe nytt. */
    private tatt = new Map<string, number>();
    private ros: { b: Bit; t: number } | null = null;
    private mumler = 0;
    private bier: { x: number; z: number; t: number; stikk: number } | null = null;
    /** Bålplassene, og hvor lenge de du har tent, brenner. */
    private brenner = new Map<string, number>();
    private plasser = new Map<string, Baal>();
    /** Viser vei til et sted du ikke har funnet. */
    visVei: (x: number, y: number, z: number) => string | null = () => null;
    constructor(s: Spill, ting: Rekvisitter) {
        this.s = s;
        this.ting = ting;
        // Der de står, vokser ikke gresset over dem.
        const ellers = s.natur.utenGress;
        s.natur.utenGress = (x, z) => {
            for (const b of this.naere)
                if (Math.hypot(b.x - x, b.z - z) < Math.min(1.7, BITSLAG[b.slag].rad * 0.85))
                    return true;
            return ellers?.(x, z) ?? false;
        };
    }
    private finn() {
        const { s } = this,
            { x, z } = s.jeg,
            for_ = new Set(this.naere.map((b) => b.id));
        this.naere = biterRundt(x, z, s.hoy ? 78 : 44).filter(
            (b) =>
                for_.has(b.id) ||
                !s.samfunn.alleTeiger.some(
                    (t) => Math.abs(t.x - b.x) < 22 && Math.abs(t.z - b.z) < 22
                )
        );
        for (const b of this.naere)
            if (!for_.has(b.id)) {
                s.natur.rydd(b.x, b.z, BITSLAG[b.slag].rad + 0.9);
                s.natur.glemGress(b.x, b.z, 2.5);
            }
    }
    steg(dt: number) {
        const { s } = this,
            j = s.jeg;
        if ((this.vent -= dt) < 0) {
            this.vent = 0.5;
            this.finn();
        }
        if (this.ros && (this.ros.t += dt) > 3) this.ros = null;
        for (const [id, t] of this.brenner)
            if (t < s.naa) {
                this.brenner.delete(id);
                this.tatt.delete(id);
            }
        this.mumler -= dt;
        for (const b of this.naere) {
            if (this.tatt.has(b.id)) continue;
            const d = Math.hypot(b.x - j.x, b.z - j.z);
            if (b.slag === 'soppring' && d < 1.3 && j.y < bakke(b.x, b.z) + 0.6) this.ringen(b);
            if (d < 9 && this.mumler < 0) {
                if (b.slag === 'bikube') {
                    this.mumler = 1.5;
                    villyd(s, 'summing', b.x, b.z, 0.5, 12);
                }
            }
        }
        const q = this.bier;
        if (!q) return;
        // Biene følger etter deg til du er langt nok unna, eller til det er røyk eller vann mellom dere.
        q.t -= dt;
        const d = Math.hypot(j.x - q.x, j.z - q.z),
            f = Math.min(1, dt * 1.1);
        q.x += (j.x - q.x) * f;
        q.z += (j.z - q.z) * f;
        const ro = (s.stoffer.rute(j.x, j.z)?.royk ?? 0) > 0 || s.kropp.modus === 'svom';
        if (q.t < 0 || ro) return void (this.bier = null);
        if ((q.stikk -= dt) < 0) {
            q.stikk = 1.3;
            villyd(s, 'summing', q.x, q.z, 0.8, 20);
            if (d < 1.6 && s.sp.liv > 12) s.skadet(2, q.x, q.z, 0);
        }
    }
    /** Bål du kan tenne selv. De brenner i fem minutter og koster to ved. */
    private tenn(b: Bit) {
        const { s } = this,
            y = bakke(b.x, b.z);
        if (antall(s.sp.sekk, 'tre') < VED) {
            lyd('nei');
            s.tavle.si(`Du trenger ${VED} tre for å få fyr.`, 'vanlig');
            return;
        }
        ta(s.sp.sekk, 'tre', VED);
        this.brenner.set(b.id, s.naa + 300);
        this.tatt.set(b.id, s.naa);
        s.nett?.si(['tent', +b.x.toFixed(1), +b.z.toFixed(1), 1.05], true);
        lyd('brann', 0.8);
        s.effekter.sprut(b.x, y + 0.4, b.z, 26, ['#ffb63c', '#ff7a2e'], {
            fart: 2.4,
            opp: 6,
            s: 0.17,
            g: 1,
            liv: 1.4,
            glo: true,
        });
        s.gaXp('koke', 4);
        if (gjor(s.sp, 'tentbaal') === 1) s.tavle.si('Ulvene holder seg unna lyset.', 'god');
        s.tavle.endret();
    }
    /** En annen har tent bålplassen her. */
    tent(x: number, z: number, sek: number) {
        const b = this.naere.find(
            (q) => q.slag === 'baalplass' && Math.hypot(q.x - x, q.z - z) < 1
        );
        if (!b) return false;
        this.brenner.set(b.id, this.s.naa + sek);
        this.tatt.set(b.id, this.s.naa);
        return true;
    }
    /** Bålplassene i nærheten, også de som er sluknet. */
    get baal(): Baal[] {
        return this.naere
            .filter((b) => b.slag === 'baalplass')
            .map((b) => {
                let p = this.plasser.get(b.id);
                if (!p)
                    this.plasser.set(
                        b.id,
                        (p = { x: b.x, y: bakke(b.x, b.z), z: b.z, s: 1.05, brenner: false })
                    );
                p.brenner = this.brenner.has(b.id);
                return p;
            });
    }
    private ta(b: Bit) {
        if (b.slag === 'baalplass') return this.tenn(b);
        const { s } = this,
            q = SKATT[b.slag],
            r = lagTilfeldig(b.fro),
            y = bakke(b.x, b.z) + 0.8,
            n = Math.round(q.kobber[0] + r() * (q.kobber[1] - q.kobber[0]));
        this.tatt.set(b.id, s.naa);
        this.ros = { b, t: 0 };
        s.effekter.sprut(b.x, y, b.z, 12, ['#ffe08a', '#ffffff'], {
            fart: 2.2,
            opp: 4.5,
            s: 0.12,
            liv: 0.9,
            glo: true,
        });
        const trener = b.slag === 'oksestubbe' || b.slag === 'hjul',
            // Er det tomt, har noen likevel mistet et par mynter der.
            mynter = n || (trener || q.ting?.length ? 0 : 2);
        if (mynter) s.faPenger(mynter, b.x, y, b.z);
        for (const [t, m] of q.ting ?? []) s.slippTing(t, m, b.x, y, b.z);
        if (trener) s.gaXp('hogge', q.xp);
        const nytt = gjor(s.sp, `bit:${b.slag}`) === 1;
        gjor(s.sp, 'biter');
        const { svar } = BITSLAG[b.slag];
        if (nytt && svar) s.tavle.si(svar, 'god');
        if (b.slag === 'stovel' || b.slag === 'lossekk') lyd('mynt', 0.5);
        else if (b.slag === 'varde' || b.slag === 'gravhaug') lyd('stein', 0.6);
        else if (b.slag === 'oksestubbe') lyd('hugg', 0.7);
        else if (b.slag === 'reir') villyd(s, 'vinger', b.x, b.z, 0.6, 30);
        else lyd('plukk', 0.7);
        if (b.slag === 'bikube') {
            s.sp.liv = Math.min(maksLiv(s.sp), s.sp.liv + 25);
            s.kropp.pust = 1e9;
            lyd('spis');
            this.bier = { x: b.x, z: b.z, t: 9, stikk: 1.4 };
            s.tavle.si('Løp! Biene er sinte.', 'varsel');
        } else if (b.slag === 'rune') {
            const m = this.visVei(b.x, y + 0.6, b.z);
            s.tall.vis(
                m ? `«${m} …»` : '«Du har sett alt her …»',
                b.x,
                y + 1.4,
                b.z,
                'tale',
                1,
                3.4,
                b
            );
        } else if (b.slag === 'flaske') s.tavle.si(BREV[b.fro % BREV.length], 'nyhet');
        else if (b.slag === 'snare') {
            const k = s.funn.dyr.gjest('kanin', b.x + 0.6, b.z + 0.2, 1);
            k.vis = 1;
            s.funn.dyr.slipp(k);
            s.effekter.sprut(b.x, y, b.z, 8, ['#ff9fb0', '#ff5d73'], {
                fart: 1.4,
                opp: 3,
                g: 1,
                s: 0.14,
                liv: 1,
                glo: true,
            });
        } else if (b.slag === 'varde' || b.slag === 'alter') {
            lyd('fro', 0.5);
            s.sp.liv = Math.min(maksLiv(s.sp), s.sp.liv + 15);
        } else if (b.slag === 'skremsel') s.funn.dyr.letterFra(b.x, y + 0.6, b.z, 4);
        s.tavle.endret();
    }
    /** Inne i soppringen er bakken en trampoline. */
    private ringen(b: Bit) {
        const { s } = this;
        this.ta(b);
        s.kropp.vy = 17;
        s.kropp.pust = 1e9;
        lyd('sprett');
        s.effekter.sprut(b.x, bakke(b.x, b.z) + 0.3, b.z, 26, ['#ff9fc4', '#ffe26a', '#b8ffd9'], {
            fart: 4,
            opp: 9,
            s: 0.15,
            g: 6,
            liv: 1.4,
            glo: true,
        });
    }
    bruk(): Bruk {
        const j = this.s.jeg;
        for (const b of this.naere) {
            const i = BITSLAG[b.slag];
            // Den som kan trolldom, risser runene sine her.
            if (
                b.slag === 'rune' &&
                kanTrolle(this.s.sp) &&
                Math.hypot(b.x - j.x, b.z - j.z) < i.rad + 1.5
            )
                return { tekst: 'Riss runer', gjor: () => this.s.vindu('runestein') };
            if (!i.tekst || this.tatt.has(b.id) || Math.hypot(b.x - j.x, b.z - j.z) > i.rad + 1.5)
                continue;
            if (Math.abs(bakke(b.x, b.z) - j.y) > 2) continue;
            return { tekst: i.tekst, gjor: () => this.ta(b) };
        }
        return null;
    }
    tegn(glo: Myk) {
        const { s } = this,
            j = s.jeg,
            t = felles.tid.value,
            natt = felles.natt.value;
        for (const b of this.naere) {
            const d = Math.hypot(b.x - j.x, b.z - j.z),
                tatt = this.tatt.has(b.id),
                y = bakke(b.x, b.z);
            // Det du plukket med deg, er borte.
            if (tatt && (b.slag === 'lossekk' || b.slag === 'flaske')) continue;
            // Bålene tegnes av lederen, sammen med de andre.
            if (b.slag === 'baalplass') continue;
            const mot = Math.atan2(j.x - b.x, j.z - b.z),
                // Fugleskremselet følger deg med blikket når du ikke ser.
                r = b.slag === 'skremsel' && d < 16 ? mot : b.r,
                sprett =
                    this.ros?.b === b
                        ? Math.max(0, Math.sin(this.ros.t * 14)) * Math.exp(-this.ros.t * 5) * 0.16
                        : 0;
            this.ting.legg(b.slag, b.x, y, b.z, r, [
                1 - sprett * 0.4,
                1 + sprett,
                1 - sprett * 0.4,
            ]);
            if (tatt) {
                if (b.slag === 'alter')
                    for (const [x, z, h] of [
                        [-0.4, 0.1, 0.3],
                        [-0.1, -0.12, 0.42],
                        [0.25, 0.14, 0.24],
                        [0.46, -0.1, 0.34],
                    ]) {
                        const c = Math.cos(b.r),
                            n = Math.sin(b.r);
                        glo.legg(
                            b.x + x * c + z * n,
                            y + 0.84 + h,
                            b.z - x * n + z * c,
                            0.55 + 0.08 * Math.sin(t * 9 + x * 9),
                            VARM,
                            0.75,
                            { glo: 1 }
                        );
                    }
                continue;
            }
            if (b.slag === 'snare' && d < 40) {
                // Kaninen rykker i tauet når du kommer nær, og sitter ellers og skjelver.
                const f = Math.max(0, Math.sin(t * (d < 9 ? 7 : 2.4) + b.fro)) ** 4,
                    c = Math.cos(b.r),
                    n = Math.sin(b.r);
                s.funn.dyr.tegnKanin(
                    {
                        x: b.x + 0.78 * c + 0.1 * n,
                        y: y + f * 0.22,
                        z: b.z - 0.78 * n + 0.1 * c,
                        r: b.r + 2.2 + f * 0.5,
                        s: 1.15,
                    },
                    [f * 0.8, 0.15 + Math.sin(t * 23) * 0.04, d < 9 ? 0.5 : 0, 0],
                    -f * 0.35
                );
            }
            if (d > 46) continue;
            // Et lite glimt i ny og ne, så noe fanger blikket i gresset.
            const u = (t * 0.42 + b.fro * 0.013) % 1,
                v = Math.max(0, Math.sin(u * 6.283)) ** 10;
            if (v > 0.01) {
                const h = Math.min(1.5, 0.35 + BITSLAG[b.slag].rad * 0.35);
                glo.legg(b.x, y + h, b.z, 0.8 + d * 0.014, GULL, 0.75 * v, {
                    glo: 1,
                    r: 0.78,
                    lang: 0.16,
                });
                glo.legg(b.x, y + h, b.z, 0.8 + d * 0.014, GULL, 0.75 * v, {
                    glo: 1,
                    r: -0.78,
                    lang: 0.16,
                });
                glo.legg(b.x, y + h, b.z, 0.24, GULL, v, { glo: 1 });
            }
            if (b.slag === 'rune')
                glo.legg(b.x, y + 1.1, b.z, 2, BLAA, 0.16 + 0.24 * natt, { glo: 1 });
        }
        const q = this.bier;
        if (q)
            for (let i = 0; i < 14; i++)
                glo.legg(
                    q.x + Math.sin(t * 7 + i * 2.1) * 0.8,
                    bakke(q.x, q.z) + 1.3 + Math.sin(t * 9 + i * 3.7) * 0.5,
                    q.z + Math.cos(t * 6 + i * 1.7) * 0.8,
                    0.12,
                    GULL,
                    0.9,
                    { glo: 0.6 }
                );
    }
    /** Hva som er framme, til målingene. */
    get framme() {
        return this.naere.filter(
            (b) => !this.tatt.has(b.id) && bakke(b.x, b.z) > vannflate(b.x, b.z)
        );
    }
}
