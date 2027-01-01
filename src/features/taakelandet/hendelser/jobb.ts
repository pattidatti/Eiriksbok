// Prøvene der mesteren er ute, slik du ser dem: folkene, det som står der, det du henter, lager og gjør, og kampene.
// Hva som skjer i hver av dem, står i regler/jobbene.ts. Her er bare motoren, og `Jobber`, som vet hvilke som er i gang.

import * as T from 'three';
import { lyd } from '../lyd';
import { gjoremaal, punktet } from '../maalene';
import type { Oppdrag, P } from '../regler/fortelling';
import { bakke } from '../regler/kart';
import {
    JOBBER,
    ferdig,
    harLaget,
    nokkel,
    oppskriften,
    trinnet,
    type Jobb,
    type Jobbting,
    type Kilde,
    type Steg,
    type Vare,
} from '../regler/jobber';
import { JOBBKORT, jobbkort } from '../regler/jobbkamper';
import { ANNET } from '../regler/logg';
import {
    MESTRENE,
    forTidlig,
    klart,
    moett,
    provaHos,
    proven,
    venterPaa,
    type Mester,
} from '../regler/prover';
import { gjor, paaOya, teller } from '../regler/spiller';
import { TING, antall, type Oppskrift, type Tingen } from '../regler/ting';
import { VED, utstyret, varene, type Skritt as Neste } from '../regler/veien';
import type { Sone } from '../scene/by';
import { hvemEr } from '../regler/byfolk';
import { drei, nyFigur, nyRolle, type Figur } from '../scene/figur';
import { jobbmodell } from '../scene/jobbdeler';
import { navngi } from '../scene/navnelapper';
import type { Spill } from '../spill';
import { Fortelling, L, type Baal, type Handling, type Person, type Skritt } from './fortelling';

/** Så langt unna ser du hva som foregår, og så langt må du gå før mesteren drar hjem igjen. */
const REKKE = 210,
    HJEM = 75,
    /** Så lenge tar det før en urt eller en leirgrop kan brukes igjen. */
    VOKSER = 22;
type Sted = P & { y?: number };
type Av<S extends Steg['slag']> = Extract<Steg, { slag: S }>;

/** Bare hvor på kartet. Høyden i en `Sted` er over bakken, og ikke i verden. */
const flat = (p: P | null | undefined) => p && { x: p.x, z: p.z };

export class Jobben extends Fortelling<string> {
    readonly j: Jobb;
    protected readonly orden = [] as const;
    /** Prøven er mesterens neste, og hen har dratt ut. Settes av `Jobber`. */
    gjelder = false;
    /** Jobben er gjort, og de står der ennå til du går. */
    etterpaa = false;
    private forrige = -1;
    private gjort = new Set<number>();
    private tatt = new Map<string, number>();
    private modeller: { t: Jobbting; m: T.Mesh | null; paa: boolean | null }[] = [];
    private planter: { k: Kilde; n: string; p: Sted; m: T.Mesh | null }[] = [];
    private varer: { v: Vare; m: T.Mesh }[] = [];
    private ropt = 0;
    private krevd = 0;
    private gaatt = 0;
    private hogg = new Map<string, number>();
    constructor(s: Spill, j: Jobb) {
        super(s, {
            id: 'jobb',
            base: 0,
            navn: j.id,
            oppdrag: {
                [j.id]: { skritt: j.steg.map((q) => ({ gjort: q.skal, skal: q.skal })) } as Oppdrag,
            },
        });
        this.j = j;
        this.rekke = j.fraByen ? 300 : REKKE;
    }
    get trinnNaa() {
        return trinnet(this.s.sp, this.j);
    }
    private get steget(): Steg | undefined {
        return this.j.steg[this.trinnNaa];
    }
    protected get midt() {
        return this.j.sted as P & { i: number; navn: string; land: 'skog' };
    }
    /** Noe du fikk opp her, blir stående: et tau, et flagg. */
    private get minne() {
        return ferdig(this.s.sp, this.j) && this.j.ting.some((t) => t.blir);
    }
    protected get her() {
        const { s } = this;
        return (
            (this.gjelder || this.etterpaa || this.minne) &&
            !s.hule &&
            !paaOya(s.sp) &&
            L(this.midt, s.jeg) < this.rekke
        );
    }
    private get tilstede() {
        return this.gjelder || this.etterpaa;
    }
    protected skritt(): Skritt | null {
        return null;
    }
    protected begynn(): Skritt | null {
        return null;
    }
    get vaaknested() {
        const v = this.j.vaakner;
        return v && this.gjelder && this.trinnNaa > 0 && this.naer(this.midt, 130)
            ? { ...v, r: 0, y: undefined, hvor: 'like ved' }
            : null;
    }
    /** Bakken, eller så høyt over den som `y` sier. */
    private hoyt(p: Sted) {
        const f = this.j.fot ?? p;
        return p.y ? bakke(f.x, f.z) + p.y : this.s.gulv(p.x, p.z);
    }

