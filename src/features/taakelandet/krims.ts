// Det som skjer i hula til Kong Krimskrams: klokkene, bakholdet, lyset, steinene, lunta og kongen selv.
// Reglene står i regler/krims.ts, og tegningen i scene/krims.ts.
//
// Gåtene er dine egne. Det er bare portene som deles med dem du er sammen med: åpner én av dere en port, er
// den åpen for alle.

import * as T from 'three';
import { lyd } from './lyd';
import { inne, romVed, type Hule } from './regler/hule';
import {
    HULLET,
    KLOKKER,
    KONGEN,
    KURVEN,
    LUNTA,
    LUNTESTART,
    ROM,
    ROMTEKST,
    RULL,
    RUNDER,
    SPEIL,
    SUPPA,
    SUPPEVEI,
    TONNER,
    TRINN,
    trinnet,
    aapnePorter,
    huskPort,
    lysveien,
    melodien,
    spilte,
    truffetAvStein,
    videre,
    type Lysvei,
    type P,
} from './regler/krims';
import { harGryta, harKappa, kongenRoper, nyttKryp, ungeneRommer, type Kryp } from './regler/kryp';
import { antall, legg, ta, type Krukke } from './regler/ting';
import { klem, vinkel } from './regler/tall';
import { Krimsscene } from './scene/krims';
import { ROLIG } from './scene/kamera';
import type { Flokk, Syn } from './scene/monstre';
import type { Bruk, Spill } from './spill';
import { villyd } from './villyd';

const L = (a: P, x: number, z: number) => Math.hypot(a.x - x, a.z - z),
    /** Tonene klokkene slår, fra den store til den lille. */
    TONE = [1, 3, 5, 8],
    STOV = ['#d8c8a8', '#b8a68a', '#efe6d4'],
    GNIST = ['#ffe27a', '#ffffff', '#ffb35c'],
    LYS = ['#dff4ff', '#8fd8ff', '#ffffff'],
    /** Så mange av hver krukke gir kurven deg. */
    KRUKKER = 2;
export type Slaatt = { slag: 'klokke' | 'statue'; nr: number; x: number; z: number };

export class Krims {
    private s: Spill;
    private h: Hule | null = null;
    private scene: Krimsscene | null = null;
    private sett = new Set<number>();
    constructor(s: Spill) {
        this.s = s;
    }
    /** Er du i hula til kongen? */
    get her() {
        return !!this.scene;
    }
    /** Rommet du er i nå, uten gangene. */
    rom = 1;
    gikkInn() {
        const { s } = this,
            h = s.hule?.h;
        this.gikkUt();
        if (!h || h.sted?.id !== 'krims') return;
        this.h = h;
        this.scene = new Krimsscene(h);
        s.hule!.scene.rot.add(this.scene.rot);
        const koker = trinnet(s.sp) < TRINN.lever;
        this.scene.kokes(koker);
        s.hule!.scene.fakler.push(this.scene.ild);
        this.kokker = koker
            ? this.scene.kokker.map((p, i) => {
                  const k = nyttKryp('tusse', p.x, p.z, 1);
                  k.stor = 0.9;
                  k.r = p.r;
                  return { k, v: { y: p.y, fase: i * 2, vis: 1, helling: 0 }, flukt: 0 };
              })
            : [];
        for (const p of h.porter) p.aapen = false;
        for (const id of aapnePorter(s.sp, h.fro)) {
            h.porter.find((p) => p.id === id)!.aapen = true;
            this.scene.aapne(id, true);
        }
        this.melodi = melodien(h.fro);
        this.runde = this.apen(ROM.klokker) ? RUNDER.length : 0;
        this.scene.lamper(ROM.klokker, this.runde);
        this.slaatt = [];
        this.spiller = null;
        this.pause = 1.5;
        this.veier = SPEIL.map((q) => q.vei);
        this.snudd = [0, 0, 0];
        this.nyttLys();
        this.tomt = this.lunteTid = 0;
        this.kommer = [];
        this.paaVei.clear();
        this.del = -1;
        this.rom = 1;
        // Den som våkner ved bålet, har lest navnene før.
        if (this.fro !== h.fro) this.sett.clear();
        this.fro = h.fro;
        // Intro ser du bare én gang.
        this.intro = this.sett.has(ROM.konge) ? -1 : 0;
        // Kommer du ned uten å ha møtt noen i byen, er historien i gang likevel.
        if (!this.sett.has(1)) {
            this.sett.add(1);
            this.om(2.2, () => this.rop(KONGEN.inne[0], { x: 0, z: -9 }));
        }
    }
    private fro = 0;
    /** Ligger tårnklokka her ennå? Da har du den ikke på ryggen. */
    get klokkaStaar() {
        return !!this.scene?.klokkaStaar;
    }

