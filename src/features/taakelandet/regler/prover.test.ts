import { describe, expect, it } from 'vitest';
import { kan } from './evner';
import { GARDER } from './gardene';
import { HULER } from './huler';
import { KLOSS, KLOSSER, pakk, type Kloss, type Klosslag } from './klosser';
import { HENT } from './natur';
import {
    LAERES,
    MESTER,
    MESTRENE,
    PROVER,
    begynn,
    folg,
    folger,
    forTidlig,
    kampensTur,
    framgang,
    fullfor,
    godkjennGamle,
    hortOm,
    kanLeveres,
    klart,
    laeresAv,
    maaLeveres,
    mangler,
    merketHos,
    mine,
    nyMester,
    provaHos,
    proven,
    rekka,
    taLonn,
    venterPaa,
    verdt,
    type Prove,
} from './prover';
import { RANGER, rangen } from './rang';
import { felte, gjor, niva, nySpiller, tren, type Spiller } from './spiller';
import { BYGG, nyTeig, type Byggting } from './teig';
import { SKATTER } from './skatter';
import { jobben } from './jobber';
import { skrittet } from './veien';
import {
    OPPSKRIFTER,
    TING,
    antall,
    heltUtstyr,
    harTil,
    kampxpFor,
    lag,
    legg,
    ta,
    tomSekk,
    type Ferdighet,
    type Tingen,
    type Trinn,
    type Utstyr,
} from './ting';

/** En elev som nettopp har seilt fra øya, med det øya gir. */
const fraOya = () => {
    const s = nySpiller('Robot', 1);
    Object.assign(s.utstyr, { vaapen: 1, oks: 1, hakke: 1, skjold: 1, sekk: 1 });
    s.sekk = tomSekk(10);
    Object.assign(s.gjort, { iland: 1, stang: 1, prover: 1, hogd: 3, fisket: 2, 'lagd:sekk1': 1 });
    Object.assign(s.xp, { hogge: 60, grave: 30, fiske: 30, snekre: 62, sy: 30, koke: 12 });
    return s;
};

/**
 * Følger prøvene med bare det som finnes i spillet: den henter, lager, bygger og slåss, og teller som spillet.
 * Den kan ikke hente noe den er for svak til, og ikke lage noe ingen har lært den.
 */