    /* ---------- folkene ---------- */
    private stedet(id: string): Sted | null {
        if (!this.tilstede) return null;
        const t = this.trinnNaa,
            l = this.j.folk[id].sted;
        let p: Sted | null | 'deg' = null;
        for (const [fra, q] of l) if (fra <= t) p = q;
        // Løper hen ut av byen sammen med deg, begynner hen der du snakket med hen.
        const hjem =
            this.j.fraByen && !!this.personer[id] && !this.startet.has(id) && this.hjemme(id);
        if (hjem && L(hjem, this.s.jeg) < 25) {
            this.startet.add(id);
            return hjem;
        }
        if (p !== 'deg') return this.gaar2.get(id) ?? p;
        // Hen holder følge med deg, et par skritt bak og til siden.
        const j = this.s.jeg,
            k = id.length % 2 ? 1 : -1;
        return {
            x: j.x - Math.sin(j.r) * 1.6 + Math.cos(j.r) * 1.9 * k,
            z: j.z - Math.cos(j.r) * 1.6 - Math.sin(j.r) * 1.9 * k,
        };
    }
    private startet = new Set<string>();
    private hjemme(id: string) {
        return this.s.by.arbeid.find((a) => a.rolle === id) ?? null;
    }
    /** De som går en vei sammen med deg, er her nå. */
    private gaar2 = new Map<string, P>();
    figuren(id: string) {
        return this.personer[id]?.f;
    }
    /** Lages først når du kommer i nærheten, for det er mange av dem. */
    private lagFolk() {
        if (Object.keys(this.personer).length) return;
        for (const [id, q] of Object.entries(this.j.folk)) {
            const f = q.rolle
                ? nyRolle(q.rolle)
                : nyFigur(q.klaer as Parameters<typeof nyFigur>[0]);
            navngi(
                f,
                q.rolle
                    ? { ...hvemEr(q.rolle)!, langt: 60 }
                    : { id: `${this.j.id}:${id}`, navn: q.navn!, rolle: q.gjor ?? '', langt: 40 }
            );
            if (q.holder) f.holder = q.holder;
            const p: Person = {
                f,
                sted: () => this.stedet(id),
                mot: () => q.mot ?? this.midt,
                fart: 6.6,
                fri: () => this.slaass2(id) || this.hever(f, id),
            };
            this.personer[id] = p;
        }
    }
    /** Den som skal opp eller ned, går bort først og så rett opp eller ned, som i et tau. */
    private hever(f: Figur, id: string) {
        const q = this.stedet(id);
        if (!q) return false;
        const y = this.hoyt(q);
        if (!q.y && Math.abs(f.y - y) < 0.3) {
            f.klatrer = 0;
            return false;
        }
        const dt = this.dt,
            l = L(f, q),
            d = Math.min(l, 3.4 * dt);
        if (l > 60) Object.assign(f, { x: q.x, z: q.z, y });
        else if (l > 0.05) {
            f.x += ((q.x - f.x) / l) * d;
            f.z += ((q.z - f.z) / l) * d;
        } else f.y += Math.max(-3.2 * dt, Math.min(3.2 * dt, y - f.y));
        if (l < 0.05 && f.y < y && y - f.y > 2) f.y = y;
        // I tauet ser hen mot berget og klatrer.
        const henger = l < 0.05 && Math.abs(f.y - y) > 0.3;
        f.klatrer += ((henger ? 1 : 0) - f.klatrer) * Math.min(1, dt * 8);
        if (henger) f.fase += dt * 7;
        const m = henger ? (this.j.fot ?? this.midt) : this.s.jeg;
        f.fart *= Math.exp(-8 * dt);
        f.vilR = Math.atan2(m.x - f.x, m.z - f.z);
        drei(f, dt, 6);
        return true;
    }
    private dt = 0;
    private forsok = 0;
    private figurene() {
        const t = this.trinnNaa;
        for (const [id, q] of Object.entries(this.j.folk)) {
            const f = this.figuren(id);
            if (!f || f.gjor === 'prate' || f.gjor === 'juble' || f.gjor === 'peke') continue;
            const g = q.figur?.find(([a, b]) => t >= a && t < b)?.[2] ?? null;
            f.gjor = this.kamp && g !== 'hamre' ? null : g;
        }
    }

    /* ---------- de slåss sammen med deg ---------- */
    private get med() {
        const q = this.steget;
        return this.kamp && q?.slag === 'kamp' ? (q.med ?? []) : [];
    }
    private slaass2(id: string) {
        const f = this.figuren(id);
        if (f.slag >= 0 && (f.slag += this.dt * 2.6) > 1) f.slag = -1;
        if (!this.med.includes(id)) return false;
        const { dt, s } = this,
            k = [...this.fiender].sort((a, b) => L(a, f) - L(b, f))[0];
        if (!k) return false;
        if (L(k, f) > 2.1) {
            this.gaar(f, k, 5.6, dt);
            return true;
        }
        f.fart *= Math.exp(-8 * dt);
        f.vilR = Math.atan2(k.x - f.x, k.z - f.z);
        drei(f, dt, 9);
        const om = (this.hogg.get(id) ?? 0.5) - dt;
        this.hogg.set(id, om < 0 ? 1.7 : om);
        if (om < 0) {
            f.slag = 0;
            lyd('sving', 0.4);
            s.fiender.slaa(k, 2 + k.maks * 0.06, f.x, f.z, 3, []);
        }
        return true;
    }