    /* ---------- kokkene ---------- */
    /** To små tusser som rører i suppa. De slåss ikke, og stikker når kongen våkner. */
    private kokker: { k: Kryp; v: Syn; flukt: number }[] = [];
    private boblelyd = 0;
    private kokkene(dt: number) {
        const { s, scene } = this,
            j = s.jeg,
            d = L(SUPPA, j.x, j.z);
        if (scene!.klokkaStaar && d < 24 && (this.boblelyd -= dt) < 0) {
            this.boblelyd = 1.1;
            villyd(s, 'suppe', SUPPA.x, SUPPA.z, 0.5, 26);
        }
        this.kokker = this.kokker.filter((q, i) => {
            const { k, v } = q;
            if (!q.flukt) {
                // De vugger i takt med sleiva, og ser opp når du kommer nær.
                const p = scene!.kokker[i],
                    ser = d < 9 ? Math.atan2(j.x - k.x, j.z - k.z) : p.r;
                k.r += vinkel(k.r, ser) * Math.min(1, dt * 6);
                v.y = p.y + Math.abs(Math.sin(s.naa * 3 + i * 1.6)) * 0.07;
                v.helling = Math.sin(s.naa * 1.5 + i * 3) * 0.12;
                if (this.intro === 0 && this.kongen) return true;
                q.flukt = 0.001;
                if (!i) this.rop(KONGEN.kokk, k, 3.2);
                lyd('puff', 0.3);
            }
            q.flukt += dt;
            // Ned fra krakken og langs veggen, bort fra deg.
            const bort = Math.atan2(k.x - j.x, k.z - j.z) + (i ? 0.5 : -0.5),
                p = { x: k.x + Math.sin(bort) * 5 * dt, z: k.z + Math.cos(bort) * 5 * dt };
            if (inne(this.h!, p.x, p.z) < -0.6) Object.assign(k, p);
            k.r += vinkel(k.r, bort) * Math.min(1, dt * 12);
            k.fart = 1.1;
            v.fase += dt * 15;
            v.helling = 0;
            const g = s.gulv(k.x, k.z);
            v.y += (g - v.y) * Math.min(1, dt * 9);
            if (q.flukt < 1.9) return true;
            s.effekter.sprut(k.x, g + 0.6, k.z, 14, STOV, { fart: 3, opp: 3, s: 0.32, liv: 0.7 });
            return false;
        });
    }
    /** Kokkene tegnes sammen med monstrene, men ingen kan slå dem. */
    tegnKokker(flokk: Flokk) {
        if (this.scene && L(SUPPA, this.s.jeg.x, this.s.jeg.z) < 44)
            for (const q of this.kokker) flokk.tegn(q.k, q.v);
    }
    /** Klokka velter, suppa renner ut, og så hopper den opp på ryggen din. */
    private hentKlokka(om: number) {
        const { s } = this;
        this.om(om, () => {
            this.scene?.velter();
            villyd(s, 'suppe', SUPPA.x, SUPPA.z, 1, 40);
        });
        this.om(om + 0.85, () => {
            villyd(s, 'tarnklokke', SUPPA.x, SUPPA.z, 0.55, 60);
            s.kamera.stot(0.25);
            const y = s.gulv(SUPPA.x, SUPPA.z),
                v = SUPPEVEI,
                x = SUPPA.x + Math.sin(v) * 2.6,
                z = SUPPA.z + Math.cos(v) * 2.6;
            s.effekter.sprut(x, y + 0.5, z, 44, ['#9ccc3a', '#c8f06a', '#6f9a26'], {
                fart: 6,
                opp: 5,
                s: 0.24,
                liv: 1,
            });
        });
        this.om(om + 2.1, () => {
            const p = this.scene?.klokkaStaar && this.scene.taKlokka();
            if (p) s.tyven.faarKlokka(p);
        });
    }
    gikkUt() {
        this.scene?.dispose();
        this.scene = this.h = null;
        if (this.viserFram) this.s.kamera.fram = null;
        this.viserFram = false;
    }
    private viserFram = false;
    private kommer: { om: number; gjor: () => void }[] = [];
    private om(om: number, gjor: () => void) {
        this.kommer.push({ om, gjor });
    }
    /** Noen roper. Boblen står der ropet kommer fra. */
    private rop(tekst: string, p: P, opp = 3) {
        const { s } = this;
        s.tall.vis(
            tekst,
            p.x,
            s.gulv(p.x, p.z) + opp,
            p.z,
            'tale rop',
            1.1,
            1.4 + tekst.length * 0.06,
            p
        );
    }

