// Bygger det eleven snart møter, mens boka er åpen og når hen står stille. Da slipper spillet å stoppe
// opp i det du går inn i en hule, møter en flokk eller får øye på en landsby.

import type { Spill } from './spill';
import { DALGROTTA } from './regler/kart';
import { lagHule, type Hule } from './regler/hule';
import { HULER, huletall } from './regler/huler';
import { figurdeler } from './scene/folkdeler';
import { forberedBakhold } from './regler/bakhold';
import { forberedFolk } from './scene/stiler';
import { Hulescene } from './scene/hule';
import { Bruscene, forberedBrua } from './scene/brua';
import { forberedBryllup } from './scene/bryllup';
import { Ryggscene, forberedRygg, type Romscene } from './scene/rygg';
import { forberedKrims } from './scene/krims';
import { Ledig, hver } from './scene/ledig';

/** Så nær en åpning begynner vi på hula bak den, i meter. */
const NAER = 36,
    /** Så langt må du gå før en hule du ikke gikk inn i, eller nettopp kom ut av, blir glemt. */
    BORTE = 60;

export class Forberedelser {
    private readonly s: Spill;
    private ledig = new Ledig();
    /** Hulene slik de er i dag. Rommene regnes ut én gang, fjellet når du står ved åpningen. */
    private huler = new Map<number, Hule>();
    private hule: { fro: number; x: number; z: number; scene: Romscene; bygd: boolean } | null =
        null;
    /** Hula du nettopp kom ut av. Den bygges ikke på nytt før du har vært et annet sted. */
    private nylig: { x: number; z: number } | null = null;
    private sjekk = 0;
    private hvil = 0;
    private stille = 0;
    /** Millisekunder vi tok av forrige bilde. */
    brukt = 0;

    constructor(s: Spill) {
        this.s = s;
    }
    /** Fyller køen. Det eleven møter først, står først. */
    begynn() {
        const { s, ledig: l } = this;
        l.legg(hver([true, false], figurdeler));
        l.legg(forberedFolk());
        l.legg(s.munner.forbered());
        l.legg(s.villmark.ting.forbered());
        l.legg(s.funn.smaa.forbered());
        l.legg(s.effekter.forbered());
        l.legg(s.leirer.forbered());
        l.legg(forberedBakhold());
        l.legg(s.samfunn.steder.forbered());
        l.legg(forberedKrims());
        l.legg(this.dagens());
    }
    private harRygg = false;
    /** Trollungen skal snart fram. Den er stor, så den lages litt og litt. */
    rygg() {
        if (!this.harRygg) this.ledig.legg(forberedRygg(), true);
        this.harRygg = true;
    }
    private harBerg = false;
    /** Du er på vei til bryllupet. Alt der inne lages på forhånd. */
    berget() {
        if (!this.harBerg) this.ledig.legg(forberedBryllup(), true);
        this.harBerg = true;
    }
    private harBru = false;
    /** Du er i nærheten av trollbrua. */
    brua() {
        if (!this.harBru) this.ledig.legg(forberedBrua(), true);
        this.harBru = true;
    }
    private *dagens() {
        for (const fro of [this.s.huleFro(), ...HULER.map((h) => huletall(h, this.s.idag()))]) {
            this.regn(fro);
            yield;
        }
    }
    private regn(fro: number) {
        let h = this.huler.get(fro);
        if (!h) this.huler.set(fro, (h = lagHule(fro)));
        return h;
    }
    private ny = (h: Hule): Romscene =>
        h.sted?.plan?.rygg
            ? new Ryggscene(h, this.s.hoy)
            : h.sted?.plan?.bru
              ? new Bruscene(h)
              : new Hulescene(h, this.s.hoy);
    /** Hula med dette tallet, ferdig bygd. Den du får, er din: neste gang lages en ny. */
    hent(fro: number) {
        const h = this.regn(fro),
            q = this.hule;
        this.huler.delete(fro);
        if (q?.fro !== fro) return { h, scene: this.ny(h).ferdig() };
        this.hule = null;
        this.nylig = q;
        return { h, scene: q.scene.ferdig() };
    }
    /** Hvor mange millisekunder vi kan ta av dette bildet. */
    private tid(dt: number) {
        const { s } = this,
            { flyr, vindu } = s.tavle.s;
        if (flyr === 'bok') return 10;
        this.stille = s.farten > 0.3 || s.kamera.flyr || vindu ? 0 : this.stille + dt;
        return this.stille > 1.2 && !s.fiendeNaer(16) ? 4 : 0;
    }
    /** Kalles sist i hvert bilde. */
    steg(dt: number) {
        const { s } = this,
            naa = performance.now(),
            bok = s.tavle.s.flyr === 'bok';
        if ((this.sjekk -= dt) <= 0) {
            this.sjekk = 0.4;
            this.finnHule();
        }
        const ms = this.tid(dt);
        this.brukt = 0;
        if (naa < this.hvil) return;
        if (this.hule && !this.hule.bygd) this.byggHule();
        else if (ms && !this.ledig.tomt) this.ledig.steg(ms);
        else if (bok) s.samfunn.kart.tegn(6);
        else return;
        // Tok biten lang tid, får de neste bildene være i fred.
        this.brukt = performance.now() - naa;
        this.hvil = naa + this.brukt * (bok ? 2.6 : 6);
    }
    private finnHule() {
        const { s } = this,
            j = s.jeg,
            langt = (q: { x: number; z: number }) => Math.hypot(q.x - j.x, q.z - j.z) > BORTE;
        if (s.hule) return;
        if (this.nylig && langt(this.nylig)) this.nylig = null;
        if (this.hule && langt(this.hule)) {
            this.hule.scene.dispose();
            this.hule = null;
        }
        if (this.hule || this.nylig || s.kamera.flyr) return;
        for (const h of [null, ...HULER]) {
            const { x, z } = h ?? DALGROTTA;
            if (Math.hypot(x - j.x, z - j.z) > NAER) continue;
            const fro = h ? huletall(h, s.idag()) : s.huleFro();
            this.hule = { fro, x, z, scene: this.ny(this.regn(fro)), bygd: false };
            return;
        }
    }
    private byggHule() {
        const q = this.hule!,
            fra = performance.now();
        while (performance.now() - fra < 3)
            if (q.scene.jobb.next().done) {
                q.bygd = true;
                this.s.lastOpp(q.scene.rot);
                return;
            }
    }
    dispose() {
        this.hule?.scene.dispose();
        this.hule = null;
    }
}