    /* ---------- hvert skritt ---------- */
    protected til(o: string, t: number) {
        const { gjort: g } = this.s.sp,
            slutt = t >= this.j.steg.length;
        // Pila følger jobben så lenge du holder på, selv om en historie venter et annet sted.
        const valgt = g['folger:stor'];
        if (!super.til(o, t)) return false;
        if (slutt) {
            if (g.jobbvalg && g.folger === MESTRENE.indexOf(this.j.mester) + 1)
                for (const k of ['jobbvalg', 'folger', 'folger:stor']) delete g[k];
            else if (valgt) g['folger:stor'] = valgt;
            delete g.jobbvalg;
            this.etterpaa = true;
        } else {
            if (valgt !== ANNET) g.jobbvalg = 1;
            g['folger:stor'] = ANNET;
            g.folger = MESTRENE.indexOf(this.j.mester) + 1;
        }
        return true;
    }
    /** Noe du lager i byen på vei ut, teller også når du er langt unna. */
    laget() {
        const q = this.steget;
        if (!this.her && q?.slag === 'lag' && !this.s.lager.naa && harLaget(this.s.sp, q.hva, q.n))
            this.neste2();
    }
    private neste2() {
        this.til(this.j.id, this.trinnNaa + 1);
    }
    private inn(t: number) {
        const q = this.j.steg[t];
        this.forrige = t;
        this.gjort.clear();
        this.solgt.clear();
        this.feil.clear();
        this.baerer = null;
        this.gaatt = 0;
        this.forsok = 0;
        this.ropt = 7;
        this.trenger.clear();
        if (!q) return;
        if (q.slag === 'hent') this.trenger.add(q.ting);
        if (q.slag === 'gjor')
            for (const [x] of [...(q.bruk ?? []), ...(q.faa ?? [])]) this.trenger.add(x);
        if (q.slag === 'lag') {
            const op = this.oppskrift(q);
            if (op) this.trengs(op.inn);
            if (!Array.isArray(q.hva)) this.trenger.add(q.hva as Tingen);
        }
        if (q.slag === 'kamp' && q.krever) this.krevd = teller(this.s.sp, q.krever.teller);
        if (q.slag !== 'folg') this.gaar2.clear();
        this.ties();
        for (const [h, tekst, gest] of q.si ?? [])
            if (h === 'deg') this.tenk(tekst, 3.6);
            else this.si(h, tekst, gest ?? 'prate');
    }
    private oppskrift(q: Av<'lag'>) {
        return oppskriften(q.hva);
    }
    /** Alt du må hente og lage underveis får plass i sekken, også malmen til barren. */
    private trengs(inn: readonly (readonly [Tingen, number])[], dybde = 0) {
        for (const [x] of inn) {
            this.trenger.add(x);
            const op = dybde < 3 && oppskriften(x);
            if (op) this.trengs(op.inn, dybde + 1);
        }
    }
    /** Har du alt det neste skrittet skal lage, slipper du å hente det det lages av. */
    private unna(t: number) {
        const q = this.j.steg[t + 1];
        return q?.slag === 'lag' && harLaget(this.s.sp, q.hva, q.n);
    }
    protected stegHer(dt: number) {
        this.dt = dt;
        const { s } = this,
            t = this.trinnNaa,
            q = this.steget;
        this.tingene(dt);
        this.varene();
        if (this.tilstede) this.figurene();
        if (!this.gjelder || !q) return;
        if (t !== this.forrige) this.inn(t);
        if (q.rop && !this.prater && (q.slag !== 'kamp' || this.kamp) && (this.ropt -= dt) < 0) {
            this.ropt = 7;
            const [h, tekst] = q.rop[Math.floor(Math.random() * q.rop.length)],
                f = this.figuren(h);
            if (f && L(f, s.jeg) < 40) this.si(h, tekst, null);
        }
        switch (q.slag) {
            case 'moet': {
                const f = this.figuren(q.hvem);
                if (!f || L(f, s.jeg) > (q.r ?? 11) || s.nede > 0) return;
                lyd('fro', 0.7);
                s.mestrene.moet(this.j.mester);
                return this.neste2();
            }
            case 'hent':
                if (this.har(q.ting, q.n) || this.unna(t)) this.neste2();
                return;
            case 'lag':
                if (!s.lager.naa && harLaget(s.sp, q.hva, q.n)) this.neste2();
                return;
            case 'opp':
                if (
                    s.kropp.modus === 'gaa' &&
                    L(q.p, s.jeg) < q.r &&
                    s.jeg.y > this.hoyt({ ...q.p, y: q.y }) - 0.8
                )
                    this.neste2();
                return;
            case 'kamp':
                return this.kjemp(q);
            case 'folg':
                return this.folg2(q);
        }
    }
    private kjemp(q: Av<'kamp'>) {
        const { s } = this;
        if (this.kamp || !this.naer(q.p, q.r)) return;
        this.slaass(
            jobbkort(q.kort),
            q.p,
            () => {
                const k = q.krever;
                // Etter tre forsøk er det godt nok. Ingen skal stå fast her.
                if (k && teller(s.sp, k.teller) - this.krevd < k.n && ++this.forsok < 3) {
                    // Du slo dem uten å øve på det du skulle. Mesteren gir deg det du trenger, og så kommer flere.
                    const f = this.figuren(this.j.mester) ?? s.jeg;
                    for (const x of k.gir ?? []) {
                        this.trenger.add(x);
                        s.slippTing(x, 2, f.x, f.y + 1.3, f.z);
                    }
                    this.si(this.j.mester, k.tips, 'peke');
                    return;
                }
                for (const [x, n] of q.faa ?? [])
                    s.slippTing(x, n, s.jeg.x + 1, s.jeg.y + 1.2, s.jeg.z);
                this.neste2();
            },
            () => q.tapt && this.si(this.j.mester, q.tapt, 'prate')
        );
    }
    private folg2(q: Av<'folg'>) {
        const f = this.figuren(q.hvem),
            p = q.vei[this.gaatt];
        if (!f) return;
        if (!p) return this.neste2();
        // Blir du igjen, venter hen på deg.
        if (L(f, this.s.jeg) > 12) {
            this.gaar2.set(q.hvem, { x: f.x, z: f.z });
            f.gjor = 'vinke';
            return;
        }
        f.gjor = null;
        this.personer[q.hvem].fart = q.fart ?? 3.6;
        this.gaar2.set(q.hvem, p);
        if (L(f, p) < 1) this.gaatt++;
    }