    /* ---------- portene ---------- */
    private apen(id: number) {
        return !!this.h?.porter.find((p) => p.id === id)?.aapen;
    }
    private paaVei = new Set<number>();
    /** Porten går opp, for deg eller for en du er sammen med. */
    aapne(id: number, fraAndre = false, foer = false) {
        const { s, h, scene } = this,
            p = h?.porter.find((q) => q.id === id);
        if (!h || !scene || !p || p.aapen || this.paaVei.has(id)) return;
        huskPort(s.sp, h.fro, id);
        if (!fraAndre) s.nett?.si(['port', id], true);
        if (id === ROM.klokker) {
            this.runde = RUNDER.length;
            scene.lamper(id, this.runde);
        }
        if (foer) {
            p.aapen = true;
            return scene.aapne(id, true);
        }
        if (id === ROM.lunta) {
            p.aapen = true;
            scene.aapne(id);
            return this.smell(p);
        }
        s.tavle.endret();
        this.paaVei.add(id);
        scene.aapne(id);
        const v = klem(1.3 - L(p, s.jeg.x, s.jeg.z) / 30, 0.15, 1);
        lyd('skatt', 0.6);
        lyd('stein', v);
        s.kamera.stot(0.18 * v);
        for (let i = 0; i < 5; i++)
            this.om(0.3 + i * 0.35, () => {
                lyd('dunk', 0.3 * v);
                s.kamera.stot(0.08 * v);
                const u = (Math.random() - 0.5) * p.bred * 2;
                s.effekter.sprut(
                    p.x + Math.cos(p.r) * u - Math.sin(p.r) * 0.6,
                    s.gulv(p.x, p.z) + 0.2,
                    p.z - Math.sin(p.r) * u - Math.cos(p.r) * 0.6,
                    9,
                    STOV,
                    { fart: 2.4, opp: 1.6, s: 0.32, g: 2, liv: 0.9, sprett: false }
                );
            });
        // Du kan gå over den når det meste er nede.
        this.om(1.7, () => {
            p.aapen = true;
            this.paaVei.delete(id);
            lyd('dunk', 0.8 * v);
        });
    }
    /** Tønnene tar porten med seg. */
    private smell(p: P & { r: number }) {
        const { s } = this,
            d = L(p, s.jeg.x, s.jeg.z),
            v = klem(1.4 - d / 30, 0.3, 1),
            y = s.gulv(TONNER.x, TONNER.z);
        lyd('hardt', 1);
        lyd('knus', v);
        lyd('stein', v);
        lyd('brann', v);
        s.kamera.stot(0.9 * v);
        s.kamera.drag(-7 * v);
        s.frys = Math.max(s.frys, 0.09);
        s.smellring.vis(TONNER.x, y + 0.15, TONNER.z, 9);
        const sprut = (n: number, f: string[], o: Parameters<typeof s.effekter.sprut>[5]) =>
            s.effekter.sprut(TONNER.x, y + 1.2, TONNER.z, n, f, o);
        sprut(60, ['#ffe27a', '#ff8a3c', '#ff5a24'], {
            fart: 11,
            opp: 9,
            s: 0.34,
            liv: 0.9,
            g: 6,
            glo: true,
        });
        sprut(40, STOV, { fart: 6, opp: 4, s: 0.7, liv: 1.7, g: 1.5, sprett: false });
        sprut(34, ['#8f8799', '#96683e', '#6b472e'], { fart: 9, opp: 8, s: 0.3, liv: 1.4 });
        if (d < 5.5) s.skadet(16, TONNER.x, TONNER.z, 12);
        this.rop('Bom!', TONNER, 3.4);
    }

