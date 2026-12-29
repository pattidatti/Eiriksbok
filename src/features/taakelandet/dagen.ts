// Den første dagen: det som skjer etter at vingen er hentet, og fram til sola står opp igjen.
// Tyvene på enga, bålet du tenner selv, og natta der noe stort går forbi før du får sove.
// Fører ikke regnskap med noe eget: alt som er gjort, står i `gjort`, så det tåler at siden lastes på nytt.

import { lyd } from './lyd';
import { ENGTYVER, MOTTAKET, engtyvene, mottaket } from './hendelser/forste';
import { porten } from './maalene';
import type { Baal } from './hendelser/rom';
import { ENGA } from './apning';
import { TROLLHULA } from './regler/huler';
import { BYRADIUS, bakke, landsdel, vannflate } from './regler/kart';
import { LYSENE, gjor } from './regler/spiller';
import { klem, vinkel } from './regler/tall';
import { antall, ta } from './regler/ting';
import { felles } from './scene/bygg';
import { fritt } from './scene/ri';
import type { Bruk, Spill } from './spill';

/** Så mye ved går med til et bål, og så lenge brenner det, i sekunder. */
const VED = 3,
    BRENNER = 420,
    /** Fra dette klokkeslettet får du legge deg, og da er det mørkt nok til at de store går. */
    KVELD = 17.5,
    MORKT = 20.2;

const naermest = <P extends { x: number; z: number }>(l: P[], j: { x: number; z: number }) =>
    l.reduce<P | null>(
        (a, b) =>
            !a || Math.hypot(b.x - j.x, b.z - j.z) < Math.hypot(a.x - j.x, a.z - j.z) ? b : a,
        null
    );