    /* ---------- det du kan gjøre ---------- */
    protected handlinger(): Handling[] {
        const { s } = this,
            q = this.steget,
            j = s.jeg,
            l: Handling[] = [];
        if (this.kamp || s.lager.naa) return l;
        if (this.gjelder && q) {
            if (q.slag === 'gjor')
                q.p.forEach((p, i) => {
                    if (this.gjort.has(i) || Math.abs(j.y - this.hoyt(p)) > 2) return;
                    l.push({ p, r: q.r ?? 2.8, tekst: q.knapp, gjor: () => this.arbeid(q, i) });
                });
            if (q.slag === 'selg') {
                q.kunder.forEach((k, i) => {
                    const f = this.figuren(k.hvem);
                    if (this.gjort.has(i) || !f) return;
                    const { baerer: b } = this;
                    l.push({
                        p: f,
                        r: 2.9,
                        tekst: b ? `Gi bort ${TING[b].navn.toLowerCase()}` : 'Hør hva hen trenger',
                        gjor: () => this.selg(q, i),
                    });
                });
                for (const v of q.varer)
                    if (v.ting !== this.baerer && !this.solgt.has(v.ting))
                        l.push({
                            p: v.p,
                            r: 2.1,
                            tekst: `Ta ${TING[v.ting].navn.toLowerCase()}`,
                            gjor: () => {
                                this.baerer = v.ting;
                                lyd('plukk', 0.6);
                            },
                        });
            }
            for (const p of this.planter)
                if (
                    this.klar(p) &&
                    Math.abs(j.y - this.hoyt(p.p)) < 2.4 &&
                    antall(s.sp.sekk, p.k.ting) < 20
                )
                    l.push({ p: p.p, r: 2.2, tekst: p.k.knapp, gjor: () => this.plukk(p) });
        }
        if (q?.slag === 'selg') return l;
        // Skal du gi noen noe, er det det knappen gjør. Praten kan vente.
        if (q?.slag === 'gjor' && l.some((h) => h.tekst === q.knapp && L(h.p, j) < h.r)) return l;
        for (const id of Object.keys(this.personer)) {
            const { f } = this.personer[id],
                d = L(f, j);
            // Står du nærmere benken, er det den du vil bruke.
            if (d > 2.4 || Math.abs(f.y - j.y) > 2 || this.soner.some((z) => L(z, j) < d)) continue;
            l.push(
                ...this.prat(id, `Snakk med ${this.navnet(id)}`, () => {
                    this.ties();
                    const sagt = q?.si?.filter(([h]) => h !== 'deg') ?? [];
                    if (sagt.length) this.siAlt(sagt);
                    else
                        this.si(
                            id,
                            q ? 'Følg pila, så finner du det.' : 'Takk for hjelpen!',
                            'prate'
                        );
                })
            );
        }
        return l;
    }
    private navnet(id: string) {
        const q = this.j.folk[id];
        return q.rolle ? hvemEr(q.rolle)!.navn : q.navn!;
    }
    private arbeid(q: Av<'gjor'>, i: number) {
        const { s } = this,
            { utstyr } = s.sp;
        for (const [x, n] of q.bruk ?? [])
            if (!this.har(x, n)) {
                lyd('nei');
                return this.tenk(`Jeg mangler ${TING[x].navn.toLowerCase()}.`, 2.4);
            }
        const r = q.med,
            bedre = r ? utstyr[r[0]] - r[1] : 0;
        if (bedre < 0) {
            lyd('nei');
            return this.tenk(
                r![0] === 'oks' ? 'Øksa mi biter ikke på dette.' : 'Hakka mi biter ikke på dette.',
                2.6
            );
        }
        s.lager.jobb({
            navn: q.knapp,
            ikon: q.ikon ?? q.bruk?.[0]?.[0] ?? q.faa?.[0]?.[0] ?? 'tre',
            tid: q.tid * 0.7 ** bedre,
            figur: q.figur,
            holder: r?.[0] ?? (q.figur === 'smi' ? 'hammer' : undefined),
            lyd: r ? (r[0] === 'oks' ? 'hugg' : 'stein') : q.figur === 'fyre' ? 'brann' : 'tre',
            ferdig: () => {
                for (const [x, n] of q.bruk ?? []) for (let k = 0; k < n; k++) this.bruktOpp(x);
                this.gjort.add(i);
                if (q.smell) this.smell(q.p[i]);
                else {
                    this.glitter(q.p[i], 10);
                    lyd('klikk', 0.7);
                }
                if (q.ov) s.gaXp(q.ov[0], q.ov[1]);
                if (this.gjort.size < q.p.length) return s.tavle.endret();
                const { x, z } = q.p[i];
                for (const [ting, n] of q.faa ?? [])
                    s.slippTing(ting, n, x, this.hoyt(q.p[i]) + 1, z);
                this.neste2();
            },
        });
    }
    /** Varen du har i armene, og de som er solgt. */
    private baerer: Tingen | null = null;
    private solgt = new Set<Tingen>();
    private feil = new Set<number>();
    private selg(q: Av<'selg'>, i: number) {
        const { s, baerer: b } = this,
            k = q.kunder[i],
            f = this.figuren(k.hvem);
        this.ties();
        if (b !== k.vil) {
            if (b) this.feil.add(i);
            lyd(b ? 'nei' : 'klikk', 0.6);
            return this.si(k.hvem, k.sier, 'prate');
        }
        this.baerer = null;
        this.solgt.add(b);
        this.gjort.add(i);
        gjor(s.sp, `solgt:${b}`);
        // Den som får det rette med en gang, betaler dobbelt.
        s.faPenger(TING[b].pris * (this.feil.has(i) ? 1 : 2), f.x, f.y + 1.3, f.z);
        s.gaXp('sy', 6);
        this.glitter(f, 10);
        this.si(k.hvem, k.takk, 'juble');
        if (this.gjort.size === q.kunder.length) this.neste2();
    }
    /** Varene ligger på vogna til noen tar dem, og følger deg mens du bærer dem. */
    private varene() {
        const q = this.steget,
            j = this.s.jeg;
        for (const { v, m } of this.varer) {
            const min = this.baerer === v.ting;
            m.visible = this.gjelder && q?.slag === 'selg' && !this.solgt.has(v.ting);
            if (min)
                m.position.set(j.x + Math.sin(j.r) * 0.5, j.y + 0.95, j.z + Math.cos(j.r) * 0.5);
            else m.position.set(v.p.x, this.s.gulv(v.p.x, v.p.z) + (v.p.y ?? 0), v.p.z);
            m.rotation.y = min ? j.r : 0.4;
        }
    }
    private smell(p: Sted) {
        const { s } = this,
            y = this.hoyt(p);
        lyd('hardt', 1);
        lyd('fall', 0.8);
        gjor(s.sp, 'sprengt');
        s.stov(p.x, y + 0.5, p.z, 16);
        s.effekter.sprut(p.x, y + 1, p.z, 26, ['#ffb04a', '#ff7a24', '#8f8a96', '#ffe27a'], {
            fart: 7,
            opp: 8,
            s: 0.24,
            liv: 1.1,
            glo: true,
        });
    }
    private klar(p: { k: Kilde; n: string }) {
        return (p.k.fra ?? 0) <= this.trinnNaa && this.s.naa >= (this.tatt.get(p.n) ?? -1);
    }
    private plukk(p: (typeof this.planter)[number]) {
        const { s } = this,
            { k } = p,
            faa = () => {
                this.tatt.set(p.n, s.naa + (k.m ? VOKSER : 0.5));
                s.slippTing(k.ting, k.n, p.p.x, this.hoyt(p.p) + 0.7, p.p.z);
                lyd(k.lyd, 0.6);
                if (k.ov) s.gaXp(k.ov[0], k.ov[1]);
                s.tavle.endret();
            };
        if (k.lyd !== 'stein') return faa();
        s.lager.jobb({
            navn: k.knapp,
            ikon: k.ting,
            tid: 1.1,
            figur: 'smi',
            holder: 'hakke',
            lyd: 'stein',
            ferdig: faa,
        });
    }