class Robot {
    s = fraOya();
    /** Hvor mange ting den har gjort. Et mål på hvor lang tid det tar. */
    n = 0;
    private dybde = 0;
    private lager(t: Tingen) {
        return antall(this.s.sekk, t) + antall(this.s.bank, t);
    }
    private faa(t: Tingen, n: number) {
        gjor(this.s, t, n);
        // Banken har plass til alt, og byen henter derfra når du lager noe.
        const igjen = legg(this.s.bank, t, n);
        if (igjen) legg(this.s.sekk, t, igjen);
    }
    private rydd() {
        for (let i = 0; i < this.s.sekk.length; i++) {
            const p = this.s.sekk[i];
            if (!p) continue;
            const igjen = legg(this.s.bank, p.t, p.n);
            this.s.sekk[i] = igjen ? { t: p.t, n: igjen } : null;
        }
    }
    ov(f: Ferdighet, n: number) {
        for (let i = 0; niva(this.s, f) < n; i++) {
            if (i > 4000) throw new Error(`Kommer aldri til ${f} ${n}`);
            if (f === 'grave') this.grav(['varmestein', 'jern', 'kobber', 'stein']);
            else if (f === 'smi')
                this.lagt(
                    laeresAv(this.s, { id: 'jernbarre' }) || niva(this.s, 'smi') < 15
                        ? 'barre'
                        : 'jernbarre'
                );
            else if (f === 'koke') this.lagt('stek');
            else if (f === 'brygge') this.lagt('ild');
            else if (f === 'fiske') this.fisk();
            else if (f === 'hogge') this.hogg();
            else if (f === 'slaas') this.slaa('ulv');
            else if (f === 'snekre') this.bygg('gulv');
            else throw new Error(`Ingen måte å øve på ${f} (trenger ${n}, har ${niva(this.s, f)})`);
        }
    }
    private grav(slag: string[]) {
        for (const q of slag) {
            const h = HENT[q as 'jern']!;
            if (niva(this.s, 'grave') < (h.niva ?? 0) || this.s.utstyr.hakke < (h.trinn ?? 0))
                continue;
            this.n++;
            gjor(this.s, 'hentet');
            tren(this.s, 'grave', h.xp);
            for (const [t, n] of h.ut) this.faa(t, n);
            return;
        }
    }
    private hogg() {
        this.n++;
        felte(this.s);
        tren(this.s, 'hogge', 22);
        this.faa('tre', 6);
    }
    private fisk(hav = false) {
        this.n++;
        gjor(this.s, 'fisket');
        if (hav) gjor(this.s, 'fisket:kyst');
        if (kan(this.s, 'gullfisk')) gjor(this.s, 'gullfisk');
        tren(this.s, 'fiske', 20);
        this.faa('fisk', 1);
    }
    private slaa(dyr: 'ulv' | 'tusse' | 'troll' | 'edderkopp') {
        this.n++;
        gjor(this.s, 'drept');
        gjor(this.s, `drept:${dyr}`);
        tren(this.s, 'slaas', 12);
        if (dyr === 'ulv') this.faa('kjott', 1);
        if (dyr === 'ulv' && this.n % 3) this.faa('skinn', 1);
        if (dyr === 'tusse' && this.n % 3) this.faa('fett', 1);
        if (dyr === 'troll' && this.n % 3) this.faa('gullskaal', 1);
    }
    /** Bruker opp noe, og skaffer det først. */
    private bruk(t: Tingen, n: number) {
        this.skaff(t, n);
        const fraSekk = Math.min(n, antall(this.s.sekk, t));
        ta(this.s.sekk, t, fraSekk);
        ta(this.s.bank, t, n - fraSekk);
    }
    skaff(t: Tingen, n: number) {
        if (++this.dybde > 40) throw new Error(`Går i ring for ${t}`);
        const op = OPPSKRIFTER.find(
            (o) => 'ting' in o.ut && o.ut.ting === t && !laeresAv(this.s, o)
        );
        for (let i = 0; this.lager(t) < n; i++) {
            if (i > 3000) throw new Error(`Får aldri nok ${t}`);
            if (op) this.lagt(op.id);
            else if (t === 'tre') this.hogg();
            else if (t === 'fisk') this.fisk();
            else if (t === 'kjott' || t === 'skinn') this.slaa('ulv');
            else if (t === 'gullskaal') this.slaa('troll');
            else {
                const q = Object.entries(HENT).find(([, h]) => h.ut.some(([u]) => u === t));
                if (!q) throw new Error(`Ingen steder å få ${t}`);
                const [, h] = q;
                if (h.trinn && this.s.utstyr.hakke < h.trinn) this.utstyr('hakke', h.trinn);
                if (h.niva) this.ov(h.ferdighet, h.niva);
                this.n++;
                gjor(this.s, 'hentet');
                tren(this.s, h.ferdighet, h.xp);
                for (const [u, m] of h.ut) this.faa(u, m);
            }
        }
        this.dybde--;
    }
    lagt(id: string) {
        const op = OPPSKRIFTER.find((o) => o.id === id)!,
            m = laeresAv(this.s, op);
        if (m) throw new Error(`${op.id} må læres av ${MESTER[m].navn} først`);
        this.ov(op.ferdighet, op.niva);
        for (const [t, n] of op.inn) this.skaff(t, n);
        // Den ene varen kan ha gått med til å lage den andre.
        for (const [t, n] of op.inn) this.skaff(t, n);
        this.rydd();
        if (!lag(this.s.sekk, op, this.s.bank)) throw new Error(`Fikk ikke laget ${id}`);
        this.n++;
        gjor(this.s, `lagd:${id}`);
        tren(this.s, op.ferdighet, op.xp);
        if ('utstyr' in op.ut)
            (this.s.utstyr as Record<string, number>)[op.ut.utstyr] = op.ut.trinn;
        else if ('sekk' in op.ut) this.s.utstyr.sekk = op.ut.sekk as Trinn;
        this.rydd();
    }
    private utstyr(del: keyof Utstyr, trinn: number) {
        if (this.s.utstyr[del] >= trinn) return;
        const op = OPPSKRIFTER.find((o) =>
            'utstyr' in o.ut
                ? o.ut.utstyr === del && o.ut.trinn === trinn
                : 'sekk' in o.ut && del === 'sekk' && o.ut.sekk === trinn
        );
        if (!op) throw new Error(`Ingen oppskrift på ${del} ${trinn}`);
        this.lagt(op.id);
    }
    /** Et hus på to ganger to ruter. Vegger og tak settes der, og alt annet et annet sted. */
    private hus = [
        ...(
            [
                [4, 4, 0],
                [5, 4, 0],
                [4, 6, 0],
                [4, 4, 1],
                [4, 5, 1],
                [6, 4, 1],
                [6, 5, 1],
            ] as const
        ).map(([i, j, r]): Kloss => ({ t: 'vegg', i, j, h: 20, r })),
        { t: 'dor', i: 5, j: 6, h: 20, r: 0 } as Kloss,
        ...[4, 5].flatMap((i) => [4, 5].map((j): Kloss => ({ t: 'tak', i, j, h: 26, r: 0 }))),
    ];
    private bygg(t: string) {
        if (!this.s.teig) throw new Error('Har ingen tomt å bygge på');
        const k = KLOSSER.includes(t as Klosslag) ? KLOSS[t as Klosslag] : BYGG[t as Byggting];
        if (niva(this.s, 'snekre') < k.niva) this.ov('snekre', k.niva);
        for (const [q, n] of k.koster) this.bruk(q, n);
        this.n++;
        if (t in BYGG) this.s.teig.bygg.push({ t: t as Byggting, x: 0, z: 0, r: 0 });
        else {
            const n = this.hus.findIndex((q) => q.t === t),
                ny = n < 0 ? '3' : pakk(this.hus.splice(n, 1));
            this.s.teig.klosser = [this.s.teig.klosser, ny].filter(Boolean).join('.');
        }
        gjor(this.s, `bygd:${t}`);
        gjor(this.s, 'bygd');
        tren(this.s, 'snekre', k.xp);
    }
    private kastet(k: 'ild' | 'olje' | 'is' | 'aate', nokkel: string) {
        this.bruk(k, 1);
        if (k === 'olje') this.bruk('ild', 1);
        gjor(this.s, `kast:${k}`);
        gjor(this.s, nokkel);
        this.n++;
    }
    private solgt(t: Tingen) {
        this.bruk(t, 1);
        gjor(this.s, `solgt:${t}`);
        this.s.penger += TING[t].pris;
    }
    /** Mesteren er ute: gjør hvert skritt i jobben, og lager det som skal lages. */
    private jobb(id: string) {
        const { s } = this,
            j = jobben(id)!;
        for (const q of j.steg) {
            this.n++;
            if (q.slag === 'kamp') for (let i = 0; i < 5; i++) this.slaa('tusse');
            if (q.slag === 'hent') this.skaff(q.ting, q.n);
            if (q.slag === 'lag')
                if (Array.isArray(q.hva)) this.utstyr(q.hva[0], q.hva[1]);
                else this.skaff(q.hva as Tingen, q.n ?? 1);
            if (q.slag === 'gjor') {
                for (const [t, n] of q.bruk ?? []) this.bruk(t, n);
                for (const [t, n] of q.faa ?? []) this.faa(t, n);
            }
            if (q.slag === 'selg') for (const k of q.kunder) this.solgt(k.vil);
        }
        s.gjort[`jobb:${id}`] = j.steg.length;
    }
    /** Ett skritt mot det kravet som gjenstår. */
    skritt(p: Prove) {
        const s = this.s,
            k = mangler(s, p)!;
        if (k.sted?.startsWith('jobb:')) return this.jobb(k.sted.slice(5));
        if (k.lever) return this.skaff(k.lever, k.n);
        const del = /^(vaapen|oks|hakke|klaer|hjelm|skjold|sekk)(\d)$/.exec(k.ikon);
        if (del && k.n === 1 && !/^Truffet$/.test(k.navn))
            return this.utstyr(del[1] as keyof Utstyr, +del[2]);
        const H: Record<string, () => void> = {
            Trær: () => this.hogg(),
            Truffet: () => (this.hogg(), gjor(s, 'felt:dyr')),
            Vegger: () => this.bygg('vegg'),
            Dør: () => this.bygg('dor'),
            Tak: () => this.bygg('tak'),
            // Rådet på skjermen sier om det er veggen eller taket som mangler noe.
            'Ingen hull i vegger og tak': () =>
                this.bygg(/^Legg tak/.test(skrittet(s, p).tekst) ? 'tak' : 'vegg'),
            Steinvegger: () => this.bygg('steinvegg'),
            Portbue: () => this.bygg('steindor'),
            Trapper: () => this.bygg('trapp'),
            Tårnspir: () => this.bygg('spir'),
            Klosser: () => this.bygg('gulv'),
            Murkroner: () => this.bygg('murkrone'),
            Urteåker: () => this.bygg('aaker'),
            'Åkre hjemme': () => this.bygg('aaker'),
            Høstet: () => (this.faa('urt', 6), gjor(s, 'host'), tren(s, 'dyrke', 30), this.n++),
            'Koselige ting': () =>
                (['peis', 'teppe', 'bord', 'stol', 'hylle', 'lykt'] as const)
                    .filter((t) => !s.teig!.bygg.some((b) => b.t === t))
                    .slice(0, 1)
                    .forEach((t) => this.bygg(t)),
            'Fra havet': () => this.fisk(true),
            Gullfisk: () => (this.ov('fiske', 14), this.fisk()),
            Krukker: () => this.lagt('krukke'),
            'Brant opp': () => this.kastet('ild', 'brent'),
            Lurt: () => this.kastet('aate', 'lurt'),
            'Frosset og slått': () => this.kastet('is', 'knust'),
            'Brant i olje': () => this.kastet('olje', 'oljet'),
            Sprengt: () => {
                this.ov('grave', 6);
                expect(kan(s, 'sprenge')).toBe(true);
                this.bruk('ild', 1);
                gjor(s, 'sprengt');
            },
            'Slags varer': () => {
                const t = (['tre', 'stein', 'urt', 'siv', 'leire', 'fisk'] as Tingen[]).find(
                    (q) => !s.gjort[`solgt:${q}`]
                );
                this.solgt(t!);
            },
            'Selg silke': () => this.solgt('silke'),
            'Selg fett': () => this.solgt('fett'),
            Land: () =>
                (['silke', 'fett', 'jern', 'varmestein', 'stjernemalm'] as Tingen[]).forEach((t) =>
                    this.solgt(t)
                ),
            Hjulpet: () => gjor(s, 'oppdrag'),
            Pengekassa: () => (
                this.slaa('tusse'),
                this.slaa('tusse'),
                gjor(s, 'tyver'),
                gjor(s, 'kassa')
            ),
            Leir: () => gjor(s, 'leir'),
            Gård: () => gjor(s, `gard:${GARDER[0].id}`),
            Rom: () => gjor(s, 'rom'),
            Haugkallen: () => gjor(s, 'kjempe:dal'),
            Rimkallen: () => gjor(s, 'kjempe:ishall'),
            Glokallen: () => gjor(s, 'kjempe:glo'),
            Huler: () => HULER.slice(0, 3).forEach((h) => gjor(s, `kiste:${h.id}`)),
            Sted: () => gjor(s, 'befridd'),
            'Noe av stjernemalm': () => this.utstyr('vaapen', 5),
        };
        if (!H[k.navn]) throw new Error(`Roboten kan ikke: ${k.navn}`);
        H[k.navn]();
    }
    klar(p: Prove) {
        const s = this.s;
        gjor(s, `mott:${p.mester}`, s.gjort[`mott:${p.mester}`] ? 0 : 1);
        begynn(s, p.mester);
        for (let i = 0; !kanLeveres(s, p); i++) {
            if (i > 900)
                throw new Error(`${p.id} blir aldri ferdig: ${JSON.stringify(framgang(s, p))}`);
            this.dybde = 0;
            this.skritt(p);
        }
        expect(merketHos(s, p.mester)).toBe(maaLeveres(p) ? 'klar' : null);
        fullfor(s, p);
        taLonn(s, p);
        this.rydd();
        // Etter tre prøver får du tomta, og så går det ei natt.
        if (s.gjort.prove >= 3 && !s.teig) {
            s.teig = nyTeig(300, 300, 'Her');
            s.gjort.teig = s.gjort.sovet = 1;
        }
    }
    /** Gjør bare det pila viser, ett skritt om gangen. Slik ser vi at en elev som følger den, kommer fram. */
    folger(p: Prove) {
        const s = this.s;
        if (!s.gjort[`mott:${p.mester}`]) gjor(s, `mott:${p.mester}`);
        begynn(s, p.mester);
        for (let i = 0; !kanLeveres(s, p); i++) {
            if (i > 4000)
                throw new Error(`${p.id}: pila fører aldri fram (${skrittet(s, p).tekst})`);
            const q = skrittet(s, p),
                [slag, hva] = (q.sted ?? '').split(':');
            expect(q.sted, `${p.id}: ${q.tekst}`).toBeTruthy();
            expect(ord(q.tekst), q.tekst).toBeLessThanOrEqual(10);
            // Alt du trenger, er klart. Da er det selve oppgaven som står igjen.
            if (q.tekst === mangler(s, p)!.navn && slag !== 'benk') this.skritt(p);
            else if (slag === 'benk') {
                const op = OPPSKRIFTER.filter((o) =>
                    'ting' in o.ut
                        ? o.ut.ting === q.ikon
                        : 'sekk' in o.ut
                          ? `sekk${o.ut.sekk}` === q.ikon
                          : 'utstyr' in o.ut && `${o.ut.utstyr}${o.ut.trinn}` === q.ikon
                ).find((o) => !laeresAv(s, o) && harTil(s.sekk, o, s.bank));
                expect(op, `${p.id}: ${q.tekst} ${q.ikon}`).toBeTruthy();
                expect(op!.benk).toBe(hva);
                expect(niva(s, op!.ferdighet)).toBeGreaterThanOrEqual(op!.niva);
                this.lagt(op!.id);
            } else if (slag === 'natur') {
                const h = Object.entries(HENT).find(([k]) => k === hva)![1];
                expect(s.utstyr.hakke).toBeGreaterThanOrEqual(h.trinn ?? 0);
                expect(niva(s, h.ferdighet)).toBeGreaterThanOrEqual(h.niva ?? 0);
                this.n++;
                tren(s, h.ferdighet, h.xp);
                for (const [u, m] of h.ut) this.faa(u, m);
            } else if (slag === 'tre') this.hogg();
            else if (slag === 'vann' && q.ikon === 'fisk' && !/Gullfisk/.test(q.tekst)) this.fisk();
            else if (slag === 'dyr') this.slaa(hva as 'ulv');
            else if (q.ikon === 'ferdighet:snekre') this.bygg('gulv');
            else if (q.ikon === 'ferdighet:fiske') this.fisk();
            else this.skritt(p);
        }
        fullfor(s, p);
        taLonn(s, p);
        this.rydd();
        if (s.gjort.prove >= 3 && !s.teig) {
            s.teig = nyTeig(300, 300, 'Her');
            s.gjort.teig = s.gjort.sovet = 1;
        }
    }
    /** Tar den letteste ledige prøven hver gang, slik en elev går rundt i byen. */
    neste() {
        const l = MESTRENE.flatMap((m) => {
            const p = provaHos(this.s, m);
            return p && !venterPaa(this.s, p) ? [p] : [];
        }).sort((a, b) => a.lonn.mynter - b.lonn.mynter);
        return l[0] ?? null;
    }
}