export class Dagen {
    private s: Spill;
    /** Bålene du har tent selv i dag. */
    private baal: (Baal & { tent: number })[] = [];
    private stille = 0;
    /** Du har lagt deg den første kvelden, og mørket faller mens du ligger der. */
    private legger = 0;
    private ventet = 0;
    private sjekk = 0;
    constructor(s: Spill) {
        this.s = s;
        const { leder } = s.villmark,
            langs = leder.faste;
        leder.faste = () => [...langs(), ...this.baal];
    }
    /* ---------- tyvene på enga ---------- */
    private get tyver() {
        const n = this.s.villmark.leder.naa;
        return n?.k === ENGTYVER ? n.rom : null;
    }
    /** Så lenge noen av tyvene er der, får du ikke åpnet kista. */
    get tyveneHolder() {
        return !!this.tyver?.levende.length;
    }
    private enga() {
        const { s } = this,
            g = s.sp.gjort,
            j = s.jeg;
        if (g.tyver || g.skjote || g.teig || !g.vinge || this.tyver) return;
        const d = Math.hypot(j.x - ENGA.x, j.z - ENGA.z);
        if (d > 95) return;
        // Styrer tjeneren monstrene, er dere mange her. Da har tyvene stukket av.
        if (s.nett?.styrt) return void (d < 16 && gjor(s.sp, 'tyver') && s.tavle.endret());
        s.villmark.leder.spillEgen(ENGTYVER, engtyvene, [ENGA.x, ENGA.z]);
    }
    /* ---------- byen tar imot deg ---------- */
    /** Hun som vinker ved porten, mens hun er der. */
    get vert() {
        const n = this.s.villmark.leder.naa;
        return n?.k === MOTTAKET ? (n.rom.folk[0] ?? null) : null;
    }
    private byen() {
        const { s } = this,
            g = s.sp.gjort,
            j = s.jeg,
            d = Math.hypot(j.x, j.z);
        if (g.mottatt || !g.landet || s.hule || this.vert || d > BYRADIUS + 85) return;
        if (d < BYRADIUS - 6 || s.kropp.modus === 'sveve') return;
        const p = porten(s);
        s.villmark.leder.spillEgen(MOTTAKET, mottaket, [p.x, p.z]);
    }
    /* ---------- resten av landet ---------- */
    /** Husker det som målene spør om, og som ikke har et eget sted i koden. */
    private husk() {
        const { s } = this,
            g = s.sp.gjort,
            h = s.hule?.h.sted;
        if (h && h.id === TROLLHULA.id && !g.trollhule && s.hule!.tatt.has('kH')) {
            g.trollhule = 1;
            s.tavle.endret();
        }
        if (!g['sett:taake'] && !s.hule && landsdel(s.jeg.x, s.jeg.z) === 'taake')
            g['sett:taake'] = 1;
        for (const l of LYSENE)
            if (g[l.gjort] && !g[`lys:${l.id}`]) {
                g[`lys:${l.id}`] = 1;
                s.tavle.endret();
            }
    }
    /* ---------- bålet ---------- */
    /** Et bål du kan sitte ved: ditt eget, eller et du har funnet. */
    vedBaal(d = 5.5) {
        const j = this.s.jeg;
        return this.s.fiender.lys.some((b) => Math.hypot(b.x - j.x, b.z - j.z) < d);
    }
    private baalplass() {
        const { s } = this,
            j = s.jeg;
        for (const v of [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1, 2.8, -2.8]) {
            const x = j.x + Math.sin(j.r + v) * 2.1,
                z = j.z + Math.cos(j.r + v) * 2.1,
                y = bakke(x, z);
            if (Math.abs(y - j.y) > 1.1 || vannflate(x, z) > y - 0.15 || !fritt(s, x, z)) continue;
            // Ikke inne i teltet.
            if (s.sp.teig?.bygg.some((b) => Math.hypot(b.x - x, b.z - z) < 3.4)) continue;
            return { x, y, z };
        }
        return null;
    }
    private tenn() {
        const { s } = this,
            p = this.baalplass();
        if (!p || !ta(s.sp.sekk, 'tre', VED)) return lyd('nei');
        this.baal = [...this.baal, { ...p, s: 1.1, brenner: true, tent: s.naa }].slice(-3);
        s.nett?.si(['tent', +p.x.toFixed(1), +p.z.toFixed(1), 1.1], true);
        gjor(s.sp, 'baal');
        s.natur.rydd(p.x, p.z, 1.4);
        s.natur.glemGress(p.x, p.z, 2.5);
        s.jeg.kvetsj = 0.18;
        lyd('brann', 0.9);
        s.effekter.sprut(p.x, p.y + 0.4, p.z, 26, ['#ffb045', '#ffe27a', '#ff7a2e'], {
            fart: 1.6,
            opp: 5,
            s: 0.13,
            g: -0.5,
            liv: 1.6,
            spred: 0.5,
            glo: true,
        });
        s.tavle.endret();
        s.lagre?.();
    }
    /* ---------- natta ---------- */
    /** Noe stort er på vei forbi akkurat nå, og har ikke gått ennå. */
    get storre() {
        const n = this.s.villmark.natta;
        return !!n && !n.forbi && !n.ferdig;
    }
    /** Du ligger stille og hører på noe. Da er det ingenting å trykke på. */
    get lytter() {
        return this.storre || this.legger > 0;
    }
    /** Legg deg. Den første natta får du ikke sove før det som går der ute, har gått forbi. */
    sov(tittel: string, under: string, hvile: number) {
        const { s } = this,
            g = s.sp.gjort;
        if (this.storre) {
            lyd('nei', 0.6);
            return s.tavle.si('Hysj! Ligg helt stille til den har gått.');
        }
        if (g.sovet || g.storforbi) return s.sov(6.6, tittel, under, hvile);
        if (this.legger) return;
        this.legger = 0.01;
        lyd('puff', 0.5);
        s.tavle.si('Du legger deg ned og hører på skogen.');
    }
    private natta(dt: number) {
        const { s } = this,
            g = s.sp.gjort,
            h = s.himmel;
        if (s.hule || g.sovet) return void (this.legger = 0);
        const kl = h.klokke,
            // Den første dagen er ferdig når bålet brenner, også for den som var rask.
            sent = kl > (g.baal ? 5.5 : KVELD - 2.5) && kl < MORKT,
            sitter = s.farten < 0.4 && s.fiender.fare < 0.1 && this.vedBaal();
        // Sitter du ved bålet den første kvelden, går sola ned mens du ser på: fort først, og så roligere.
        if (sent && !g.storforbi && (this.legger || (sitter && this.stille > 2.5)))
            h.klokke = Math.min(MORKT, kl + dt * klem((MORKT - kl) / 6, 0.36, 1.1));
        if (!this.legger) return;
        this.legger += dt;
        // Reiser du deg, er du oppe igjen.
        if (s.farten > 2 || s.fiender.fare > 0.3) return void (this.legger = 0);
        if (g.storforbi || felles.natt.value < 0.6) return;
        // Er det ikke vei fram for noe så stort her, får du sove i fred.
        this.legger = 0;
        if (!s.villmark.forsteNatt()) g.storforbi = 1;
    }
    private sitter = false;
    /** Du setter deg når du er rolig ved bålet, og blikket følger det store som går forbi. */
    private sittNed(dt: number) {
        const { s } = this,
            j = s.jeg,
            g = s.sp.gjort,
            vil =
                !g.sovet &&
                !s.hule &&
                !!g.baal &&
                s.nede <= 0 &&
                !s.bygging.valgt &&
                !s.funn.dyr.ri.oppe &&
                this.stille > 0.9 &&
                s.fiender.fare < 0.1 &&
                this.vedBaal(4.6);
        if (vil && !j.gjor) {
            j.gjor = 'sitte';
            this.sitter = true;
            const b = naermest(this.baal, j);
            if (b) j.vilR = Math.atan2(b.x - j.x, b.z - j.z);
        } else if (!vil && this.sitter) {
            this.sitter = false;
            if (j.gjor === 'sitte') j.gjor = null;
        }
        const n = s.villmark.natta;
        if (!this.sitter || !n || n.ferdig) return;
        // Drar du i blikket selv, er det ditt.
        if (performance.now() / 1000 - s.styring.sistDratt < 3) return;
        const q = n.q.sted,
            K = s.kamera,
            f = Math.min(1, dt * 0.8);
        if (Math.hypot(q.x - j.x, q.z - j.z) > 130) return;
        K.vend += vinkel(K.vend, Math.atan2(q.x - j.x, q.z - j.z)) * f;
        K.vipp += (0.02 - K.vipp) * f;
    }
    private varslet = 0;
    /** Når den har gått, sier skogen fra: fuglene begynner igjen, og du kan sove. */
    private etterpaa() {
        const { s } = this;
        if (this.storre) this.varslet = Math.max(this.varslet, 1);
        else if (this.varslet === 1) {
            this.varslet = 2;
            if (s.hule || s.nede > 0) return;
            lyd('fro', 0.6);
            s.tavle.si('Den er borte. Nå kan du sove.', 'god');
            s.gaXp('klatre', 30);
        }
    }
    steg(dt: number) {
        const { s } = this;
        this.stille = s.farten < 0.4 && s.jeg.slag < 0 ? this.stille + dt : 0;
        this.enga();
        this.byen();
        this.natta(dt);
        this.sittNed(dt);
        this.etterpaa();
        for (const b of this.baal) b.brenner = s.naa - b.tent < BRENNER;
        if (this.baal.some((b) => s.naa - b.tent > BRENNER + 90))
            this.baal = this.baal.filter((b) => s.naa - b.tent < BRENNER + 90);
        this.ventet = Math.max(0, this.ventet - dt);
        if ((this.sjekk -= dt) > 0) return;
        this.sjekk = 0.5;
        this.husk();
    }
    /** Er det tid for et bål her og nå? */
    private kanTenne() {
        const { s } = this,
            j = s.jeg,
            kl = s.himmel.klokke,
            forste = !s.sp.gjort.baal && !!s.sp.gjort['bygd:telt'];
        return (
            !s.hule &&
            s.kropp.modus === 'gaa' &&
            this.stille > 0.35 &&
            s.fiender.fare < 0.1 &&
            (forste || kl > KVELD || kl < 5) &&
            Math.hypot(j.x, j.z) > BYRADIUS + 14 &&
            antall(s.sp.sekk, 'tre') >= VED &&
            !this.vedBaal(16) &&
            !!this.baalplass()
        );
    }
    private kan = false;
    bruk(): Bruk {
        if (this.ventet <= 0) {
            this.ventet = 0.2;
            this.kan = this.kanTenne();
        }
        if (this.kan) return { tekst: 'Tenn bål', gjor: () => this.tenn() };
        const { s } = this,
            kl = s.himmel.klokke;
        // Ved et bål kan du sove under åpen himmel.
        if (
            (kl > KVELD || kl < 5.5) &&
            this.stille > 0.5 &&
            this.vedBaal(4) &&
            !s.hule &&
            !this.lytter
        )
            return {
                tekst: 'Sov ved bålet',
                gjor: () => this.sov('God morgen', 'Bålet er brent ned, og sola er oppe', 60),
            };
        return null;
    }
}