    /* ---------- det som står der ---------- */
    protected bygg() {
        const { s, j } = this,
            geo: Record<string, T.BufferGeometry> = {},
            form = (m: string) => (geo[m] ??= jobbmodell(m));
        for (const [p, r] of j.rydd) s.natur.rydd(p.x, p.z, r);
        for (const t of j.ting) {
            const m = t.m ? this.mesh(form(t.m), t.p, t.r ?? 0, t.y ?? 0) : null;
            if (m && j.fot && t.hoyde) m.position.y = bakke(j.fot.x, j.fot.z);
            m?.scale.setScalar(t.s ?? 1);
            this.modeller.push({ t, m, paa: null });
        }
        for (const q of j.steg)
            if (q.slag === 'selg')
                for (const v of q.varer) this.varer.push({ v, m: this.mesh(form(v.m), v.p) });
        for (const [a, k] of (j.kilder ?? []).entries())
            k.p.forEach((p, i) => {
                const m = k.m ? this.mesh(form(k.m), p, i * 1.9) : null;
                if (m) m.position.y = this.hoyt(p);
                this.planter.push({ k, n: `${a}:${i}`, p, m });
            });
    }
    private vises(t: Jobbting) {
        const nr = this.trinnNaa;
        if (ferdig(this.s.sp, this.j) && !this.etterpaa) return !!t.blir;
        if (t.bit && (nr > t.bit[0] || (nr === t.bit[0] && this.gjort.has(t.bit[1])))) return false;
        const b = t.bygd;
        if (b && (nr < b[0] || (nr === b[0] && !this.gjort.has(b[1])))) return false;
        return nr >= (t.fra ?? 0) && nr < (t.til ?? 1e9);
    }
    private tingene(dt: number) {
        for (const q of this.modeller) {
            const paa = this.vises(q.t);
            if (q.t.folger && q.m && this.her) this.ruller(q.m, q.t);
            if (paa === q.paa) continue;
            q.paa = paa;
            if (q.m) q.m.visible = paa;
            if (q.t.hoyde) this.klatres(q.t, paa);
        }
        for (const p of this.planter) {
            if (!p.m) continue;
            const vil = this.tilstede && this.klar(p) ? 1 : 0.001,
                na = p.m.scale.x;
            p.m.scale.setScalar(na + (vil - na) * Math.min(1, dt * 7));
            p.m.visible = p.m.scale.x > 0.02;
        }
    }
    /** Vogna ruller etter den som drar den, og svinger med. */
    private ruller(m: T.Object3D, t: Jobbting) {
        const f = this.figuren(t.folger!);
        if (!f) return;
        const d = Math.hypot(f.x - m.position.x, f.z - m.position.z);
        if (d > 30) m.position.set(f.x - Math.sin(f.r) * 3, 0, f.z - Math.cos(f.r) * 3);
        else if (d > 3.1) {
            const k = (d - 3.1) / d;
            m.position.x += (f.x - m.position.x) * k;
            m.position.z += (f.z - m.position.z) * k;
            m.rotation.y = Math.atan2(f.x - m.position.x, f.z - m.position.z) + (t.r ?? 0);
        }
        m.position.y = this.s.gulv(m.position.x, m.position.z);
    }
    /** Noe du kan klatre i og stå oppå. En stige er smal og flat, alt annet er rundt. */
    private klatres(t: Jobbting, paa: boolean) {
        const f = this.j.fot ?? t.p,
            y = bakke(f.x, f.z) + (t.y ?? 0),
            stige = !t.hinder;
        this.s.hoyder.sett(
            `jobb:${this.j.id}:${this.j.ting.indexOf(t)}`,
            paa
                ? {
                      flater: stige
                          ? []
                          : [
                                {
                                    x: t.p.x,
                                    z: t.p.z,
                                    r: t.lang ? (t.r ?? 0) : 0,
                                    hl: t.hinder!,
                                    hb: t.lang ?? t.hinder!,
                                    y: y + t.hoyde!,
                                    rund: !t.lang,
                                },
                            ],
                      vegger: [
                          {
                              x: t.p.x,
                              z: t.p.z,
                              r: t.r ?? 0,
                              hl: stige ? 0.65 : t.hinder!,
                              hb: stige ? 0.1 : (t.lang ?? t.hinder!),
                              rund: !stige && !t.lang,
                              y0: y - 1,
                              y1: y + t.hoyde!,
                          },
                      ],
                  }
                : null
        );
    }
    protected hindre(): [P, number][] {
        return this.modeller
            .filter((q) => q.paa && q.t.hinder && !q.t.hoyde)
            .map((q) => [q.t.p, q.t.hinder!]);
    }
    protected baal(): Baal[] {
        const t = this.trinnNaa;
        return this.tilstede
            ? (this.j.baal ?? []).filter((b) => t >= (b.fra ?? 0) && t < (b.til ?? 1e9))
            : [];
    }
    /** Benkene mesteren har med seg. De virker som de i byen. */
    get soner(): Sone[] {
        if (!this.tilstede || !this.her) return [];
        const t = this.trinnNaa;
        return (this.j.benker ?? [])
            .filter((b) => t >= (b.fra ?? 0) && t < (b.til ?? 1e9))
            .map((b) => {
                const d = L(b.p, this.midt) || 1,
                    inn = L(b.p, this.midt) > 1;
                return {
                    slag: 'benk',
                    benk: b.benk,
                    x: b.p.x + (inn ? ((this.midt.x - b.p.x) / d) * 1.1 : 0),
                    z: b.p.z + (inn ? ((this.midt.z - b.p.z) / d) * 1.1 : 1.1),
                    r: b.r,
                    mot: { x: b.p.x, z: b.p.z, naer: 1.3 },
                    ...(b.p.y ? { y: this.hoyt(b.p) } : {}),
                } as Sone;
            });
    }
    protected forlatt() {
        this.forrige = -1;
        this.gaar2.clear();
        if (this.etterpaa) this.etterpaa = false;
    }