const ord = (t: string) => t.split(/\s+/).filter((q) => /[a-zæøå0-9]/i.test(q)).length;

describe('prøvene hos mestrene', () => {
    it('er seks til ti hos hver, med tekster en elev rekker å lese', () => {
        for (const m of MESTRENE) {
            expect(rekka(m).length).toBeGreaterThanOrEqual(6);
            expect(rekka(m).length).toBeLessThanOrEqual(10);
        }
        for (const p of PROVER) {
            for (const t of [p.tekst, p.takk, ...p.sier]) expect(ord(t), t).toBeLessThanOrEqual(10);
            expect(p.sier.length).toBe(2);
            expect(p.krav.length).toBeGreaterThan(0);
            expect(p.krav.length).toBeLessThanOrEqual(4);
        }
        expect(new Set(PROVER.map((p) => p.tekst)).size).toBe(PROVER.length);
    });
    it('gir alltid mer igjen enn det du leverer', () => {
        for (const p of PROVER) {
            const ut = verdt(
                p.krav.flatMap((k): [Tingen, number][] => (k.lever ? [[k.lever, k.n]] : []))
            );
            expect(p.lonn.mynter + verdt(p.lonn.ting ?? []), p.id).toBeGreaterThan(ut * 1.25);
        }
    });
    it('blir bedre betalt utover i rekka', () => {
        for (const m of MESTRENE) {
            const l = rekka(m).map((p) => p.lonn.mynter);
            for (let i = 2; i < l.length; i++)
                expect(l[i], `${m}${i + 1}`).toBeGreaterThan(l[i - 2]);
        }
    });
    it('krever aldri en oppskrift som først læres bort senere', () => {
        // Alle prøvene som må være ferdige før denne: de foran i rekka, og de den venter på.
        const foran = (p: Prove, ut = new Set<string>()): Set<string> => {
            const l = rekka(p.mester),
                i = l.indexOf(p);
            for (const q of [
                ...l.slice(0, i),
                ...p.forst.flatMap((k) => proven(k.replace('prove:', '')) ?? []),
            ])
                if (!ut.has(q.id)) {
                    ut.add(q.id);
                    foran(q, ut);
                }
            return ut;
        };
        const trenger = (t: Tingen, ut: Set<string>) => {
            const l = OPPSKRIFTER.filter((o) => 'ting' in o.ut && o.ut.ting === t);
            // Tau kan lages på to måter. Holder den ene uten hjelp, trengs ikke den andre.
            if (l.some((o) => !LAERES[o.id])) return;
            for (const o of l) {
                ut.add(o.id);
                o.inn.forEach(([q]) => trenger(q, ut));
            }
        };
        for (const p of PROVER) {
            const ut = new Set<string>();
            for (const k of p.krav) {
                if (k.lever) trenger(k.lever, ut);
                const o = OPPSKRIFTER.find(
                    (q) => 'utstyr' in q.ut && `${q.ut.utstyr}${q.ut.trinn}` === k.ikon
                );
                if (o) [o.id].filter((q) => LAERES[q]).forEach((q) => ut.add(q));
                o?.inn.forEach(([q]) => trenger(q, ut));
            }
            for (const id of ut)
                expect([...foran(p)], `${p.id} trenger ${id}`).toContain(LAERES[id].id);
        }
    });
    it('kan alle klares med det som finnes, og fører til Stormester', () => {
        const r = new Robot();
        for (let p = r.neste(); p; p = r.neste()) {
            r.klar(p);
        }
        expect(PROVER.every((p) => klart(r.s, p))).toBe(true);
        expect(r.s.gjort.prove).toBe(PROVER.length);
        expect(rangen(r.s)).toBe(RANGER.length - 1);
        for (const m of MESTRENE) expect(r.s.gjort[`mester:${m}`]).toBe(1);
        // Ingen telling ligger igjen i lagringen når alt er ferdig.
        expect(Object.keys(r.s.gjort).filter((k) => /^(pf|sett):/.test(k))).toEqual([]);
    });
    it('kan klares av den som bare følger pila', () => {
        const r = new Robot();
        for (let p = r.neste(); p; p = r.neste()) r.folger(p);
        expect(rangen(r.s)).toBe(RANGER.length - 1);
    });
    it('gir deg den første rangen med sverdet, og Mester lenge før alt er gjort', () => {
        expect(RANGER[1].prover).toBe(1);
        const mester = RANGER.find((q) => q.navn === 'Mester')!.prover;
        expect(mester).toBeGreaterThan(PROVER.length * 0.4);
        expect(mester).toBeLessThan(PROVER.length * 0.65);
        expect(RANGER.at(-1)!.prover).toBeLessThanOrEqual(PROVER.length - 6);
    });
    it('har noe å gjøre hos minst tre mestre den første dagen', () => {
        const s = fraOya(),
            l = MESTRENE.filter((m) => !venterPaa(s, provaHos(s, m)!));
        expect(l.length).toBe(6);
        // Sverdet, tauene og fisken: smia, arbeidsbenken og gryta.
        const r = new Robot();
        for (const id of ['smed1', 'snekker1', 'kokk1']) r.klar(proven(id)!);
        expect(r.s.gjort.prove).toBe(3);
        for (const b of ['sverd1', 'tauUrt', 'stekfisk'])
            expect(r.s.gjort[`lagd:${b}`]).toBeGreaterThan(0);
        expect(r.n).toBeLessThan(60);
    });
    it('teller bare det du gjør etter at du fikk prøven', () => {
        const s = fraOya(),
            p = proven('krukkemaker7')!;
        for (let i = 1; i < 7; i++) s.gjort[`prove:krukkemaker${i}`] = 1;
        gjor(s, 'sprengt', 40);
        gjor(s, 'mott:krukkemaker');
        begynn(s, 'krukkemaker');
        expect(framgang(s, p)).toEqual([0]);
        gjor(s, 'sprengt', 7);
        expect(framgang(s, p)).toEqual([7]);
        expect(fullfor(s, p)).toBeNull();
        gjor(s, 'sprengt', 4);
        expect(framgang(s, p)).toEqual([10]);
        expect(kanLeveres(s, p)).toBe(true);
    });
    it('tar det du leverer, fra sekken først og så fra banken', () => {
        const s = fraOya(),
            p = proven('kokk2')!;
        gjor(s, 'mott:kokk');
        s.gjort['prove:kokk1'] = 1;
        legg(s.sekk, 'fiskesuppe', 1);
        legg(s.bank, 'fiskesuppe', 3);
        expect(fullfor(s, p)).not.toBeNull();
        expect(antall(s.sekk, 'fiskesuppe')).toBe(0);
        expect(antall(s.bank, 'fiskesuppe')).toBe(1);
        expect(fullfor(s, p)).toBeNull();
    });
    it('følger den prøven du velger, og ellers den du kan levere', () => {
        const s = fraOya();
        expect(folger(s)).toBeNull();
        expect(nyMester(s)).toBe('smed');
        gjor(s, 'mott:smed');
        gjor(s, 'mott:kokk');
        expect(mine(s).map((p) => p.id)).toEqual(['smed1', 'kokk1']);
        expect(folger(s)!.id).toBe('smed1');
        s.gjort['jobb:kokk1'] = 99;
        expect(folger(s)!.id).toBe('kokk1');
        folg(s, 'smed');
        expect(folger(s)!.id).toBe('smed1');
    });
    it('sender deg aldri til et sted som er altfor farlig, uten at du har valgt det selv', () => {
        const s = fraOya();
        for (const m of MESTRENE) s.gjort[`mott:${m}`] = 1;
        // Alt som kan gjøres rundt Byen, er gjort. Igjen står prøvene som sender deg ut i landet.
        for (const p of PROVER)
            if (!['smed', 'snekker', 'kokk'].includes(p.mester) || +p.id.replace(/\D/g, '') < 4)
                s.gjort[`prove:${p.id}`] = 1;
        s.gjort.teig = s.gjort.sovet = 1;
        for (const id of ['smed4', 'snekker4', 'snekker5']) s.gjort[`prove:${id}`] = 1;
        const ute = ['smed5', 'snekker6', 'kokk4'].map((id) => proven(id)!);
        expect(mine(s)).toEqual(ute);
        expect(ute.every((p) => forTidlig(s, p))).toBe(true);
        expect(folger(s)).toBeNull();
        // Du kan velge den likevel. Da viser pila vei.
        folg(s, 'smed');
        expect(folger(s)?.id).toBe('smed5');
        delete s.gjort.folger;
        // Skogkanten først, så Havna, og Passet til slutt.
        const klar = (n: number) => {
            s.xp.slaas = kampxpFor(n);
            return ute.filter((p) => !forTidlig(s, p)).map((p) => p.id);
        };
        expect(klar(10)).toEqual([]);
        expect(klar(11)).toEqual(['snekker6']);
        expect(klar(20)).toEqual(['snekker6', 'kokk4']);
        expect(klar(33)).toEqual(['smed5', 'snekker6', 'kokk4']);
        // Har du alt med deg, skal du få levere det samme hvilket nivå du er på.
        s.xp.slaas = 0;
        legg(s.sekk, 'silke', 8);
        expect(folger(s)?.id).toBe('snekker6');
    });
    it('sender deg til Sigrun rett etter sverdet, og bytter mellom kamp og arbeid', () => {
        const s = fraOya(),
            ferdig = (id: string) => (s.gjort[`prove:${id}`] = 1);
        s.gjort['mott:smed'] = 1;
        ferdig('smed1');
        expect(nyMester(s)).toBe('vaktsjef');
        s.gjort['mott:vaktsjef'] = 1;
        ferdig('vaktsjef1');
        expect(nyMester(s)).toBe('snekker');
        s.gjort['mott:snekker'] = 1;
        ferdig('snekker1');
        expect(kampensTur(s)).toBe(true);
        expect(folger(s)?.id).toBe('vaktsjef2');
        ferdig('vaktsjef2');
        s.gjort.kast = 1;
        expect(kampensTur(s)).toBe(false);
        expect(folger(s)?.mester).not.toBe('vaktsjef');
        ferdig('smed2');
        s.gjort.sovet = 1;
        expect(folger(s)?.id).toBe('vaktsjef3');
    });
    it('sender deg ikke til Haugkallen før du er sterk nok, men du kan velge det selv', () => {
        const s = fraOya(),
            p = proven('vaktsjef5')!;
        s.gjort['mott:vaktsjef'] = 1;
        for (let i = 1; i < 5; i++) s.gjort[`prove:vaktsjef${i}`] = 1;
        expect(forTidlig(s, p)).toBe(true);
        expect(folger(s)).toBeNull();
        folg(s, 'vaktsjef');
        expect(folger(s)?.id).toBe('vaktsjef5');
        delete s.gjort.folger;
        s.xp.slaas = 1e9;
        expect(folger(s)?.id).toBe('vaktsjef5');
    });
    it('viser et merke bare når det er noe nytt å gjøre', () => {
        const s = fraOya();
        expect(merketHos(s, 'smed')).toBe('ny');
        s.gjort['sett:smed1'] = s.gjort['mott:smed'] = 1;
        expect(merketHos(s, 'smed')).toBeNull();
        s.utstyr.vaapen = 2;
        // Sverdet er smidd. Den prøven er bestått på stedet, så ingen roper etter deg.
        expect(kanLeveres(s, proven('smed1')!)).toBe(true);
        expect(merketHos(s, 'smed')).toBeNull();
    });
    it('lar bare én mester rope om gangen den første dagen', () => {
        const s = fraOya(),
            roper = () => MESTRENE.filter((m) => merketHos(s, m) === 'ny');
        expect(roper()).toEqual(['smed']);
        for (const m of ['smed', 'snekker', 'kokk'] as const) {
            s.gjort[`sett:${m}1`] = s.gjort[`mott:${m}`] = 1;
            expect(roper().length, m).toBeLessThan(2);
            s.gjort[`prove:${m}1`] = 1;
            gjor(s, 'prove');
        }
        // Etter tre prøver kjenner du byen, og da kan alle si fra.
        expect(roper().length).toBeGreaterThan(2);
    });
    it('gir kappa til den som er ferdig med en hel rekke', () => {
        for (const m of MESTRENE) {
            const q = SKATTER.find((t) => t.fra === `mester:${m}`);
            expect(q?.id).toBe(MESTER[m].kappe);
        }
    });
    it('viser bare steder du har hørt om eller vært på', () => {
        const s = fraOya();
        expect(hortOm(s, 0)).toBe(true);
        expect(hortOm(s, 17)).toBe(false);
        s.steder.push(17);
        expect(hortOm(s, 17)).toBe(true);
    });
});

