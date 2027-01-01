// Prøvene i spillet: møtet med en mester, det som skjer når du leverer, og merket over hodet. Reglene står i
// regler/prover.ts, og vinduet er mestervindu.tsx.

import { lyd } from './lyd';
import { gjoremaal } from './maalene';
import { BYRADIUS, STED } from './regler/kart';
import {
    MESTER,
    MESTRENE,
    begynn,
    folg,
    fullfor,
    kanLeveres,
    maaLeveres,
    merketHos,
    mine,
    moett,
    provaHos,
    type Mester,
    type Prove,
} from './regler/prover';
import { RANGER, rangen } from './regler/rang';
import { gjor, niva, paaOya } from './regler/spiller';
import { OPPSKRIFTER, TING, type Oppskrift } from './regler/ting';
import { erSent } from './scene/byliv';
import { urolig } from './brukspill';
import type { Spill } from './spill';

const navnPaa = ({ ut }: Oppskrift) => ('ting' in ut ? TING[ut.ting].navn : '');

/** Hvem som står ved hver benk i byen. */
export const VED_BENKEN = {
    arbeidsbenk: 'snekker',
    ovn: 'krukkemaker',
    smie: 'smed',
    gryte: 'kokk',
    marked: 'marked',
} as const satisfies Record<string, Mester>;