    /* ---------- mål og pil ---------- */
    /** Det neste du mangler for å lage det du skal. */
    private mangler(q: Av<'lag'>): Neste | null {
        const op = this.oppskrift(q),
            naer =
                op && !harLaget(this.s.sp, q.hva, q.n) ? this.fattes(op, this.antallet(q)) : null;
        if (naer) return naer;
        // Det du har i banken, hjelper deg ikke her ute.
        const sp = this.s.bankVed ? this.s.sp : { ...this.s.sp, bank: [] };
        return Array.isArray(q.hva)
            ? utstyret(sp, q.hva[0], q.hva[1])
            : varene(sp, [[q.hva as Tingen, q.n ?? 1]]);
    }
    private antallet(q: Av<'lag'>) {
        return Array.isArray(q.hva)
            ? 1
            : Math.max(1, (q.n ?? 1) - antall(this.s.sp.sekk, q.hva as Tingen));
    }
    /** Det som mangler, når det ligger her hos mesteren. Da slipper du å lete etter det et annet sted. */
    private fattes(op: Oppskrift, ganger: number, dybde = 0): Neste | null {
        const { kilder = [], benker = [] } = this.j;
        for (const [x, n] of op.inn) {
            const har = antall(this.s.sp.sekk, x),
                av = n * ganger;
            if (har >= av) continue;
            const k = kilder.find((k) => k.ting === x && (k.fra ?? 0) <= this.trinnNaa);
            if (k) return { ikon: x, tekst: k.knapp, har, av };
            const under = oppskriften(x);
            if (!under || dybde > 2 || !benker.some((b) => b.benk === under.benk)) continue;
            const f = this.fattes(under, av - har, dybde + 1);
            return (
                f ?? { ikon: x, tekst: VED[under.benk] ?? '', har, av, sted: `benk:${under.benk}` }
            );
        }
        return null;
    }
    private kilden(ting: string): Sted | null {
        const j = this.s.jeg;
        return (
            this.planter
                .filter((p) => p.k.ting === ting && this.klar(p))
                .sort((a, b) => L(a.p, j) - L(b.p, j))[0]?.p ?? null
        );
    }
    get maalet(): { p: Sted; om: string; ikon: string } | null {
        const { s, steget: q, j } = this;
        if (!q) return null;
        const m = (p: Sted | null | undefined, om = q.skal, ikon = q.ikon ?? '') => {
            const r: Sted = p ?? this.midt;
            return { p: r.y ? { ...r, y: this.hoyt(r) + 1.5 } : { x: r.x, z: r.z }, om, ikon };
        };
        switch (q.slag) {
            case 'moet':
                return m(this.stedet(q.hvem) ?? j.sted, j.lokk);
            case 'kamp':
            case 'opp':
                return m(
                    q.slag === 'opp' ? { ...q.p, y: q.y } : q.p,
                    this.kamp && q.raad ? q.raad : q.skal
                );
            case 'hent':
                return m(
                    q.p ?? this.kilden(q.ting),
                    `${q.skal} (${Math.min(q.n, antall(s.sp.sekk, q.ting))} av ${q.n})`,
                    q.ting
                );
            case 'lag': {
                const v = this.mangler(q),
                    ikon = Array.isArray(q.hva) ? q.hva.join('') : q.hva,
                    benk = (b?: string) => j.benker?.find((k) => k.benk === b)?.p;
                if (!v) return m(benk(this.oppskrift(q)?.benk), q.skal, ikon);
                const ved = v.sted?.startsWith('benk:')
                    ? benk(v.sted.slice(5))
                    : this.kilden(v.ikon);
                const siste = v.ikon === ikon;
                return m(
                    ved ?? flat(v.sted ? punktet(s, v.sted) : null),
                    siste ? q.skal : v.av > 1 ? `${v.tekst} (${v.har} av ${v.av})` : v.tekst,
                    v.ikon
                );
            }
            case 'gjor': {
                // Mangler du noe til jobben, og det ligger her, går pila dit først.
                const v = (q.bruk ?? []).find(([x, n]) => antall(s.sp.sekk, x) < n)?.[0],
                    k = v && this.kilden(v);
                if (k) return m(k, j.kilder!.find((q) => q.ting === v)!.knapp, v);
                return m(
                    q.p
                        .filter((_, i) => !this.gjort.has(i))
                        .sort((a, b) => L(a, s.jeg) - L(b, s.jeg))[0],
                    q.p.length > 1 ? `${q.skal} (${this.gjort.size} av ${q.p.length})` : q.skal
                );
            }
            case 'folg':
                return m(flat(this.figuren(q.hvem)));
            case 'selg': {
                // Pila går til den nærmeste kunden. Hvem som skal ha hva, finner du ut selv.
                const f = q.kunder
                    .filter((_, i) => !this.gjort.has(i))
                    .map((c) => this.figuren(c.hvem))
                    .filter(Boolean)
                    .sort((a, b) => L(a, s.jeg) - L(b, s.jeg))[0];
                return m(flat(f), `${q.skal} (${this.gjort.size} av ${q.kunder.length})`);
            }
        }
    }
    steg(dt: number) {
        this.dt = dt;
        if (this.her) this.lagFolk();
        if (this.etterpaa && L(this.midt, this.s.jeg) > HJEM) this.etterpaa = false;
        super.steg(dt);
    }
}

