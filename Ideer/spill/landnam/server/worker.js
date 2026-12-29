import { DurableObject } from 'cloudflare:workers';
// Belastningstest: ett Durable Object = én verden. Serveren eier alt: posisjon, treff, penger, varer.
const TAKT = 100,
    KART = 2400,
    RUTE = 300,
    SYN = 1; // 10 ganger i sekundet, sender bare det som er nær
const MONSTRE = 120;
export class Verden extends DurableObject {
    constructor(ctx, env) {
        super(ctx, env);
        this.sp = new Map();
        this.ws = new Map();
        this.nr = 1;
        this.tikk = 0;
        this.ut = 0;
        this.maks = 0;
        this.mon = Array.from({ length: MONSTRE }, (_, i) => ({
            id: 60000 + i,
            x: Math.random() * KART,
            y: Math.random() * KART,
            hp: 60,
            mal: 0,
            cd: 0,
            dod: 0,
        }));
        ctx.storage.sql
            .exec(`CREATE TABLE IF NOT EXISTS sekk(sp INTEGER, vare TEXT, antall INTEGER NOT NULL CHECK(antall>=0), PRIMARY KEY(sp,vare));
      CREATE TABLE IF NOT EXISTS bod(id INTEGER PRIMARY KEY AUTOINCREMENT, selger INTEGER, vare TEXT, antall INTEGER, pris INTEGER);`);
    }
    async fetch(req) {
        const u = new URL(req.url);
        if (u.pathname === '/tall')
            return Response.json({
                spillere: this.sp.size,
                tikk: this.tikk,
                bytesUt: this.ut,
                sum: this.sum(),
            });
        const [klient, tjener] = Object.values(new WebSocketPair());
        tjener.binaryType = 'arraybuffer';
        tjener.accept();
        const id = this.nr++;
        const klynge = u.searchParams.get('klynge') === '1';
        const p = {
            id,
            x: klynge ? 1100 + Math.random() * 200 : Math.random() * KART,
            y: klynge ? 1100 + Math.random() * 200 : Math.random() * KART,
            vx: 0,
            vy: 0,
            hp: 100,
            slag: 0,
            sett: new Map(),
        };
        this.sp.set(id, p);
        this.ws.set(id, tjener);
        this.ctx.storage.sql.exec(
            `INSERT OR REPLACE INTO sekk VALUES(?, 'vadmel', 100),(?, 'jern', 20)`,
            id,
            id
        );
        tjener.addEventListener('message', (e) => this.inn(p, tjener, e.data));
        const bort = () => {
            this.sp.delete(id);
            this.ws.delete(id);
        };
        tjener.addEventListener('close', bort);
        tjener.addEventListener('error', bort);
        if (!this.lokke) this.lokke = setInterval(() => this.steg(), TAKT);
        tjener.send(JSON.stringify({ t: 'hei', id }));
        return new Response(null, { status: 101, webSocket: klient });
    }
    sum() {
        return this.ctx.storage.sql
            .exec(
                `SELECT vare, SUM(antall) n FROM (SELECT vare, antall FROM sekk UNION ALL SELECT vare, antall FROM bod) GROUP BY vare`
            )
            .toArray();
    }
    inn(p, ws, d) {
        if (typeof d !== 'string') {
            // styring: retning + slag i 3 byte
            const v = new DataView(d);
            const vx = v.getInt8(0) / 127,
                vy = v.getInt8(1) / 127,
                l = Math.hypot(vx, vy) || 1;
            p.vx = l > 1 ? vx / l : vx;
            p.vy = l > 1 ? vy / l : vy;
            p.slag = v.getUint8(2);
            return;
        }
        const m = JSON.parse(d);
        if (m.t === 'ping') return ws.send(JSON.stringify({ t: 'pong', n: m.n }));
        if (m.t === 'selg')
            return this.svar(ws, m, () => {
                this.ta(p.id, m.vare, m.antall);
                this.ctx.storage.sql.exec(
                    'INSERT INTO bod(selger,vare,antall,pris) VALUES(?,?,?,?)',
                    p.id,
                    m.vare,
                    m.antall,
                    m.pris
                );
            });
        if (m.t === 'kjop')
            return this.svar(ws, m, () => {
                // alt eller ingenting
                const b = this.ctx.storage.sql
                    .exec('SELECT * FROM bod ORDER BY pris, id LIMIT 1')
                    .toArray()[0];
                if (!b) throw new Error('tomt');
                this.ta(p.id, 'vadmel', b.pris * b.antall);
                this.gi(b.selger, 'vadmel', b.pris * b.antall);
                this.gi(p.id, b.vare, b.antall);
                this.ctx.storage.sql.exec('DELETE FROM bod WHERE id=?', b.id);
            });
    }
    ta(sp, vare, n) {
        this.ctx.storage.sql.exec(
            'UPDATE sekk SET antall=antall-? WHERE sp=? AND vare=?',
            n,
            sp,
            vare
        );
    }
    gi(sp, vare, n) {
        this.ctx.storage.sql.exec(
            'INSERT INTO sekk VALUES(?,?,?) ON CONFLICT(sp,vare) DO UPDATE SET antall=antall+excluded.antall',
            sp,
            vare,
            n
        );
    }
    svar(ws, m, f) {
        let ok = true;
        try {
            this.ctx.storage.transactionSync(f);
        } catch {
            ok = false;
        }
        ws.send(JSON.stringify({ t: 'svar', n: m.n, ok }));
    }
    steg() {
        this.tikk++;
        if (!this.sp.size) {
            clearInterval(this.lokke);
            this.lokke = null;
            return;
        }
        const ruter = new Map();
        const K = (x, y) => ((x / RUTE) | 0) * 100 + ((y / RUTE) | 0);
        const legg = (e) => {
            const k = K(e.x, e.y);
            let a = ruter.get(k);
            if (!a) ruter.set(k, (a = []));
            a.push(e);
        };
        for (const p of this.sp.values()) {
            p.x = Math.min(KART - 1, Math.max(0, p.x + p.vx * 14));
            p.y = Math.min(KART - 1, Math.max(0, p.y + p.vy * 14));
            legg(p);
        }
        const nær = (e, f) => {
            const cx = (e.x / RUTE) | 0,
                cy = (e.y / RUTE) | 0;
            for (let i = -SYN; i <= SYN; i++)
                for (let j = -SYN; j <= SYN; j++) {
                    const a = ruter.get((cx + i) * 100 + cy + j);
                    if (a) for (const o of a) f(o);
                }
        };
        for (const m of this.mon) {
            if (m.dod > 0) {
                if (--m.dod === 0) {
                    m.hp = 60;
                }
                continue;
            }
            let best = null,
                bd = 260 * 260;
            nær(m, (o) => {
                if (o.id >= 60000) return;
                const d = (o.x - m.x) ** 2 + (o.y - m.y) ** 2;
                if (d < bd) {
                    bd = d;
                    best = o;
                }
            });
            if (best) {
                const d = Math.sqrt(bd) || 1;
                if (d > 30) {
                    m.x += ((best.x - m.x) / d) * 8;
                    m.y += ((best.y - m.y) / d) * 8;
                } else if (m.cd-- <= 0) {
                    best.hp = Math.max(1, best.hp - 5);
                    m.cd = 12;
                }
            }
        }
        for (const m of this.mon) if (!m.dod) legg(m);
        for (const p of this.sp.values())
            if (p.slag)
                nær(p, (o) => {
                    if (o.id >= 60000 && !o.dod && (o.x - p.x) ** 2 + (o.y - p.y) ** 2 < 2500) {
                        o.hp -= 8;
                        if (o.hp <= 0) {
                            o.dod = 50;
                            this.gi(p.id, 'jern', 0);
                        }
                    }
                });
        for (const p of this.sp.values()) {
            // bare det som er nær, og bare det som er endret
            const ut = [];
            const sett = new Map();
            nær(p, (o) => {
                const s = ((Math.round(o.x) << 16) ^ Math.round(o.y)) * 128 + o.hp;
                sett.set(o.id, s);
                if (p.sett.get(o.id) !== s) ut.push(o);
            });
            const borte = [];
            for (const id of p.sett.keys()) if (!sett.has(id)) borte.push(id);
            p.sett = sett;
            if (!ut.length && !borte.length) continue;
            const b = new ArrayBuffer(4 + ut.length * 7 + borte.length * 2),
                v = new DataView(b);
            v.setUint16(0, ut.length);
            v.setUint16(2, borte.length);
            let i = 4;
            for (const o of ut) {
                v.setUint16(i, o.id);
                v.setUint16(i + 2, o.x);
                v.setUint16(i + 4, o.y);
                v.setUint8(i + 6, o.hp);
                i += 7;
            }
            for (const id of borte) {
                v.setUint16(i, id);
                i += 2;
            }
            const ws = this.ws.get(p.id);
            try {
                ws.send(b);
                this.ut += b.byteLength;
            } catch {}
        }
    }
}
export default {
    fetch(req, env) {
        const u = new URL(req.url);
        return env.VERDEN.get(env.VERDEN.idFromName(u.searchParams.get('v') ?? 'a')).fetch(req);
    },
};
