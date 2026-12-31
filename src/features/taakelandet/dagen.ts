// Den første dagen: det som skjer etter at vingen er hentet, og fram til sola står opp igjen.
// Tyvene på enga, bålet du tenner selv, og natta der noe stort går forbi før du får sove.
// Fører ikke regnskap med noe eget: alt som er gjort, står i `gjort`, så det tåler at siden lastes på nytt.

import { lyd } from './lyd';
import { EMBLAPLASS, ENGTYVER, MOTTAKET, engtyvene, mottaket } from './hendelser/forste';
import type { Rom } from './hendelser/rom';
import type { Baal } from './hendelser/rom';
import { ENGA } from './apning';
import { TROLLHULA } from './regler/huler';
import { forbiVei } from './regler/kjemper';
import { BYRADIUS, bakke, landsdel, vannflate } from './regler/kart';
import { igang, proven } from './regler/prover';
import { solfart } from './regler/rolig';
import { LYSENE, gjor, paaOya } from './regler/spiller';
import { klem, vinkel } from './regler/tall';
import { antall, ta } from './regler/ting';
import { felles } from './scene/bygg';
import { erTre } from './scene/natur';
import { fritt } from './scene/ri';
import type { Bruk, Spill } from './spill';

/** Så mye ved går med til et bål, og så lenge brenner det, i sekunder. */
export const VED = 3;
const BRENNER = 420,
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
    /** Så lenge sola har ventet på deg i dag. */
    private holdt = 0;
    /** Du har lagt deg den første kvelden, og mørket faller mens du ligger der. */
    private legger = 0;
    private ventet = 0;
    private sjekk = 0;
    constructor(s: Spill) {
        this.s = s;
        const { leder } = s.villmark,
            langs = leder.faste;
        leder.faste = () => [...langs(), ...this.baal];
        s.villmark.velgVei = () => {
            const v = this.vei;
            return v && Math.hypot(v.x - s.jeg.x, v.z - s.jeg.z) < 12 ? v.p : null;
        };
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
    /** Tyvene på enga er der når Sigrun har bedt deg jage dem. */
    get tyvejakt() {
        const g = this.s.sp.gjort;
        return !g.tyver && igang(this.s.sp, proven('vaktsjef1')!);
    }
    /** Tussene er jaget, men kassa står igjen i gresset til noen tar den. */
    get kassaPaaEnga() {
        const g = this.s.sp.gjort;
        return !!g.tyver && !g.kassa && igang(this.s.sp, proven('vaktsjef1')!);
    }
    /** Du har kassa på ryggen til Sigrun har fått den. */
    get baerKassa() {
        return !!this.s.sp.gjort.kassa && igang(this.s.sp, proven('vaktsjef1')!);
    }
    private enga() {
        const { s } = this,
            g = s.sp.gjort,
            j = s.jeg;
        if (g.tyver || this.tyver || !this.tyvejakt) return;
        const d = Math.hypot(j.x - ENGA.x, j.z - ENGA.z);
        if (d > 95) return;
        // Er dere flere her, kan noen andre holde på med dem alt. Da blir du med på det, og prøver igjen litt
        // etter litt hvis det ikke skjer.
        if (s.naa < this.tyveprove) return;
        this.tyveprove = s.naa + 3.5;
        // Fikk du ingen tyver etter noen forsøk, har de stukket av. Kista skal aldri vente på noe som ikke kommer.
        const nok = s.villmark.leder.gammelTjener ? 1 : 4;
        if (d < 16 && ++this.tyveforsok > nok)
            return void (gjor(s.sp, 'tyver') && s.tavle.endret());
        s.villmark.leder.spillEgen(ENGTYVER, engtyvene, [ENGA.x, ENGA.z]);
    }
    private tyveprove = 0;
    private tyveforsok = 0;
    /* ---------- byen tar imot deg ---------- */
    /** Hun som vinker ved porten, mens hun er der. */
    get vert() {
        const n = this.s.villmark.leder.naa;
        return n?.k === MOTTAKET ? (n.rom.folk[0] ?? null) : null;
    }
    /** Embla finnes bare én gang: er hun ute hos deg, er hun ikke ved ambolten. */
    get emblaUte() {
        const n = this.s.villmark.leder.naa;
        if (n?.k === MOTTAKET) this.emblarom = n.rom;
        return !!this.emblarom?.folk.length;
    }
    private emblarom: Rom | null = null;
    /** Embla går foran deg nå, og dit hun går. Tomt når hun ikke gjør det. */
    viserVei: '' | 'ovnen' | 'smia' = '';
    /** Embla ute i byen, så lenge hun ikke står ved ambolten. */
    get embla() {
        return this.emblaUte ? this.emblarom!.folk[0] : null;
    }
    private byen() {
        const { s } = this,
            g = s.sp.gjort,
            j = s.jeg;
        if (g.mottatt || !g.iland || s.hule || this.vert || s.kropp.modus === 'sveve') return;
        if (Math.hypot(j.x, j.z) < BYRADIUS - 2) return;
        // Hun står på knausen fra du går i land, så du ser henne fra brygga.
        const d = Math.hypot(j.x - EMBLAPLASS.x, j.z - EMBLAPLASS.z);
        if (d < (g.hilst ? 45 : 100))
            s.villmark.leder.spillEgen(MOTTAKET, mottaket, [EMBLAPLASS.x, EMBLAPLASS.z]);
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
        // Setter du deg ved bålet til en venn, trenger du ikke tenne ditt eget.
        if (!g.baal && g['bygd:telt'] && !s.hule && this.stille > 1.5 && this.vedBaal()) {
            gjor(s.sp, 'baal');
            lyd('brann', 0.6);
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
    /** Du er hjemme med alt teltet trenger. Da kommer det fram av seg selv, klart til å settes ned. */
    private slaaLeir() {
        const { s } = this,
            g = s.sp.gjort;
        if (g['bygd:telt'] || g.sovet || !s.bygging.hjemme || !s.bygging.raad('telt')) {
            this.leirklar = true;
            return;
        }
        if (s.bygging.valgt) return void (this.leirklar = false);
        if (!this.leirklar || this.stille < 0.4 || s.tavle.s.vindu) return;
        if (s.fiender.fare > 0.1 || s.tavle.s.sted) return;
        this.leirklar = false;
        s.bygging.begynn('telt');
    }
    private leirklar = false;
    /* ---------- bålet ---------- */
    /** Timer siden sola sto opp, i forrige steg. */
    private siden5 = 0;
    /** Et bål du kan sitte ved: ditt eget, eller et du har funnet. */
    vedBaal(d = 5.5) {
        const j = this.s.jeg;
        return this.s.fiender.lys.some((b) => Math.hypot(b.x - j.x, b.z - j.z) < d);
    }
    private baalplass() {
        const { s } = this,
            j = s.jeg;
        // Helst rett foran deg. Står du i teltåpningen, havner det litt lenger ut.
        for (const d of [2.1, 3.3, 4.5])
            for (const v of [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1, 2.8, -2.8]) {
                const x = j.x + Math.sin(j.r + v) * d,
                    z = j.z + Math.cos(j.r + v) * d,
                    y = bakke(x, z);
                if (Math.abs(y - j.y) > 1.1 || vannflate(x, z) > y - 0.15 || !fritt(s, x, z))
                    continue;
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
    /** Mørket faller for deg akkurat nå. Da skal ikke klokka til en annen dra sola opp igjen. */
    skumrer = false;
    private natta(dt: number) {
        this.skumrer = false;
        const { s } = this,
            g = s.sp.gjort,
            h = s.himmel;
        if (s.hule || g.sovet) return void (this.legger = 0);
        const kl = h.klokke,
            // Den første dagen er ferdig når bålet brenner, også for den som var rask.
            sent = kl > (g.baal ? 5.5 : KVELD - 2.5) && kl < MORKT,
            sitter = s.farten < 0.4 && s.fiender.fare < 0.1 && this.vedBaal();
        // Gikk du rundt hele natta i stedet for å sove, er det morgen likevel, og historien går videre.
        if (g.storforbi && !this.storre && kl > 5.6 && kl < 12 && s.fiender.fare < 0.1) {
            gjor(s.sp, 'sovet');
            lyd('niva');
            return s.tavle.nyttSted('Sola står opp', 'Du var våken hele natta');
        }
        // Sitter du ved bålet den første kvelden, går sola ned mens du ser på: fort først, og så roligere.
        this.skumrer = sent && !g.storforbi && (!!this.legger || (sitter && this.stille > 1.5));
        if (this.skumrer) h.klokke = Math.min(MORKT, kl + dt * klem((MORKT - kl) / 3.6, 0.7, 2.1));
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
                this.vedBaal(5.4);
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
        if (!this.sitter) this.ut = null;
        if (!this.sitter || n?.ferdig || g.sovet) return;
        // Drar du i blikket selv, er det ditt.
        if (performance.now() / 1000 - s.styring.sistDratt < 3) return;
        const K = s.kamera,
            f = Math.min(1, dt * 0.8);
        if (!n) {
            // Mens du venter, snur blikket seg dit skogen er åpnest. Den store går forbi der du ser.
            if (g.storforbi) return;
            this.ut ??= this.finnVei();
            K.vend += vinkel(K.vend, this.ut) * f;
            K.vipp += (0.06 - K.vipp) * f;
            return;
        }
        const q = n.q.sted;
        if (Math.hypot(q.x - j.x, q.z - j.z) > 130) return;
        K.vend += vinkel(K.vend, Math.atan2(q.x - j.x, q.z - j.z)) * f;
        K.vipp += (0.02 - K.vipp) * f;
    }
    /** Dit blikket snur seg mens du venter, og veien den store skal gå. */
    private ut: number | null = null;
    private vei: { x: number; z: number; p: [number, number][] } | null = null;
    /** Veien forbi der det står færrest trær mellom deg og ham. Regnes ut én gang, når du setter deg. */
    private finnVei() {
        const { s } = this,
            j = s.jeg,
            tett: number[] = Array(16).fill(0),
            i = (v: number) => ((Math.floor((v / 6.2832) * 16) % 16) + 16) % 16;
        for (const t of s.natur.naert(j.x, j.z, 34)) {
            const d = Math.hypot(t.x - j.x, t.z - j.z);
            if (!erTre(t.slag) || d < 1.5) continue;
            // Et tre rett ved deg dekker mye av himmelen, et langt unna nesten ingenting.
            const a = i(Math.atan2(t.x - j.x, t.z - j.z));
            for (let k = -2; k <= 2; k++) tett[(a + k + 16) % 16] += 1 / d / (1 + Math.abs(k));
        }
        for (const b of s.sp.teig?.bygg ?? []) {
            const d = Math.hypot(b.x - j.x, b.z - j.z);
            if (d < 9) tett[i(Math.atan2(b.x - j.x, b.z - j.z))] += 0.5 / Math.max(1, d);
        }
        const tomter = s.samfunn.alleTeiger.filter((t) => Math.hypot(t.x - j.x, t.z - j.z) < 260);
        this.vei = null;
        let pris = 1e9;
        for (const [, k] of tett
            .map((p, k) => [p, k] as const)
            .sort((a, b) => a[0] - b[0])
            .slice(0, 6)) {
            const v = ((k + 0.5) / 16) * 6.2832,
                // Nær nok til at han rager over telt og trær.
                p = forbiVei(j.x, j.z, 26, v, tomter) ?? forbiVei(j.x, j.z, 33, v, tomter);
            if (!p) break;
            // Det teller hvor åpent det er hele veien han går forbi, ikke bare rett foran deg.
            const m = i(Math.atan2(p[3][0] - j.x, p[3][1] - j.z)),
                q = [-2, -1, 0, 1, 2].reduce((a, n) => a + tett[(m + n + 16) % 16], 0);
            if (q >= pris) continue;
            pris = q;
            this.vei = { x: j.x, z: j.z, p };
        }
        const m = this.vei?.p[3];
        return m ? Math.atan2(m[0] - j.x, m[1] - j.z) : s.kamera.vend;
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
        }
    }
    steg(dt: number) {
        const { s } = this;
        this.stille = s.farten < 0.4 && s.jeg.slag < 0 ? this.stille + dt : 0;
        s.himmel.fart = solfart(s.sp, s.himmel.klokke, this.holdt);
        if (s.himmel.fart < 1) this.holdt += dt;
        // Teller dagene: en ny begynner når sola står opp, også når du sov deg fram til den.
        const siden5 = (s.himmel.klokke + 19) % 24;
        if (siden5 < this.siden5 - 1) gjor(s.sp, 'dager');
        this.siden5 = siden5;
        this.musa(dt);
        if (paaOya(s.sp)) return;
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
        this.slaaLeir();
    }
    /* ---------- musa ---------- */
    readonly harMus = matchMedia('(pointer: fine)').matches;
    private musvist = 0;
    /** Tegnet med musa går bort når eleven snur seg med musa eller to fingre, eller når det har stått lenge nok. */
    private musa(dt: number) {
        const { s } = this,
            g = s.sp.gjort;
        if (g.musa || !this.harMus) return;
        if (s.tavle.s.vink?.knapp === 'styr' && !s.tavle.s.bruk) this.musvist += dt;
        const { hoyre, sistDratt, harSveipet } = s.styring,
            drar = harSveipet || (hoyre && performance.now() / 1000 - sistDratt < 0.2);
        if (drar || this.musvist > 25) g.musa = 1;
    }
    /** Er det tid for et bål her og nå? */
    private kanTenne() {
        const { s } = this,
            j = s.jeg,
            kl = s.himmel.klokke,
            g = s.sp.gjort,
            // Den første kvelden kan du tenne når du vil, også på nytt hvis det brant ut.
            forste = !!g['bygd:telt'] && !g.storforbi && !g.sovet;
        return (
            !s.hule &&
            s.kropp.modus === 'gaa' &&
            this.stille > 0.35 &&
            s.fiender.fare < 0.1 &&
            (forste || kl > KVELD || kl < 5) &&
            Math.hypot(j.x, j.z) > BYRADIUS + 14 &&
            antall(s.sp.sekk, 'tre') >= VED &&
            // Den første gangen skal du få tenne ditt eget, også når noen andre har et litt bortenfor.
            !this.vedBaal(forste ? 7 : 16) &&
            !!this.baalplass()
        );
    }
    private kan = false;
    bruk(): Bruk {
        if (paaOya(this.s.sp)) return null;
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
            this.vedBaal(5) &&
            !s.hule &&
            !this.lytter
        )
            return {
                tekst: 'Sov ved bålet',
                gjor: () => this.sov('God morgen', 'Bålet varmet deg hele natta', 60),
            };
        return null;
    }
}
