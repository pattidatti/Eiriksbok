// Bytte mellom to elever. Det viktigste: ingen mister eller dobler noe, uansett når nettet ryker.

import { describe, expect, it, vi } from 'vitest';
import { nyeste } from '../lagring';
import { erHallaas, forGammel, fullfor, laas, losne, type Bunke } from '../regler/bytte';
import type { Hall } from '../regler/hallen';
import { nySpiller, type Spiller } from '../regler/spiller';
import { antall, legg, tomSekk, type Tingen } from '../regler/ting';
import { lagTilfeldig } from '../regler/tall';
import type { Ut } from './pakker';
import { ny } from './testhjelp';
import { Tjener } from './tjener';

const VARER: Tingen[] = ['jern', 'silke', 'suppe'];
const kopi = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

let hallnr = 1;
/** En maskin med spillet på: det i minnet, det i nettleseren, og beskjeder som er på vei begge veier. */
class Maskin {
    sp: Spiller;
    disk: Spiller;
    paa = false;
    bud = 0;
    /** Det tjeneren sist sa at du har lagt fram. */
    mitt: [Bunke[], number] = [[], 0];
    ut: unknown[][] = [];
    inn: Ut[] = [];
    fikk = 0;
    private linje = 0;
    t: Tjener;
    readonly id: number;
    constructor(t: Tjener, id: number, sp: Spiller) {
        this.t = t;
        this.id = id;
        this.sp = sp;
        this.disk = kopi(sp);
    }
    koble(lastPaaNytt = false) {
        const linje = ++this.linje;
        this.inn = [];
        this.ut = [];
        this.bud = 0;
        this.paa = true;
        this.t.kom(this.id, (l) => {
            if (linje === this.linje) this.inn.push(...kopi(l));
        });
        const hei = this.inn.shift() as Extract<Ut, ['hei', ...unknown[]]>;
        if (lastPaaNytt) this.sp = kopi(nyeste(hei[2]!, kopi(this.disk)));
        else this.sp.navn = hei[2]!.navn;
        this.lagre();
        if (this.sp.bytte) this.ut.push(['utfall', this.sp.bytte.id]);
    }
    /** Nettet ryker. `hoert` er om tjeneren merker det med en gang. */
    brudd(hoert: boolean) {
        this.linje++;
        this.paa = false;
        this.bud = 0;
        this.inn = [];
        this.ut = [];
        if (hoert) this.t.gikk(this.id);
    }
    losne() {
        losne(this.sp);
        this.lagre();
    }
    lagre() {
        this.disk = kopi(this.sp);
        this.ut.push(['lagre', { ...kopi(this.sp), teig: null }]);
    }
    godta(gir: Bunke[], penger: number) {
        if (!this.bud || !laas(this.sp, this.bud, gir, penger)) return;
        this.lagre();
        this.ut.push(['godta', this.bud]);
    }
    /** Det samme som `laasOgSend` i nett/hallen.ts. */
    hall(gir: Bunke[], penger: number, p: (id: number) => unknown[]) {
        const id = -hallnr++;
        if (this.sp.bytte || !this.paa || !laas(this.sp, id, gir, penger)) return;
        this.lagre();
        this.ut.push(p(id));
    }
    /** Én beskjed kommer fram til tjeneren. */
    fram() {
        const p = this.ut.shift();
        if (p && this.paa) this.t.inn(this.id, [kopi(p)] as never);
    }
    /** Én beskjed kommer fram til eleven. Det samme som i nett/byttet.ts. */
    les() {
        const u = this.inn.shift();
        if (!u) return;
        if (u[0] === 'handel') {
            this.bud = u[1];
            this.mitt = [u[4][0], u[4][1]];
            if (this.sp.bytte && !erHallaas(this.sp.bytte) && this.sp.bytte.id < u[1]) this.losne();
        } else if (u[0] === 'handelslutt') {
            this.bud = 0;
            if (this.sp.bytte && !erHallaas(this.sp.bytte)) this.losne();
        } else if (u[0] === 'byttet') {
            if (fullfor(this.sp, { id: u[1], faar: u[2], penger: u[3] })) {
                this.fikk++;
                this.bud = 0;
                this.lagre();
            }
        } else if (u[0] === 'byttnei' && this.sp.bytte?.id === u[1]) this.losne();
    }
}
const eier = (s: Spiller, t: Tingen | 'penger') =>
    t === 'penger'
        ? s.penger + (s.bytte?.penger ?? 0)
        : antall(s.sekk, t) +
          antall(s.bank, t) +
          (s.bytte?.gir.find((p) => p.t === t)?.n ?? 0) +
          (s.hauger ?? []).reduce((a, h) => a + antall(h.innhold, t), 0);