    /* ---------- det du kan slå på og bruke ---------- */
    /** Klokka eller statuen du står ved, om noen. */
    naer(maks = 2.7): Slaatt | null {
        const j = this.s.jeg;
        if (!this.scene) return null;
        let best = maks,
            ut: Slaatt | null = null;
        const se = (slag: Slaatt['slag'], l: P[]) =>
            l.forEach((p, nr) => {
                const d = L(p, j.x, j.z);
                if (d >= best) return;
                best = d;
                ut = { slag, nr, x: p.x, z: p.z };
            });
        if (!this.apen(ROM.klokker)) se('klokke', KLOKKER);
        if (!this.apen(ROM.speil) || !this.apen(104)) se('statue', SPEIL);
        return ut;
    }
    slaa(t: Slaatt) {
        const { s } = this,
            y = s.gulv(t.x, t.z);
        s.kamera.stot(0.05);
        if (t.slag === 'klokke') return this.slo(t.nr);
        this.veier[t.nr] = (this.veier[t.nr] + 1) % 8;
        // Tallet i scenen går videre rundt, så den aldri snurrer bakover.
        this.snudd[t.nr]++;
        lyd('stein', 0.55);
        lyd('ring', 0.25, 6 + t.nr);
        s.effekter.sprut(t.x, y + 0.5, t.z, 8, STOV, { fart: 2, opp: 1.5, s: 0.2, liv: 0.6 });
        this.nyttLys();
        const { oye } = this.lys!;
        if (oye >= 0)
            s.effekter.sprut(t.x, y + 1.6, t.z, 14, LYS, { fart: 4, opp: 3, s: 0.16, glo: true });
    }
    bruk(): Bruk {
        const { s, scene } = this,
            j = s.jeg;
        if (!scene) return null;
        const t = this.naer(2.3),
            { sekk } = s.sp;
        if (t)
            return {
                tekst: t.slag === 'klokke' ? 'Slå på klokka' : 'Snu statuen',
                gjor: () => {
                    s.vendMot(t);
                    this.slaa(t);
                },
            };
        if (this.apen(ROM.lunta) || this.rom !== ROM.lunta) return null;
        const naerHull = L(HULLET, j.x, j.z) < 2.6,
            naerStart = L(LUNTESTART, j.x, j.z) < 2.4,
            fylt = this.fylt;
        if (naerHull && !fylt)
            return {
                tekst: 'Fyll hullet med olje',
                gjor: () => {
                    if (!antall(sekk, 'olje')) return this.tomHendt('oljekrukke');
                    s.vendMot(HULLET);
                    this.bruker('olje');
                    s.stoffer.olje(HULLET.x, HULLET.z, 2.9);
                    lyd('gurgl', 0.8);
                },
            };
        if (naerStart && !this.brenner)
            return {
                tekst: 'Tenn lunta',
                gjor: () => {
                    if (!antall(sekk, 'ild')) return this.tomHendt('ildkrukke');
                    s.vendMot(LUNTESTART);
                    this.bruker('ild');
                    s.stoffer.ild(LUNTESTART.x, LUNTESTART.z, 1.3);
                    lyd('brann', 0.9);
                },
            };
        const mangler = (['olje', 'ild'] as const).some((k) => antall(sekk, k) < KRUKKER);
        if (L(KURVEN, j.x, j.z) < 2.4 && mangler)
            return { tekst: 'Ta krukker fra kurven', gjor: () => this.krukker() };
        return null;
    }
    private tomHendt(hva: string) {
        lyd('nei');
        this.s.tavle.si(`Du trenger en ${hva}. Se i kurven.`);
    }
    private bruker(k: Krukke) {
        ta(this.s.sp.sekk, k);
        this.s.jeg.kvetsj = 0.2;
        this.s.tavle.endret();
    }
    /** Kurven og lunta går foran det du har lagt fra deg ved siden av dem. */
    get foranHaugen() {
        return this.rom === ROM.lunta && !!this.bruk();
    }
    private krukker() {
        const { s } = this;
        let fikk = 0,
            fullt = 0;
        for (const k of ['olje', 'ild'] as const) {
            const n = KRUKKER - antall(s.sp.sekk, k);
            if (n < 1) continue;
            s.plassTilOppdrag(k, n, 'olje', 'ild');
            const rest = legg(s.sp.sekk, k, n);
            fikk += n - rest;
            fullt += rest;
            if (n > rest)
                s.tavle.si(k === 'olje' ? 'Oljekrukke' : 'Ildkrukke', 'vanlig', k, n - rest);
        }
        lyd(fikk ? 'plukk' : 'nei', 1, 4);
        if (fullt) s.tavle.si('Sekken er full. Dra noe ut av den, og prøv igjen.', 'varsel');
        s.jeg.kvetsj = 0.2;
        s.tavle.endret();
    }
    /** Haugene, klokkene og statuene kan du ikke gå gjennom. */
    skyvUt(f: (x: number, z: number, m: number) => void) {
        for (const [x, z, r] of this.scene?.hindre ?? []) f(x, z, r);
        if (this.scene && !this.apen(ROM.lunta)) f(TONNER.x, TONNER.z, 0.9);
    }