describe('prøvene for dem som spilte før', () => {
    const gammel = (gjort: Record<string, number>, mer: Partial<Spiller> = {}) => {
        const s = nySpiller('Gammel', 1);
        Object.assign(s.gjort, { iland: 1, landet: 1 }, gjort);
        Object.assign(s, mer);
        godkjennGamle(s);
        return s;
    };
    it('er godkjent der alt er gjort fra før', () => {
        const s = gammel(
            {
                mottatt: 1,
                teig: 1,
                sovet: 1,
                drept: 90,
                leir: 4,
                tyver: 1,
                'gard:solbakken': 1,
                rom: 9,
                'kjempe:dal': 1,
                hogd: 90,
            },
            {
                utstyr: heltUtstyr({
                    vaapen: 3,
                    oks: 2,
                    hakke: 2,
                    klaer: 3,
                    hjelm: 2,
                    skjold: 2,
                    sekk: 2,
                }),
            }
        );
        for (const id of ['smed1', 'smed2', 'smed4', 'smed6', 'snekker2', 'vaktsjef1', 'vaktsjef5'])
            expect(klart(s, proven(id)!), id).toBe(true);
        expect(rangen(s)).toBeGreaterThanOrEqual(2);
        // Det hen kunne lage og så på kartet, er der fortsatt.
        for (const id in LAERES) expect(laeresAv(s, { id })).toBeNull();
        expect(hortOm(s, 14)).toBe(true);
    });
    it('blir bare regnet ut én gang', () => {
        const s = gammel({ mottatt: 1, 'lagd:sverd1': 1 });
        s.utstyr.vaapen = 2;
        godkjennGamle(s);
        expect(s.gjort.prove ?? 0).toBe(0);
    });
    it('gjelder ikke den som akkurat er kommet i land', () => {
        const s = gammel({});
        expect(s.gjort.prove).toBeUndefined();
        expect(s.gjort['laert:alt']).toBeUndefined();
        expect(laeresAv(s, { id: 'suppe' })).toBe('kokk');
    });
    it('teller alle ordentlige oppdrag som hjelp, og sender deg til Rolf om du ikke har gjort noe', () => {
        const krav = proven('marked3')!.krav[0],
            med = (gjort: Record<string, number>) => {
                const s = nySpiller('Hjelper', 1);
                Object.assign(s.gjort, gjort);
                return krav.naa(s);
            };
        expect(med({ krims: 5, 'skog:vev': 2 })).toBe(0);
        const nok: Record<string, number>[] = [
            { krims: 6 },
            { brutroll: 3 },
            { 'skog:gryte': 2 },
            { 'gard:solbakken': 1 },
            { oppdrag: 1 },
        ];
        for (const g of nok) expect(med(g), JSON.stringify(g)).toBe(1);
        expect(krav.sted).toBe('krims');
    });
});