const figur = (n: number, gjort = { iland: 1 }): Spiller => {
    const s = nySpiller(`E${n}`, n);
    Object.assign(s.gjort, gjort);
    s.sekk = tomSekk(16);
    s.penger = 60;
    for (const t of VARER) legg(s.sekk, t, 20);
    return s;
};
const to = () => {
    const { L, t, klokke, fram } = ny(),
        [a, b] = [1, 2].map((i) => new Maskin(t, i, figur(i)));
    for (const m of [a, b]) {
        m.koble();
        m.ut.push(['p', 200, 0, 0, 0, 0]);
    }
    const alt = () => {
        for (let i = 0; i < 12; i++) {
            for (const m of [a, b]) while (m.ut.length) m.fram();
            a.t.steg();
            for (const m of [a, b]) while (m.inn.length) m.les();
        }
    };
    alt();
    t.lagre();
    const start = () => {
        a.ut.push(['bytte', 2]);
        alt();
        b.ut.push(['bytte', 1]);
        alt();
    };
    return { L, a, b, alt, start, klokke, fram };
};

vi.setConfig({ testTimeout: 60_000 });

describe('begynn på nytt', () => {
    it('tar med seg budene og kassa i Handelshallen', () => {
        const { a, b, alt, L } = to();
        for (const m of [a, b]) m.ut.push(['p', 20, 0, 0, 0, 0]);
        alt();
        a.hall([{ t: 'jern', n: 2 }], 0, (id) => ['hallbud', id, 'selg', 'jern', 2, 3, 0]);
        alt();
        b.hall([], 3, (id) => ['hallbud', id, 'kjop', 'jern', 1, 3, 1]);
        alt();
        const hallen = () => JSON.parse(L.hall()!) as Hall;
        expect(hallen().bud.length).toBe(1);
        expect(hallen().kasser[a.id]).toBeDefined();
        a.ut.push(['forfra']);
        alt();
        expect(hallen().bud).toEqual([]);
        expect(hallen().kasser[a.id]).toBeUndefined();
    });
});

