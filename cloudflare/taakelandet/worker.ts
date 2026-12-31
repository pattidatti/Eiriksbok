// Skallet rundt tjeneren til Tåkelandet: nettet, lagringen og vakten som holder oss på gratisnivået.
// Reglene og verden ligger i src/features/taakelandet/nett/tjener.ts, og er de samme som i spillet.

import { DurableObject } from 'cloudflare:workers';
import type { Inn, Ut } from '../../src/features/taakelandet/nett/pakker';
import { Tjener } from '../../src/features/taakelandet/nett/tjener';

type Miljo = {
    VERDEN: DurableObjectNamespace<Taakelandet>;
    SIDER: string;
    PROVE?: string;
    CHAT?: string;
};
/** Gratisnivået per døgn. Tjue pakker inn teller som én forespørsel. */
const DOGN = { foresporsler: 100_000, rader: 100_000, gbSek: 13_000 },
    TAKT = 125,
    PLASSER = 150,
    /** Så mange helt nye elever på én dag. Stopper den som vil fylle verden med tull. */
    NYE = 400,
    /** Uten en lyd så lenge er eleven gått. */
    BORTE = 240_000;
type Forbruk = {
    dag: string;
    inn: number;
    koblet: number;
    rader: number;
    sek: number;
    nye: number;
};
const nytt = (dag: string): Forbruk => ({ dag, inn: 0, koblet: 0, rader: 0, sek: 0, nye: 0 });
const idag = () => new Date().toISOString().slice(0, 10);

export class Taakelandet extends DurableObject<Miljo> {
    private sql: SqlStorage;
    private t: Tjener;
    private brukt: Forbruk;
    private inne = new Map<number, { ws: WebSocket; sist: number; vindu: number; n: number }>();
    private lokke: ReturnType<typeof setInterval> | null = null;
    private tikk = 0;
    private ut = 0;
    /** Bare i prøver: later som mer er brukt. */
    private ganger = 1;

    constructor(ctx: DurableObjectState, env: Miljo) {
        super(ctx, env);
        this.sql = ctx.storage.sql;
        this.brukt = nytt(idag());
        for (const n of ['spiller', 'teig', 'teigfor', 'verden', 'hall', 'forbruk'])
            this.kjor(`CREATE TABLE IF NOT EXISTS ${n}(id INTEGER PRIMARY KEY, d TEXT)`);
        const les = (n: string, id: number) =>
            (this.sql.exec(`SELECT d FROM ${n} WHERE id=?`, id).toArray()[0]?.d as string) ?? null;
        const f = les('forbruk', 1);
        if (f) this.brukt = JSON.parse(f);
        this.t = new Tjener({
            spiller: (id) => les('spiller', id),
            teiger: () =>
                this.sql.exec('SELECT id, d FROM teig').toArray() as { id: number; d: string }[],
            verden: () => les('verden', 1),
            hall: () => les('hall', 1),
            skriv: (l) =>
                ctx.storage.transactionSync(() => {
                    for (const r of l) this.legg(r.tabell, r.id, r.d);
                    this.legg('forbruk', 1, JSON.stringify(this.brukt));
                }),
        });
        this.t.chat = env.CHAT !== 'av';
    }
    private legg(tabell: string, id: number, d: string) {
        this.kjor(
            `INSERT INTO ${tabell} VALUES(?,?) ON CONFLICT(id) DO UPDATE SET d=excluded.d`,
            id,
            d
        );
    }
    private kjor(q: string, ...a: unknown[]) {
        const c = this.sql.exec(q, ...a);
        c.toArray();
        this.brukt.rader += c.rowsWritten;
    }
    /** Hvor stor del av dagens kvote som er brukt. Den høyeste av de tre bestemmer. */
    private andel() {
        if (this.brukt.dag !== idag()) this.brukt = nytt(idag());
        const b = this.brukt;
        return (
            Math.max(
                (b.inn / 20 + b.koblet) / DOGN.foresporsler,
                b.rader / DOGN.rader,
                (b.sek * 0.128) / DOGN.gbSek
            ) * this.ganger
        );
    }

