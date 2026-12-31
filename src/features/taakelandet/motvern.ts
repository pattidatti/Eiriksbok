// Vern hos eleven: skjoldet opp, ventetida, og det som skjer når et slag treffer det.

import { lyd } from './lyd';
import { breddeAv, storslag, type Kryp, type Treff } from './regler/kryp';
import {
    MOTSLAG,
    MOTSLAGTID,
    VERNDYTT,
    VERNTID,
    VERNVENT,
    VERNVENT_TRAFF,
    dekkerVern,
} from './regler/motvern';
import { gjor, harFaatt, medBue } from './regler/spiller';
import type { Spill } from './spill';

export class Motvern {
    private til = -9;
    private klar = 0;
    private motslagTil = -9;
    private nr = 0;
    private s: Spill;
    constructor(s: Spill) {
        this.s = s;
    }
    /** Har du noe å løfte? */
    get har() {
        return (
            this.s.sp.utstyr.skjold > 0 &&
            harFaatt(this.s.sp, 'slag') &&
            !medBue(this.s.sp) &&
            !this.s.sp.utstyr.tohand
        );
    }
    get oppe() {
        return this.s.naa < this.til;
    }
    start() {
        const { s } = this,
            j = s.jeg;
        if (!this.har || this.oppe || s.naa < this.klar) return;
        if (s.kropp.modus !== 'gaa' || j.rull > 0 || s.fiske.fase) return;
        // Du snur deg mot den som er i ferd med å slå, ellers mot den nærmeste.
        let best = 1e9,
            mot: Kryp | null = null;
        for (const k of s.fiender.liste) {
            const d = Math.hypot(k.x - j.x, k.z - j.z) - breddeAv(k);
            if (k.t === 'dod' || d > 6) continue;
            const q = k.t === 'varsel' || k.t === 'slag' ? d - 10 : d;
            if (q < best) {
                best = q;
                mot = k;
            }
        }
        if (mot) j.r = j.vilR = Math.atan2(mot.x - j.x, mot.z - j.z);
        j.slag = -1;
        j.vern = VERNTID;
        this.til = s.naa + VERNTID;
        this.vent(VERNVENT);
        gjor(s.sp, 'vern');
        lyd('sving', 0.5);
        // Et blaff foran deg viser hvor skjoldet dekker.
        s.effekter.sprut(
            j.x + Math.sin(j.r) * 0.8,
            j.y + 1.3,
            j.z + Math.cos(j.r) * 0.8,
            10,
            ['#8fd0ff', '#ffffff'],
            { fart: 2.5, opp: 1, s: 0.16, liv: VERNTID, g: 0, glo: true }
        );
        // Kombo 0 og redskap 3 betyr skjoldet opp. Da ser de andre det.
        if (s.nett?.naer) s.nett.si(['s', 0, 3], true);
    }
    private vent(sek: number) {
        this.klar = this.s.naa + sek;
        this.s.tavle.sett({ vern: { nr: ++this.nr, sek } });
    }
    /** Rulleren senker skjoldet. */
    senk() {
        this.til = -9;
        this.s.jeg.vern = 0;
    }
    /** Stopper skjoldet slaget fra `k`? De store slagene, dem med røde felt på bakken, må du rulle unna. */
    tar(k: Kryp) {
        const { s } = this,
            j = s.jeg;
        if (!this.oppe || storslag(k) || !dekkerVern(j.r, j.x, j.z, k.x, k.z)) return false;
        this.senk();
        this.motslagTil = s.naa + MOTSLAGTID;
        this.vent(VERNVENT_TRAFF);
        gjor(s.sp, 'vernet');
        lyd('blokk', 1);
        s.effekter.sprut((j.x + k.x) / 2, j.y + 1.2, (j.z + k.z) / 2, 14, ['#ffffff', '#ffe27a'], {
            fart: 6,
            opp: 3,
            s: 0.14,
            glo: true,
        });
        s.kamera.stot(0.16);
        const hendt: Treff[] = [];
        s.fiender.slaa(k, 1, j.x, j.z, VERNDYTT, hendt);
        s.fiender.hendt(hendt);
        return true;
    }
    /** Ganger skaden på slaget du slår nå. */
    get verdt() {
        return this.s.naa < this.motslagTil ? MOTSLAG : 1;
    }
    brukt() {
        this.motslagTil = -9;
    }
}