/** Alle jobbene. Ser etter hvem som er ute, og svarer på hvor pila skal. */
export class Jobber {
    private s: Spill;
    readonly liste: Jobben[];
    private om = 0;
    /** Prøvene har mange kamper, og lønna kommer til slutt. Ellers steg du mye raskere enn veien er lagt opp til. */
    get kampxp() {
        const k = this.s.villmark.leder.naa?.k;
        return k && JOBBKORT.includes(k) ? 0.35 : 1;
    }
    constructor(s: Spill) {
        this.s = s;
        this.liste = JOBBER.map((j) => new Jobben(s, j));
    }
    /** Prøven denne mesteren har til deg nå, når den skjer ute. */
    aktiv(m: Mester) {
        const { sp } = this.s;
        if (!klart(sp, proven('smed1')!) || paaOya(sp)) return null;
        const p = provaHos(sp, m);
        if (!p || venterPaa(sp, p)) return null;
        const q = this.liste.find(({ j }) => j.id === p.id || j.ogsaa === p.id);
        // Er du fortsatt hos hen etter den forrige, kommer den neste når du har gått.
        if (this.liste.some((k) => k !== q && k.j.mester === m && k.etterpaa)) return null;
        return q && !ferdig(sp, q.j) ? q : null;
    }
    steg(dt: number) {
        if ((this.om -= dt) > 0) return;
        this.om = 0.4;
        const { s } = this,
            { jeg: j, sp } = s;
        if (s.hule) return;
        const naa = gjoremaal(s)[0];
        for (const q of this.liste) q.gjelder = false;
        for (const m of MESTRENE) {
            const q = this.aktiv(m);
            if (!q) continue;
            const ute = `ute:${nokkel(q.j.id)}`,
                hjemme = s.by.arbeid.find((a) => a.rolle === m);
            if (q.j.fraByen && !moett(sp, m)) continue;
            // Hen drar når du er på vei, eller kommer forbi. Men aldri rett foran øynene dine.
            if (!sp.gjort[ute] && !q.trinnNaa) {
                const p = proven(q.j.id)!,
                    vil =
                        naa?.hos === m ||
                        naa?.id === `hils:${m}` ||
                        (L(q.j.sted, j) < 90 && !forTidlig(sp, p));
                if (!vil || (!q.j.fraByen && hjemme && L(hjemme, j) < 24)) continue;
                sp.gjort[ute] = 1;
            }
            q.gjelder = true;
            q.laget();
        }
    }
    /** Er mesteren ute i landet nå? Da står det ingen ved benken i byen. */
    ute(m: string): Figur | null {
        for (const q of this.liste)
            if (q.j.mester === m && m in q.j.folk && (q.gjelder || q.etterpaa) && q.figuren(m))
                return q.figuren(m);
        return null;
    }
    borte(m: string) {
        return this.liste.some(
            (q) => q.j.mester === m && m in q.j.folk && (q.gjelder || q.etterpaa)
        );
    }
    /** Der du finner mesteren når hen er ute, eller skal dit. */
    punktFor(m: Mester) {
        const q = this.aktiv(m);
        return q && !(q.j.fraByen && !moett(this.s.sp, m)) ? (q.maalet?.p ?? q.j.sted) : null;
    }
    /** Målet for en prøve som skjer ute, slik det er akkurat nå. */
    maaletFor(id: string) {
        const q = this.liste.find(({ j }) => j.id === id || j.ogsaa === id);
        return q && !ferdig(this.s.sp, q.j) ? q.maalet : null;
    }
    punkt(id: string) {
        const q = this.liste.find(({ j }) => j.id === id);
        return q ? (q.maalet?.p ?? q.j.sted) : null;
    }
    lokk(m: Mester) {
        const q = this.aktiv(m);
        return q && !q.j.fraByen ? q.j.lokk : '';
    }
    get soner(): Sone[] {
        return this.liste.flatMap((q) => q.soner);
    }
}