    /* ---------- rom 2: klokkene ---------- */
    private melodi: number[] = [];
    private runde = 0;
    private slaatt: number[] = [];
    /** Melodien som spilles nå, og hvor langt den har kommet. */
    private spiller: { i: number; t: number } | null = null;
    private pause = 1.5;
    private ring(i: number, v = 0.9) {
        const k = KLOKKER[i],
            { s } = this;
        lyd('ring', v * klem(1.4 - L(k, s.jeg.x, s.jeg.z) / 24, 0.2, 1), TONE[i]);
        this.scene!.slaaKlokke(i);
    }
    private slo(i: number) {
        const { s } = this,
            k = KLOKKER[i],
            y = s.gulv(k.x, k.z);
        this.ring(i);
        // Melodien er ferdig. Nå er det bare gøy.
        if (this.runde >= RUNDER.length) return;
        s.effekter.sprut(k.x, y + 1.7, k.z, 8, GNIST, { fart: 3, opp: 2, s: 0.12, glo: true });
        // Slår du mens klokkene spiller, er det din tur med en gang.
        if (this.spiller) this.slaatt = [];
        this.spiller = null;
        this.pause = 7;
        this.slaatt.push(i);
        const svar = spilte(this.melodi, this.runde, this.slaatt);
        if (!svar) return;
        this.slaatt = [];
        if (svar === 'feil') {
            this.pause = 1.7;
            return this.om(0.35, () => {
                lyd('nei', 0.8);
                s.tall.vis('Feil!', k.x, y + 3.1, k.z, 'ord', 1.2);
            });
        }
        this.runde++;
        this.pause = 1.8;
        this.scene!.lamper(ROM.klokker, this.runde);
        this.om(0.3, () => lyd(this.runde < RUNDER.length ? 'fro' : 'seier', 0.7));
        if (this.runde < RUNDER.length) return;
        // Alle fire svinger når det er riktig.
        for (let n = 0; n < 4; n++) this.om(0.5 + n * 0.13, () => this.ring(n, 0.7));
        this.om(1, () => this.aapne(ROM.klokker));
    }
    private klokkene(dt: number) {
        if (this.runde >= RUNDER.length || this.rom !== ROM.klokker) {
            this.spiller = null;
            return;
        }
        if (this.spiller) {
            if ((this.spiller.t -= dt) > 0) return;
            if (this.spiller.i >= RUNDER[this.runde]) {
                this.spiller = null;
                this.pause = 8;
                return;
            }
            this.ring(this.melodi[this.spiller.i++]);
            this.spiller.t = 0.72;
            return;
        }
        if ((this.pause -= dt) > 0) return;
        // Du brukte for lang tid. Da får du høre den en gang til.
        this.slaatt = [];
        this.spiller = { i: 0, t: 0 };
    }

    /* ---------- rom 3: bakholdet ---------- */
    private tomt = 0;
    private lever(rom: number, luft = 4) {
        const q = this.h!.rom.find((r) => r.i === rom)!;
        return this.s.fiender.liste.filter((k) => k.t !== 'dod' && L(k, q.x, q.z) < q.r + luft);
    }
    private bakholdet(dt: number) {
        if (this.apen(ROM.bakhold) || this.paaVei.has(ROM.bakhold)) return;
        const q = this.h!.rom.find((r) => r.i === ROM.bakhold)!,
            { s } = this;
        if (L(q, s.jeg.x, s.jeg.z) > q.r || s.nede > 0) return void (this.tomt = 0);
        this.tomt = this.lever(ROM.bakhold).length ? 0 : this.tomt + dt;
        if (this.tomt > 1.3) this.aapne(ROM.bakhold);
    }

    /* ---------- rom 4: lyset ---------- */
    private veier: number[] = [];
    private snudd: number[] = [0, 0, 0];
    private lys: Lysvei | null = null;
    private traff = 0;
    private nyttLys() {
        const h = this.h!;
        this.lys = lysveien(this.veier, (p, v) => {
            // Rett fram til veggen eller en port som er stengt.
            let d = 1;
            while (d < 24 && inne(h, p.x + Math.sin(v) * d, p.z + Math.cos(v) * d) < -0.15)
                d += 0.25;
            return d;
        });
        this.traff = 0;
    }
    private lyset(dt: number) {
        const oye = this.lys?.oye ?? -1;
        if (oye < 0) return;
        const id = [ROM.speil, 104][oye];
        if (this.apen(id) || this.paaVei.has(id)) return;
        if (this.traff === 0) lyd('ring', 0.5, 9);
        if ((this.traff += dt) < 0.8) return;
        this.aapne(id);
        if (id === 104) this.s.tavle.nyttSted('Et hemmelig rom!', 'Noen har gjemt noe her');
        this.s.nett?.lagre();
    }