describe('byttet', () => {
    it('flytter ting og penger når begge har godtatt, og ikke før', () => {
        const { a, b, alt, start, L } = to();
        start();
        expect(a.bud).toBeGreaterThan(0);
        expect(b.bud).toBe(a.bud);
        a.ut.push(['bud', [{ t: 'jern', n: 5 }], 0]);
        b.ut.push(['bud', [{ t: 'silke', n: 2 }], 30]);
        alt();
        a.godta([{ t: 'jern', n: 5 }], 0);
        alt();
        expect(eier(b.sp, 'jern')).toBe(20);
        b.godta([{ t: 'silke', n: 2 }], 30);
        alt();
        expect(
            [a, b].map((m) => ['jern', 'silke', 'penger'].map((t) => eier(m.sp, t as Tingen)))
        ).toEqual([
            [15, 22, 90],
            [25, 18, 30],
        ]);
        // Begge er skrevet ned hos tjeneren med det samme.
        for (const m of [a, b]) {
            const s = (JSON.parse(L.spiller(m.id)!) as { s: Spiller }).s;
            expect(s.bytte).toBeUndefined();
            expect(eier(s, 'penger')).toBe(m.sp.penger);
        }
    });
    it('glemmer jaet når den andre endrer budet sitt', () => {
        const { a, b, alt, start } = to();
        start();
        b.ut.push(['bud', [{ t: 'silke', n: 9 }], 0]);
        a.ut.push(['bud', [{ t: 'jern', n: 5 }], 0]);
        alt();
        // A godtar i det samme som B tar bort silken.
        b.ut.push(['bud', [], 0]);
        b.fram();
        a.godta([{ t: 'jern', n: 5 }], 0);
        alt();
        expect(a.sp.bytte).toBeUndefined();
        b.godta([], 0);
        alt();
        expect(eier(a.sp, 'jern')).toBe(20);
        expect(a.fikk + b.fikk).toBe(0);
    });
    it('sier nei til oppdragsting, penger du ikke har, og bud du ikke har låst', () => {
        const { a, b, alt, start } = to();
        start();
        const foer = a.bud;
        a.ut.push(['bud', [{ t: 'halsbaand', n: 1 }], 0]);
        a.ut.push(['bud', [{ t: 'jern', n: -4 }], 0]);
        a.ut.push(['bud', [{ t: 'toString', n: 1 }], 0]);
        alt();
        expect(a.bud).toBe(foer);
        // Juks: låsen sier mer penger enn noen kan ha.
        a.ut.push(['bud', [], 90_000]);
        alt();
        a.sp.penger = 90_000;
        a.godta([], 90_000);
        b.godta([], 0);
        alt();
        expect(eier(b.sp, 'penger')).toBe(60);
        // Juks: godtar uten å låse.
        a.ut.push(['bud', [{ t: 'jern', n: 5 }], 0]);
        alt();
        a.ut.push(['godta', a.bud]);
        alt();
        b.godta([], 0);
        alt();
        expect(eier(b.sp, 'jern')).toBe(20);
    });
    it('begynner ikke når dere er langt fra hverandre, og slutter når en går', () => {
        const { a, b, alt, start } = to();
        b.ut.push(['p', 260, 0, 0, 0, 0]);
        alt();
        start();
        expect(a.bud).toBe(0);
        b.ut.push(['p', 201, 0, 0, 0, 0]);
        alt();
        start();
        expect(a.bud).toBeGreaterThan(0);
        a.ut.push(['bud', [{ t: 'jern', n: 5 }], 0]);
        alt();
        a.godta([{ t: 'jern', n: 5 }], 0);
        b.ut.push(['p', 260, 0, 0, 0, 0]);
        alt();
        expect([a.bud, b.bud]).toEqual([0, 0]);
        expect(a.sp.bytte).toBeUndefined();
        expect(antall(a.sp.sekk, 'jern')).toBe(20);
    });
    it('lar deg være i fred når du har sagt nei', () => {
        const { a, b, alt } = to();
        a.ut.push(['bytte', 2]);
        alt();
        b.ut.push(['byttneitakk', 1]);
        alt();
        b.inn = [];
        a.t.steg(20);
        a.ut.push(['bytte', 2]);
        a.fram();
        a.t.steg();
        expect(b.inn.some((u) => u[0] === 'byttspor')).toBe(false);
    });
    it('bruker ikke en kopi fra før byttet', () => {
        const foer = figur(1),
            etter = kopi(foer);
        laas(etter, 7, [{ t: 'jern', n: 20 }], 0);
        const laast = kopi(etter);
        fullfor(etter, { id: 7, faar: [], penger: 9 });
        expect(forGammel(foer, etter)).toBe(true);
        expect(nyeste(etter, foer)).toBe(etter);
        // En kopi som fortsatt er låst, får svaret sitt av tjeneren, og beholder det eleven gjorde imens.
        expect(forGammel(laast, etter)).toBe(false);
    });
    it('mister og dobler aldri noe, uansett når nettet ryker, siden lastes på nytt eller tjeneren starter på nytt', () => {
        let ferdige = 0,
            brudd = 0;
        for (let fro = 1; fro <= 150; fro++) {
            const r = lagTilfeldig(fro * 7919),
                { L, a, b, alt, start, klokke, fram } = to(),
                n = (m: number) => Math.floor(r() * m),
                begge = [a, b],
                paa = (m: Maskin) => {
                    m.koble(r() < 0.5);
                    m.ut.push(['p', 200, 0, 0, 0, 0]);
                },
                bud = (m: Maskin) =>
                    m.ut.push([
                        'bud',
                        [{ t: VARER[n(3)], n: 1 + n(6) }],
                        n(Math.min(20, m.sp.penger + 1)),
                    ]);
            for (let runde = 0; runde < 5; runde++) {
                // Fram til dere har lagt fram noe begge to, går alt som det skal.
                for (const m of begge) if (!m.paa) paa(m);
                alt();
                a.t.steg(40);
                start();
                bud(a);
                bud(b);
                alt();
                // Så kommer beskjedene fram i hulter til bulter, og nettet ryker når som helst.
                for (let i = 0; i < 40; i++) {
                    const m = begge[n(2)],
                        q = r();
                    fram(50);
                    if (!m.paa) {
                        if (q < 0.2) paa(m);
                    } else if (q < 0.3) m.fram();
                    else if (q < 0.55) m.les();
                    else if (q < 0.7) a.t.steg();
                    else if (q < 0.9) m.godta(...m.mitt);
                    else if (q < 0.92) bud(m);
                    else if (q < 0.94) m.lagre();
                    else if (q < 0.945) m.ut.push(['byttslutt']);
                    else if (q < 0.985) {
                        m.brudd(r() < 0.6);
                        brudd++;
                    } else if (q < 0.992) {
                        // Tjeneren faller, og leser det som er skrevet ned.
                        const t = new Tjener(L, klokke);
                        for (const o of begge) {
                            o.brudd(false);
                            o.t = t;
                        }
                    }
                }
            }
            for (const m of begge) if (!m.paa) m.koble(r() < 0.5);
            alt();
            for (const m of begge) m.ut.push(['byttslutt']);
            alt();
            for (const m of begge) if (m.sp.bytte) m.ut.push(['utfall', m.sp.bytte.id]);
            alt();
            for (const m of begge) expect(m.sp.bytte, `frø ${fro}`).toBeUndefined();
            for (const t of [...VARER, 'penger'] as const)
                expect(eier(a.sp, t) + eier(b.sp, t), `frø ${fro} ${t}`).toBe(
                    t === 'penger' ? 120 : 40
                );
            ferdige += a.fikk + b.fikk;
        }
        // Prøven er bare verdt noe hvis det faktisk ble byttet, og brutt, mange ganger.
        expect(ferdige).toBeGreaterThan(200);
        expect(brudd).toBeGreaterThan(400);
    });
    it('mister og dobler aldri noe i Handelshallen heller, uansett når nettet ryker', () => {
        let brudd = 0,
            handler = 0;
        for (let fro = 1; fro <= 150; fro++) {
            const r = lagTilfeldig(fro * 7919),
                { L, a, b, alt, klokke, fram } = to(),
                n = (m: number) => Math.floor(r() * m),
                begge = [a, b],
                paa = (m: Maskin) => {
                    m.koble(r() < 0.5);
                    m.ut.push(['p', 20, 0, 0, 0, 0]);
                };
            for (const m of begge) m.ut.push(['p', 20, 0, 0, 0, 0]);
            alt();
            const hallen = () =>
                L.hall() ? (JSON.parse(L.hall()!) as Hall) : { bud: [], kasser: {} };
            for (let i = 0; i < 160; i++) {
                const m = begge[n(2)],
                    q = r();
                fram(50);
                if (!m.paa) {
                    if (q < 0.25) paa(m);
                } else if (q < 0.35) m.fram();
                else if (q < 0.62) m.les();
                else if (q < 0.75) a.t.steg();
                else if (q < 0.9) {
                    // Så billig at det ikke blir noen avgift. Da skal hver eneste mynt stemme.
                    const t = VARER[n(3)],
                        antallet = 1 + n(6),
                        pris = 1 + n(3),
                        naa = n(2);
                    if (r() < 0.5)
                        m.hall([{ t, n: antallet }], 0, (id) => [
                            ...['hallbud', id, 'selg', t, antallet, pris, naa],
                        ]);
                    else
                        m.hall([], antallet * pris, (id) => [
                            ...['hallbud', id, 'kjop', t, antallet, pris, naa],
                        ]);
                } else if (q < 0.93) m.hall([], 0, (id) => ['hallhent', id]);
                else if (q < 0.945) {
                    const mitt = hallen().bud.find((o) => o.eier === m.id);
                    if (mitt) m.ut.push(['hallslett', mitt.id]);
                } else if (q < 0.96) m.lagre();
                else if (q < 0.985) {
                    m.brudd(r() < 0.6);
                    brudd++;
                } else if (q < 0.99) {
                    const t = new Tjener(L, klokke);
                    for (const o of begge) {
                        o.brudd(false);
                        o.t = t;
                    }
                }
            }
            for (const m of begge) if (!m.paa) m.koble(r() < 0.5);
            alt();
            for (const m of begge) if (m.sp.bytte) m.ut.push(['utfall', m.sp.bytte.id]);
            alt();
            const h = hallen(),
                kasser = Object.values(h.kasser);
            handler += kasser.length;
            for (const m of begge) expect(m.sp.bytte, `frø ${fro}`).toBeUndefined();
            for (const t of VARER)
                expect(
                    eier(a.sp, t) +
                        eier(b.sp, t) +
                        h.bud.reduce((x, o) => x + (o.slag === 'selg' && o.t === t ? o.n : 0), 0) +
                        kasser.reduce((x, k) => x + (k.varer.find((p) => p.t === t)?.n ?? 0), 0),
                    `frø ${fro} ${t}`
                ).toBe(40);
            expect(
                a.sp.penger +
                    b.sp.penger +
                    h.bud.reduce((x, o) => x + (o.slag === 'kjop' ? o.n * o.pris : 0), 0) +
                    kasser.reduce((x, k) => x + k.penger, 0),
                `frø ${fro} penger`
            ).toBe(120);
        }
        expect(brudd).toBeGreaterThan(300);
        expect(handler).toBeGreaterThan(60);
    });
});