    async fetch(req: Request) {
        const u = new URL(req.url);
        if (this.env.PROVE && u.pathname === '/tall') {
            this.ganger = +(u.searchParams.get('ganger') ?? this.ganger);
            return Response.json({
                ...this.brukt,
                andel: this.andel(),
                inne: this.inne.size,
                ut: this.ut,
                byte: this.sql.databaseSize,
            });
        }
        const [klient, ws] = Object.values(new WebSocketPair());
        ws.accept();
        const svar = () => new Response(null, { status: 101, webSocket: klient }),
            nei = (l: Ut[]) => {
                ws.send(JSON.stringify(l));
                ws.close(4003, 'ikke nå');
                return svar();
            };
        this.brukt.koblet++;
        if (this.andel() > 0.9) return nei([['hviler']]);
        const id = await nummer(u.searchParams.get('n') ?? '');
        if (!this.inne.has(id) && this.inne.size >= PLASSER)
            return nei([['nei', 'Det er fullt i verden akkurat nå.']]);
        const kjent = this.sql.exec('SELECT 1 FROM spiller WHERE id=?', id).toArray().length;
        if (!kjent && ++this.brukt.nye > NYE)
            return nei([['nei', 'Det er mange nye i dag. Prøv igjen i morgen.']]);
        this.inne.get(id)?.ws.close(4002, 'åpnet et annet sted');
        const j = { ws, sist: Date.now(), vindu: 0, n: 0 };
        this.inne.set(id, j);
        ws.addEventListener('message', (e) => {
            this.brukt.inn++;
            const naa = Date.now();
            j.sist = naa;
            if (naa - j.vindu > 5000) {
                j.vindu = naa;
                j.n = 0;
            }
            if (++j.n > 40) return ws.close(4001, 'for mange pakker');
            if (typeof e.data !== 'string' || e.data.length > 40_000) return;
            let l: Inn[];
            try {
                l = JSON.parse(e.data);
            } catch {
                return;
            }
            if (this.inne.get(id) === j) this.t.inn(id, l);
        });
        const bort = () => {
            if (this.inne.get(id) !== j) return;
            this.inne.delete(id);
            this.t.gikk(id);
        };
        ws.addEventListener('close', bort);
        ws.addEventListener('error', bort);
        this.t.kom(id, (l) => {
            try {
                ws.send(JSON.stringify(l));
                this.ut++;
            } catch {
                bort();
            }
        });
        this.lokke ??= setInterval(() => this.steg(), TAKT);
        return svar();
    }
    private steg() {
        this.brukt.sek += TAKT / 1000;
        this.t.steg(TAKT / 1000);
        if (++this.tikk % 40) return;
        const a = this.andel(),
            naa = Date.now();
        for (const j of this.inne.values()) if (naa - j.sist > BORTE) j.ws.close(4004, 'borte');
        // Travel dag: litt lenger mellom pakkene. Nesten tomt: stopp pent før Cloudflare gjør det brått.
        this.t.settTakt(a > 0.8 ? 1 : a > 0.6 ? 0.7 : 0.4);
        if (a > 0.97) {
            this.t.hvil();
            for (const j of this.inne.values()) j.ws.close(4003, 'hviler');
        }
        if (!this.inne.size && this.lokke) {
            clearInterval(this.lokke);
            this.lokke = null;
        }
    }
}
/** Nøkkelen er hemmelig og lagres aldri. Tallet vi regner ut av den, er elevens plass i lageret. */
const nummer = async (n: string) => {
    const d = new DataView(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(n)));
    return d.getUint32(0) * 2 ** 20 + (d.getUint32(4) >>> 12);
};
/** Den ene verdenen. Alt om elevene ligger i EU, og Cloudflare flytter det ikke ut. Lokalt finnes ikke den låsen. */
const landet = (env: Miljo) =>
    (env.PROVE ? env.VERDEN : env.VERDEN.jurisdiction('eu')).getByName('landet');
export default {
    fetch(req, env) {
        const u = new URL(req.url),
            fra = req.headers.get('Origin') ?? '';
        if (req.headers.get('Upgrade') !== 'websocket') {
            if (env.PROVE && u.pathname === '/tall') return landet(env).fetch(req);
            return new Response('Tåkelandet', { status: 200 });
        }
        if (!env.PROVE && !env.SIDER.split(',').includes(fra))
            return new Response('Feil side', { status: 403 });
        if (!/^[\w-]{20,60}$/.test(u.searchParams.get('n') ?? ''))
            return new Response('Mangler nøkkel', { status: 400 });
        return landet(env).fetch(req);
    },
} satisfies ExportedHandler<Miljo>;