    /* ---------- gangen: steinene ---------- */
    private steinene() {
        const { s } = this,
            scene = this.scene!,
            j = s.jeg,
            // Tussene i rommet over dytter dem. Er de slått, er det slutt.
            ruller = this.apen(ROM.speil) && this.lever(ROM.topp, 6).length > 0,
            lengde = RULL.til - RULL.fra;
        for (let i = 0; i < 2; i++) {
            const alder = (s.naa % RULL.hvert) + i * RULL.hvert,
                vei = alder * RULL.fart,
                z = RULL.fra + vei;
            if (!ruller || vei > lengde) {
                scene.stein(i, null);
                if (ruller && this.sisteVei[i] <= lengde && vei > lengde && j.z < -20)
                    this.knuses(z);
                this.sisteVei[i] = vei;
                continue;
            }
            this.sisteVei[i] = vei;
            scene.stein(i, { x: RULL.x, z, rullet: vei, vis: klem(alder * 3.4, 0, 1) });
            const d = Math.hypot(j.x - RULL.x, j.z - z);
            if (d < 22 && Math.floor(vei / 2.6) !== Math.floor((vei - RULL.fart / 60) / 2.6)) {
                lyd('dunk', 0.42 * (1 - d / 22));
                s.kamera.stot(0.05 * (1 - d / 22));
                s.effekter.sprut(RULL.x, s.gulv(RULL.x, z) + 0.2, z, 4, STOV, {
                    fart: 2.5,
                    opp: 1.5,
                    s: 0.26,
                    liv: 0.6,
                });
            }
            if (truffetAvStein(z, j) && j.y - s.gulv(j.x, j.z) < 2.2)
                s.skadet(RULL.skade, RULL.x + (j.x - RULL.x) * 0.3, z - 2, 11);
        }
    }
    private sisteVei = [99, 99];
    private knuses(z: number) {
        const { s } = this,
            v = klem(1.2 - Math.hypot(s.jeg.x - RULL.x, s.jeg.z - z) / 26, 0, 1);
        lyd('knus', v * 0.7);
        s.kamera.stot(0.12 * v);
        s.effekter.sprut(RULL.x, s.gulv(RULL.x, z) + 1, z, 26, ['#8f8799', '#7d768a', ...STOV], {
            fart: 6,
            opp: 5,
            s: 0.32,
            liv: 1,
        });
    }

    /* ---------- rom 6: lunta ---------- */
    private lunteTid = 0;
    private brent = 0;
    private get fylt() {
        return (this.s.stoffer.rute(HULLET.x, HULLET.z)?.olje ?? 0) > 0;
    }
    private get brenner() {
        const st = this.s.stoffer;
        return [...LUNTA, [HULLET.x, HULLET.z]].some(([x, z]) => (st.rute(x, z)?.ild ?? 0) > 0);
    }
    private lunta(dt: number) {
        if (this.apen(ROM.lunta)) return;
        const { s } = this,
            st = s.stoffer;
        if ((st.rute(TONNER.x, TONNER.z)?.ild ?? 0) > 0) return this.aapne(ROM.lunta);
        if (this.brenner) {
            // Oljen her brenner til noen slokker den. Kommer den ikke forbi hullet, dør den ut av seg selv.
            this.brent += dt;
            this.lunteTid = 1;
            if (this.brent < 7) return;
            for (const [x, z] of LUNTA) st.kvel(x, z, 2.6);
            st.kvel(HULLET.x, HULLET.z, 3);
            return;
        }
        this.brent = 0;
        if (this.lunteTid <= 0 || (this.lunteTid -= dt) > 0) return;
        // Den brant ut før den var framme. Oljen siver tilbake, så du kan prøve igjen.
        for (const [x, z, d] of LUNTA) st.dam(x, z, d, 'olje');
        lyd('gurgl', 0.6);
        s.tavle.si('Lunta stoppet i hullet. Oljen siver tilbake.');
    }