export class Mestrene {
    private s: Spill;
    private sjekk = 0;
    /** Prøvene du alt har fått vite at er klare. Null til den første sjekken, så ingen ramser opp gamle. */
    private klare: Set<string> | null = null;
    /** Lønna kommer litt etter litt, mens kameraet ser på deg. */
    private kommer: { om: number; gjor: () => void }[] = [];
    constructor(s: Spill) {
        this.s = s;
    }
    /** Der mesteren står, ute i landet eller i byen. */
    hvor(m: Mester) {
        return this.s.jobber.ute(m) ?? this.s.by.arbeid.find((q) => q.rolle === m) ?? null;
    }
    /** Mesteren har gått hjem for natta. Prøvene ligger på benken, så du kan hente og levere likevel. */
    sover(m: Mester) {
        return m !== 'smed' && erSent(this.s.himmel.klokke);
    }
    /** Mesteren har noe nytt å si, eller du kan levere. */
    merket(m: Mester) {
        const { sp, dagen } = this.s;
        // Så lenge Embla er ute hos deg, sier hun det selv.
        if (paaOya(sp) || (m === 'smed' && dagen.emblaUte && !sp.gjort.mottatt)) return null;
        return merketHos(this.s.sp, m);
    }
    /** Det E gjør hos mesteren når det er noe nytt eller noe å levere. */
    tilbud(m: Mester) {
        const q = this.merket(m),
            { navn } = MESTER[m];
        if (!q || this.s.jobber.borte(m)) return '';
        return this.sover(m)
            ? `${q === 'klar' ? 'Legg igjen til' : 'Les lappen fra'} ${navn}`
            : `${q === 'klar' ? 'Lever til' : 'Snakk med'} ${navn}`;
    }
    /** Det samme ved en benk. Tomt når det bare er benken som gjelder. */
    vedBenken(b: keyof typeof VED_BENKEN) {
        const sted = gjoremaal(this.s)[0]?.sted;
        // Er det nettopp denne benken pila viser vei til, er det den du vil bruke.
        return sted === `benk:${b}` || sted === b ? '' : this.tilbud(VED_BENKEN[b]);
    }
    /** Du snakker med mesteren. Fra nå av er dere kjente, og det du gjør, teller. */
    moet(m: Mester) {
        const { sp } = this.s,
            p = provaHos(sp, m);
        if (!moett(sp, m)) gjor(sp, `mott:${m}`);
        // Gikk du rett forbi Embla på knausen, er det nå hun tar imot deg.
        if (m === 'smed' && this.iByen) for (const k of ['hilst', 'mottatt']) sp.gjort[k] ??= 1;
        begynn(sp, m);
        if (p) sp.gjort[`sett:${p.id}`] ??= 1;
        this.sjekk = 0;
    }
    /** Ingen slåss, ser på noe eller bygger akkurat nå. Da kan prøven være bestått med en gang. */
    private get rolig() {
        const { s } = this;
        return (
            !urolig(s) &&
            !s.feiring.naa &&
            !s.lager.naa &&
            !s.tavle.s.vindu &&
            !s.tavle.s.sted &&
            !s.bygging.valgt &&
            !s.kongesal.opptatt &&
            s.nede <= 0
        );
    }
    /** Prøven er bestått. Vinduet lukker seg, og lønna kommer flygende der du står. */
    lever(p: Prove) {
        const { s } = this,
            { sp } = s,
            for_ = new Map(p.lonn.xp.map(([f]) => [f, niva(sp, f)])),
            rang = rangen(sp),
            opp = fullfor(sp, p);
        if (!opp) return lyd('nei');
        // Har du alt gjort det neste hen ville be deg om, er det bestått i samme slengen. Det du må gi fra deg,
        // spør hen om først.
        const alle = [p];
        for (let q = provaHos(sp, p.mester); q; q = provaHos(sp, p.mester)) {
            begynn(sp, p.mester);
            if (maaLeveres(q)) break;
            for (const [f] of q.lonn.xp) if (!for_.has(f)) for_.set(f, niva(sp, f));
            const mer = fullfor(sp, q);
            if (!mer) break;
            opp.push(...mer);
            alle.push(q);
        }
        const siste = alle[alle.length - 1],
            lonn = {
                mynter: alle.reduce((a, q) => a + q.lonn.mynter, 0),
                xp: alle.flatMap((q) => q.lonn.xp),
                ting: alle.flatMap((q) => q.lonn.ting ?? []),
                laer: alle.flatMap((q) => q.lonn.laer ?? []),
                steder: alle.flatMap((q) => q.lonn.steder ?? []),
            },
            ny = rangen(sp),
            hos = this.hvor(p.mester),
            naer = !!hos && Math.hypot(hos.x - s.jeg.x, hos.z - s.jeg.z) < 16,
            // Er mesteren et annet sted, er det jobben som står der, og ikke noe hen sier.
            sier = naer ? `${MESTER[p.mester].navn}: «${siste.takk}»` : siste.tekst,
            fra = naer ? hos : { x: s.jeg.x, z: s.jeg.z },
            y = s.jeg.y + 1.5,
            etter = (om: number, gjor: () => void) => this.kommer.push({ om, gjor });
        s.feiring.start(
            ny > rang
                ? `Nå er du ${RANGER[ny].navn.toLowerCase()}`
                : alle.length > 1
                  ? `${alle.length} prøver er bestått`
                  : 'Prøven er bestått',
            sier,
            siste.ikon
        );
        // Myntene kommer i fire kast, og så tingene, én for én.
        for (let i = 0; i < 4; i++) {
            const n = Math.floor(lonn.mynter / 4) + (i < lonn.mynter % 4 ? 1 : 0);
            if (n) etter(0.5 + i * 0.28, () => s.faPenger(n, s.jeg.x, s.jeg.y + 1.2, s.jeg.z));
        }
        let t = 1.7;
        for (const [ting, n] of lonn.ting)
            for (let k = Math.min(n, 4); k > 0; k--, t += 0.14) {
                const del = Math.floor(n / Math.min(n, 4)) + (k <= n % Math.min(n, 4) ? 1 : 0);
                etter(t, () => s.slippTing(ting, del, fra.x, y, fra.z));
            }
        for (const [f, n] of lonn.xp) etter(2.2, () => s.tavle.fikkXp(f, n));
        etter(3.1, () => {
            for (const [f, n] of opp) s.tavle.nyttNiva(f, n, for_.get(f));
            const laert = OPPSKRIFTER.filter((o) => lonn.laer.includes(o.id));
            if (laert.length)
                s.tavle.nyttSted(
                    laert.length > 1
                        ? 'Nå kan du lage glødende utstyr'
                        : `${navnPaa(laert[0])}: nå kan du lage det`,
                    `${MESTER[p.mester].navn} har lært deg det`,
                    p.ikon
                );
            const nye = lonn.steder.filter((i) => !sp.steder.includes(i));
            if (nye.length)
                s.tavle.si(`${nye.map((i) => STED[i].navn).join(' og ')} er på kartet nå`, 'nyhet');
        });
        begynn(sp, p.mester);
        this.sjekk = 0;
        s.nett?.lagre();
        s.tavle.endret();
    }
    /** Velg den prøven pila skal vise vei til. */
    folg(m: Mester) {
        folg(this.s.sp, m);
        this.s.samfunn.folgEventyret();
        // Hadde du valgt et sted på kartet, er det prøven som gjelder nå.
        this.s.samfunn.merke = null;
    }
    steg(dt: number) {
        const { s } = this;
        if (this.kommer.length) {
            for (const k of this.kommer) k.om -= dt;
            const naa = this.kommer.filter((k) => k.om <= 0);
            this.kommer = this.kommer.filter((k) => k.om > 0);
            for (const k of naa) k.gjor();
        }
        if ((this.sjekk -= dt) > 0) return;
        this.sjekk = 0.5;
        for (const m of MESTRENE) s.lapper.merk(m, s.tyven.merke(m) ?? this.merket(m));
        s.lapper.merk('borghild', s.borghild.merke);
        s.lapper.merk('per', s.perpost.merke);
        s.lapper.merk('brutroll', s.brutrollet.merke);
        for (const m of ['utroper', 'klesbod']) s.lapper.merk(m, s.tyven.merke(m));
        const { gjort: g, skjote, teig } = s.sp;
        s.lapper.merk('tomt', (g.prove ?? 0) >= 3 && !g.skjote && !skjote && !teig ? 'klar' : null);
        if (paaOya(s.sp)) return;
        // Når Leif har hjulpet deg, begynner prøven hos Embla av seg selv.
        for (const m of MESTRENE) begynn(s.sp, m);
        const alle = mine(s.sp).filter((p) => kanLeveres(s.sp, p)),
            her = this.rolig && alle.find((p) => !maaLeveres(p));
        if (her) this.lever(her);
        const klare = alle.filter(maaLeveres);
        if (this.klare)
            for (const p of klare) {
                if (this.klare.has(p.id)) continue;
                // Står du hos mesteren, ser du det selv.
                const h = this.hvor(p.mester);
                lyd('fro', 0.6);
                if (h && Math.hypot(h.x - s.jeg.x, h.z - s.jeg.z) > 9)
                    s.tavle.si(`${MESTER[p.mester].navn} venter på deg i Klokkeheim`, 'god');
                s.tavle.endret();
            }
        this.klare = new Set(klare.map((p) => p.id));
    }
    /** Er du i byen, der mestrene er? Ute i skogen lager du ting alene. */
    get iByen() {
        const { jeg: j, hule } = this.s;
        return !hule && Math.hypot(j.x, j.z) < BYRADIUS;
    }
}