    /* ---------- rom 7: kongen ---------- */
    /** 0: ikke møtt, 1: vises fram, -1: ferdig. */
    private intro = 0;
    private introtid = 0;
    /** Så mange ting har han mistet. */
    private del = -1;
    private get kongen(): Kryp | undefined {
        return this.s.fiender.liste.find((k) => k.konge && k.t !== 'dod');
    }
    private kampen(dt: number) {
        const { s } = this,
            k = this.kongen,
            j = s.jeg,
            K = s.kamera;
        if (!s.fiender.speiler) ungeneRommer(s.fiender.liste);
        if (!k) {
            if (this.viserFram) this.slippKamera();
            return;
        }
        const q = this.h!.rom.find((r) => r.i === ROM.konge)!;
        if (this.intro === 0 && L(q, j.x, j.z) < q.r + 1.5 && s.nede <= 0) {
            this.intro = 1;
            this.introtid = 4.4;
            this.sett.add(ROM.konge);
            s.trygg = Math.max(s.trygg, 4.8);
            this.rop(KONGEN.inne[1], k, 5.2);
            if (!ROLIG.matches) {
                // Fra den siden der ingen søyle står i veien.
                const mot = Math.atan2(j.x - k.x, j.z - k.z),
                    v =
                        mot +
                        ([0.35, -0.35, 0.7, -0.7, 0, 1.1, -1.1].find((u) =>
                            this.fritt(k, mot + u, 11)
                        ) ?? 0.35),
                    y = s.gulv(k.x, k.z);
                K.fram = {
                    fra: new T.Vector3(k.x + Math.sin(v) * 11, y + 2.4, k.z + Math.cos(v) * 11),
                    mot: new T.Vector3(k.x, y + 3.6, k.z),
                };
                this.viserFram = true;
            }
        }
        if (this.intro === 1) {
            // Han står stille og brøler til du har fått sett ham. Så stormer han, det første han gjør.
            if (!s.fiender.speiler) {
                k.t = 'pust';
                k.tid = 0.3;
                k.vx = k.vz = 0;
                k.ladd = 0.6;
            }
            k.r += vinkel(k.r, Math.atan2(j.x - k.x, j.z - k.z)) * Math.min(1, dt * 5);
            if ((this.introtid -= dt) < 0) {
                this.intro = -1;
                this.slippKamera();
            }
        }
        // Det han har på seg, faller av.
        const n = harGryta(k) ? 0 : harKappa(k) ? 1 : 2;
        // Første gang du ser ham, kan han ha mistet noe alt.
        if (this.del < 0) this.del = n;
        if (n > this.del) {
            const y = s.gulv(k.x, k.z),
                bort = Math.atan2(k.x - j.x, k.z - j.z) + 0.6;
            for (let i = this.del; i < n; i++) {
                this.scene!.fall(
                    i ? 'kappe' : 'gryte',
                    { x: k.x, y: y + (i ? 2 : 4), z: k.z },
                    bort + i
                );
                this.om(0.25, () => this.rop(i ? KONGEN.kappe : KONGEN.gryte, k, 5));
            }
            // Er det en venn som slåss langt unna, merker du lite av det.
            const naer = klem(1.5 - L(k, j.x, j.z) / 24, 0, 1);
            lyd('knus', 0.6 * naer);
            lyd('ring', 0.8 * naer, 1);
            if (naer > 0.6) s.frys = Math.max(s.frys, 0.12);
            s.kamera.stot(0.25 * naer);
            s.effekter.sprut(k.x, y + 4, k.z, 26, GNIST, { fart: 6, opp: 5, s: 0.18, glo: true });
        }
        this.del = n;
        if (s.fiender.speiler) return;
        for (const t of kongenRoper(s.fiender.liste)) {
            s.fiender.legg(t);
            s.effekter.sprut(t.x, s.gulv(t.x, t.z) + 0.6, t.z, 14, STOV, {
                fart: 3,
                opp: 4,
                s: 0.3,
            });
        }
    }
    /** Ser du kongen fra dette stedet, uten en søyle eller en vegg foran? */
    private fritt(k: P, v: number, langt: number) {
        const h = this.h!,
            ux = Math.sin(v),
            uz = Math.cos(v);
        if (inne(h, k.x + ux * langt, k.z + uz * langt) > -0.8) return false;
        return h.sted!.plan!.soyler.every(([x, z, r]) => {
            const fram = klem((x - k.x) * ux + (z - k.z) * uz, 0, langt);
            return L({ x, z }, k.x + ux * fram, k.z + uz * fram) > r + 1.5;
        });
    }
    private slippKamera() {
        if (this.viserFram) this.s.kamera.fram = null;
        this.viserFram = false;
    }
    /** Han løp rett i veggen. */
    svimmel(k: Kryp) {
        const { s } = this,
            y = s.gulv(k.x, k.z),
            v = klem(1.4 - L(k, s.jeg.x, s.jeg.z) / 26, 0.2, 1),
            x = k.x + Math.sin(k.r) * 1.6,
            z = k.z + Math.cos(k.r) * 1.6;
        lyd('hardt', v);
        lyd('dunk', v);
        lyd('ring', 0.7 * v, 2);
        s.kamera.stot(0.55 * v);
        s.frys = Math.max(s.frys, 0.07);
        s.smellring.vis(x, y + 0.12, z, 4.5);
        s.effekter.sprut(x, y + 2, z, 34, ['#8f8799', ...STOV], {
            fart: 6,
            opp: 5,
            s: 0.34,
            liv: 1.1,
        });
        if (!this.sagt) this.om(0.8, () => this.rop(KONGEN.svimmel, k, 4.6));
        this.sagt = true;
    }
    private sagt = false;
    /** Du har det tyven tok. Kom du etter at en venn slo kongen, får du det når du åpner kista. */
    private faaTingene(om: number) {
        const { s } = this;
        if (!videre(s.sp, TRINN.lever)) return;
        this.hentKlokka(om - 2.4 > 0 ? om - 2.4 : 0.3);
        this.om(Math.max(om, 2.6), () =>
            s.tavle.si('Du tok med tårnklokka, gryta og kappa.', 'god')
        );
        s.nett?.lagre();
        s.tavle.endret();
    }
    /** Kongen er slått. Tingene fra byen er dine, og de små stikker av. */
    falt(k: P) {
        const { s, scene } = this;
        if (!scene) return;
        this.slippKamera();
        const y = s.gulv(k.x, k.z);
        for (let i = Math.max(0, this.del); i < 3; i++)
            scene.fall(
                (['gryte', 'kappe', 'klokke'] as const)[i],
                { x: k.x, y: y + 2.5, z: k.z },
                i * 2.1
            );
        this.del = 3;
        // Navnet hans står midt på skjermen først.
        this.om(0.5, () => this.rop(KONGEN.unger, { x: k.x + 3, z: k.z + 2 }, 1.8));
        this.om(3, () => this.rop(KONGEN.slutt, k, 3));
        this.faaTingene(5);
    }

    /* ---------- hvert bilde ---------- */
    /** Det du skal gjøre i rommet du er i. */
    get gjoremaal() {
        if (!this.scene) return null;
        const { rom } = this,
            port: Record<number, number> = {
                2: ROM.klokker,
                3: ROM.bakhold,
                4: ROM.speil,
                6: ROM.lunta,
            },
            konge = this.s.fiender.liste.some((k) => k.konge && k.t !== 'dod');
        if (rom === ROM.konge)
            return konge
                ? 'Få kongen til å løpe i veggen'
                : this.s.hule!.tatt.has('kH')
                  ? 'Klatre opp med klokka'
                  : 'Åpne den store kista';
        if (rom in port && (this.apen(port[rom]) || this.paaVei.has(port[rom]))) return 'Gå videre';
        if (rom === ROM.bakhold && !this.apen(ROM.bakhold)) return 'Slå tussene';
        if (rom === ROM.lunta) return this.luntemaal();
        return ROMTEKST[rom]?.[1] ?? 'Finn tyven innerst i hula';
    }
    /** Lunta tar ett steg om gangen, så du alltid vet hva du mangler. */
    private luntemaal() {
        const { sekk } = this.s.sp,
            fylt = this.fylt;
        if (this.brenner) return 'Se hvor langt ilden kommer';
        const k: Krukke = fylt ? 'ild' : 'olje';
        if (!antall(sekk, k)) return 'Hent krukker i kurven';
        return fylt ? 'Tenn på i enden av lunta' : 'Fyll hullet i lunta med olje';
    }
    steg(dt: number) {
        const { s, h, scene } = this;
        if (!h || !scene) return;
        const naa = this.kommer;
        this.kommer = [];
        for (const k of naa) {
            if ((k.om -= dt) > 0) this.kommer.push(k);
            else k.gjor();
        }
        const j = s.jeg,
            q = romVed(h, j.x, j.z);
        if (q.i < 100 && L(q, j.x, j.z) < q.r && q.i !== this.rom) {
            this.rom = q.i;
            const t = ROMTEKST[q.i];
            if (t && !this.sett.has(q.i)) {
                this.sett.add(q.i);
                s.tavle.nyttSted(...t);
            }
            s.tavle.endret();
        }
        if (s.hule!.tatt.has('kH')) this.faaTingene(1);
        this.klokkene(dt);
        this.bakholdet(dt);
        this.lyset(dt);
        this.steinene();
        this.lunta(dt);
        this.kampen(dt);
        this.kokkene(dt);
        scene.steg(dt, j, {
            veier: SPEIL.map((p, i) => p.vei + this.snudd[i]),
            lys: q.i === ROM.speil || Math.abs(j.x - RULL.x) < 22 ? this.lys : null,
            lyser: this.traff > 0,
        });
    }
}
