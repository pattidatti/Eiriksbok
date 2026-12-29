import { DurableObject } from 'cloudflare:workers';
// Riket - ett Durable Object er hele verdenen. Laget for å holde seg innenfor gratisnivået til Cloudflare.
//
//   Meldinger  Klienten sender når eleven snur eller gjør noe, og aldri mer enn 2 pakker i sekundet. 20 pakker inn teller som 1 forespørsel.
//   Lagring    Verden bor i minnet. Bare det som er endret, skrives, i én samlet transaksjon. Er det mange inne, går det lenger mellom hver gang.
//   Driftstid  Er det ingen der, lagrer verden og sovner. Når noen kommer tilbake, regner den ut hva som har skjedd.
//   Vakt       Tjeneren teller sitt eget forbruk, og stenger pent før Cloudflare gjør det brått.
export const DOGN = { foresporsler: 100_000, rader: 100_000, gbSek: 13_000 }; // gratisnivået per døgn
const TAKT = 200,
    SYN = 34,
    MAKS_FART = 11,
    BORTE = 120,
    PLASSER = 150;
const PRIS = {
    hus: { ved: 5 },
    aker: { ved: 3 },
    smie: { ved: 6, stein: 4 },
    torg: { ved: 8, stein: 4 },
    tarn: { ved: 4, stein: 8 },
};
const R = 11,
    midt = (q, r) => [R * 1.7320508 * (q + r / 2), R * 1.5 * r];
export function hex(x, z) {
    const q = (0.57735027 * x - z / 3) / R,
        r = (0.66666667 * z) / R,
        s = -q - r;
    let a = Math.round(q),
        b = Math.round(r);
    const c = Math.round(s),
        dq = Math.abs(a - q),
        dr = Math.abs(b - r),
        ds = Math.abs(c - s);
    if (dq > dr && dq > ds) a = -b - c;
    else if (dr > ds) b = -a - c;
    return [a, b];
}
const NABO = [
        [1, 0],
        [0, 1],
        [-1, 1],
        [-1, 0],
        [0, -1],
        [1, -1],
    ],
    nr = (q, r) => (q + 5000) * 10000 + r + 5000; // heltall som nøkkel: da slipper vi en egen indeks, som ville kostet en ekstra rad per lagring

export class Riket extends DurableObject {
    constructor(ctx, env) {
        super(ctx, env);
        this.sql = ctx.storage.sql;
        this.lastet = Date.now();
        this.n = { inn: 0, tilkoblinger: 0, rader: 0, sek: 0 };
        this.maalt = { ut: 0, bytes: 0, lagringer: 0 };
        this.kjor('CREATE TABLE IF NOT EXISTS spiller(id INTEGER PRIMARY KEY, d TEXT) ');
        this.kjor('CREATE TABLE IF NOT EXISTS teig(id INTEGER PRIMARY KEY, d TEXT)');
        this.kjor('CREATE TABLE IF NOT EXISTS verden(id INTEGER PRIMARY KEY, d TEXT)');
        this.spillere = new Map();
        this.teiger = new Map();
        for (const { id, d } of this.sql.exec('SELECT * FROM spiller'))
            this.spillere.set(id, JSON.parse(d));
        for (const { id, d } of this.sql.exec('SELECT * FROM teig'))
            this.teiger.set(id, JSON.parse(d));
        const v = this.sql.exec('SELECT d FROM verden WHERE id=1').toArray()[0];
        this.v = v ? JSON.parse(v.d) : { neste: 1, kasse: 0, ring: 0, dag: '', brukt: null };
        this.nyDag();
        this.inne = new Map();
        this.skitne = { s: new Set(), t: new Set() };
        this.sidenLagring = 0;
    }
    kjor(q, ...a) {
        const c = this.sql.exec(q, ...a);
        c.toArray();
        this.n.rader += c.rowsWritten;
        return c;
    }
    nyDag() {
        const d = new Date().toISOString().slice(0, 10);
        if (this.v.dag !== d) {
            this.v.dag = d;
            this.v.brukt = { inn: 0, tilkoblinger: 0, rader: 0, sek: 0 };
        }
    }
    /** Hvor stor del av døgnkvoten er brukt? Den høyeste av de tre bestemmer. */
    brukt() {
        const b = this.v.brukt,
            n = this.n;
        return (
            Math.max(
                ((b.inn + n.inn) / 20 + b.tilkoblinger + n.tilkoblinger) / DOGN.foresporsler,
                (b.rader + n.rader) / DOGN.rader,
                ((b.sek + n.sek) * 0.128) / DOGN.gbSek
            ) * (this.tak ?? 1)
        );
    }

    async fetch(req) {
        const u = new URL(req.url);
        if (u.pathname === '/tall') return Response.json(this.tall());
        if (u.pathname === '/tak') {
            this.tak = +u.searchParams.get('x');
            return Response.json({ brukt: this.brukt() });
        } // bare for testen
        if (this.brukt() > 0.9) return Response.json({ t: 'hviler' }, { status: 503 });
        if (this.inne.size >= PLASSER) return Response.json({ t: 'fullt' }, { status: 503 });
        const samlet = u.searchParams.has('samlet'); // bare for testen: alle på samme torg
        const [klient, ws] = Object.values(new WebSocketPair());
        ws.binaryType = 'arraybuffer';
        ws.accept();
        this.n.tilkoblinger++;
        const id = +u.searchParams.get('id') || 0;
        let s = this.spillere.get(id);
        if (!s) s = this.nySpiller();
        else this.taIgjen(s);
        this.inne.get(s.id)?.ws.close(4000, 'åpnet et annet sted');
        const t = this.teiger.get(s.hjem),
            j = {
                s,
                ws,
                x: samlet ? Math.random() * 30 : t.x,
                z: samlet ? Math.random() * 30 : t.z + 5,
                slag: 0,
                ret: 32,
                sett: new Map(),
                sist: Date.now(),
                pakker: 0,
                vindu: 0,
            };
        this.inne.set(s.id, j);
        ws.addEventListener('message', (e) => this.inn(j, e.data));
        const bort = () => {
            if (this.inne.get(s.id) === j) {
                this.inne.delete(s.id);
                s.sist = Date.now();
                this.skitne.s.add(s.id);
            }
        };
        ws.addEventListener('close', bort);
        ws.addEventListener('error', bort);
        this.lokke ??= setInterval(() => this.steg(), TAKT);
        ws.send(
            JSON.stringify({
                t: 'hei',
                id: s.id,
                x: j.x,
                z: j.z,
                meg: s,
                teiger: this.naerTeiger(j.x, j.z),
                takt: this.rolig ? 1000 : 500,
            })
        );
        return new Response(null, { status: 101, webSocket: klient });
    }
    /** Nye får en teig i kanten av det som er bygd. Slik vokser kartet utover og blir aldri fullt. */
    nySpiller() {
        const id = this.v.neste++;
        for (let ring = this.v.ring; ; ring++)
            for (const [q, r] of ringen(ring)) {
                if (
                    this.teiger.has(nr(q, r)) ||
                    NABO.some(([a, b]) => this.teiger.has(nr(q + a, r + b))) ||
                    !erLand(q, r)
                )
                    continue;
                const fri = [...Array(37)].every((_, i) => {
                    const a = (i % 7) - 3,
                        b = ((i / 7) | 0) - 3;
                    return Math.abs(a + b) > 2 || !this.teiger.get(nr(q + a, r + b))?.hjem;
                });
                if (!fri) continue;
                this.v.ring = ring;
                const [x, z] = midt(q, r),
                    k = nr(q, r),
                    s = {
                        id,
                        hjem: k,
                        teiger: 1,
                        folk: 0,
                        tittel: 0,
                        herre: 0,
                        foelger: 0,
                        v: { ved: 100, stein: 40, mat: 10, gull: 100 },
                        sist: Date.now(),
                    };
                this.teiger.set(k, { q, r, x, z, eier: id, hjem: 1, trer: 7, bygg: [] });
                this.spillere.set(id, s);
                this.skitne.s.add(id);
                this.skitne.t.add(k);
                return s;
            }
    }
    /** Ingen regner på et rike som ingen ser på. Det tas igjen når eieren kommer tilbake, med tak på 8 timer. */
    taIgjen(s) {
        const t = Math.min(8 * 3600, (Date.now() - s.sist) / 1000);
        s.v.mat = Math.max(0, Math.min(200, s.v.mat + t * 0.004 * s.folk));
        s.sist = Date.now();
    }
    naerTeiger(x, z) {
        const [q, r] = hex(x, z),
            l = [];
        for (let a = -4; a <= 4; a++)
            for (let b = -4; b <= 4; b++) {
                const t = this.teiger.get(nr(q + a, r + b));
                if (t) l.push(t);
            }
        return l;
    }

    /* Én pakke = liste av ting eleven har gjort siden sist: ['g', x, z, retning] gikk hit og går videre den veien (0-31, eller 32 = står), ['h'] hogg, ['b', type, x, z] bygg, ['f'] flagg, ['k'] kjøp teig, ['o', id, vare, n, gull] handel */
    inn(j, d) {
        this.n.inn++;
        const naa = Date.now();
        if (naa - j.vindu > 5000) {
            j.vindu = naa;
            j.pakker = 0;
        }
        if (++j.pakker > 20) return j.ws.close(4001, 'for mange pakker');
        let l;
        try {
            l = JSON.parse(d);
        } catch {
            return;
        }
        if (!Array.isArray(l) || l.length > 24) return;
        const dt = Math.min(3, (naa - j.sist) / 1000 + 0.25);
        let igjen = MAKS_FART * dt;
        j.sist = naa;
        const s = j.s,
            v = s.v,
            svar = [];
        for (const [k, a, b, c, e] of l) {
            if (k === 'g') {
                const l2 = Math.hypot(a - j.x, b - j.z);
                if (!(l2 <= igjen)) {
                    svar.push(['tilbake', j.x, j.z]);
                    continue;
                }
                igjen -= l2;
                j.x = a;
                j.z = b;
                j.ret = c >= 0 && c < 32 ? c | 0 : 32;
                continue;
            }
            const [q, r] = hex(j.x, j.z),
                n = nr(q, r),
                t = this.teiger.get(n);
            let ok = false;
            if (k === 'h') {
                j.slag = 3;
                const q2 = t ?? (erLand(q, r) ? this.vekk(q, r) : null);
                if (q2 && q2.trer > 0 && (q2.hogg = (q2.hogg ?? 0) + 1) >= 4) {
                    q2.hogg = 0;
                    q2.trer--;
                    v.ved += 3;
                    this.skitne.t.add(n);
                    this.skitne.s.add(s.id);
                    ok = true;
                } else continue;
            } else if (
                k === 'b' &&
                PRIS[a] &&
                t?.eier === s.id &&
                t.bygg.length < 8 &&
                !t.bygg.some((o) => Math.hypot(o[1] - b, o[2] - c) < 3) &&
                betal(v, PRIS[a])
            ) {
                t.bygg.push([a, Math.round(b * 2) / 2, Math.round(c * 2) / 2]);
                if (a === 'hus') s.folk += 3;
                this.endret(n, s);
                ok = true;
            } else if (
                k === 'f' &&
                !t?.eier &&
                erLand(q, r) &&
                NABO.some(([x, y]) => this.teiger.get(nr(q + x, r + y))?.eier === s.id)
            ) {
                const p = { gull: 4 + 2 * s.teiger };
                if (betal(v, p)) {
                    this.v.kasse += p.gull;
                    (t ?? this.vekk(q, r)).eier = s.id;
                    s.teiger++;
                    this.endret(n, s);
                    ok = true;
                }
            } else if (k === 'k' && t?.eier && t.eier !== s.id && !t.hjem && !t.bygg.length) {
                const p = 14 + 2 * s.teiger,
                    o = this.spillere.get(t.eier);
                if (o && betal(v, { gull: p })) {
                    o.v.gull += p;
                    o.teiger--;
                    t.eier = s.id;
                    s.teiger++;
                    this.endret(n, s, o);
                    ok = true;
                }
            } else if (k === 'o') {
                const o = this.inne.get(a),
                    n2 = c | 0,
                    g = e | 0;
                if (
                    o &&
                    o !== j &&
                    b in v &&
                    b !== 'gull' &&
                    n2 > 0 &&
                    g >= 0 &&
                    Math.hypot(o.x - j.x, o.z - j.z) < 8 &&
                    v[b] >= n2 &&
                    o.s.v.gull >= g
                ) {
                    v[b] -= n2;
                    o.s.v[b] += n2;
                    o.s.v.gull -= g;
                    v.gull += g;
                    this.skitne.s.add(s.id).add(o.s.id);
                    ok = true;
                }
            }
            svar.push([k, ok]);
        }
        if (svar.length) this.send(j, JSON.stringify({ t: 'svar', svar, v }));
    }
    vekk(q, r) {
        const [x, z] = midt(q, r),
            t = { q, r, x, z, eier: 0, trer: 8, bygg: [] };
        this.teiger.set(nr(q, r), t);
        return t;
    }
    endret(n, ...sp) {
        this.skitne.t.add(n);
        for (const s of sp) this.skitne.s.add(s.id);
        (this.nytt ??= new Set()).add(n);
    }
    send(j, d) {
        try {
            j.ws.send(d);
            this.maalt.ut++;
            this.maalt.bytes += typeof d === 'string' ? d.length : d.byteLength;
        } catch {
            /* borte */
        }
    }

    steg() {
        const sek = TAKT / 1000;
        this.n.sek += sek;
        const naa = Date.now();
        this.nyDag();
        if (++this.tikk % 5 === 0 || !this.tikk) {
            this.tikk ||= 1;
            const b = this.brukt();
            for (const j of this.inne.values())
                if (naa - j.sist > BORTE * 1000) j.ws.close(4002, 'borte');
            const rolig = b > 0.7;
            if (rolig !== !!this.rolig) {
                this.rolig = rolig;
                for (const j of this.inne.values())
                    this.send(j, JSON.stringify({ t: 'takt', takt: rolig ? 1000 : 500 }));
            }
            if (b > 0.97) {
                this.lagre();
                for (const j of this.inne.values()) j.ws.close(4003, 'riket hviler til i morgen');
            }
        }
        const ruter = new Map(),
            K = (x, z) => Math.floor(x / SYN) * 4096 + Math.floor(z / SYN);
        for (const j of this.inne.values()) {
            const k = K(j.x, j.z);
            if (!ruter.has(k)) ruter.set(k, []);
            ruter.get(k).push(j);
        }
        for (const j of this.inne.values()) {
            const ny = [],
                naer = new Set(),
                a = Math.floor(j.x / SYN),
                b = Math.floor(j.z / SYN);
            for (let p = -1; p <= 1; p++)
                for (let q = -1; q <= 1; q++)
                    for (const o of ruter.get((a + p) * 4096 + b + q) ?? []) {
                        if (o === j) continue;
                        naer.add(o.s.id);
                        const x = Math.round(o.x * 20),
                            z = Math.round(o.z * 20),
                            m = (o.slag ? 64 : 0) + o.ret,
                            h = x * 1e8 + z * 1000 + m;
                        if (j.sett.get(o.s.id) !== h) {
                            j.sett.set(o.s.id, h);
                            ny.push(o.s.id, x, z, m);
                        }
                    }
            const bort = [];
            for (const id of j.sett.keys())
                if (!naer.has(id)) {
                    bort.push(id);
                    j.sett.delete(id);
                }
            if (ny.length || bort.length) {
                const v = new DataView(new ArrayBuffer(1 + (ny.length / 4) * 9 + bort.length * 4));
                v.setUint8(0, ny.length / 4);
                let o = 1;
                for (let i = 0; i < ny.length; i += 4) {
                    v.setUint32(o, ny[i]);
                    v.setInt16(o + 4, ny[i + 1]);
                    v.setInt16(o + 6, ny[i + 2]);
                    v.setUint8(o + 8, ny[i + 3]);
                    o += 9;
                }
                for (const id of bort) {
                    v.setUint32(o, id);
                    o += 4;
                }
                this.send(j, v.buffer);
            }
        }
        for (const j of this.inne.values()) if (j.slag) j.slag--;
        if (this.nytt) {
            for (const n of this.nytt) {
                const t = this.teiger.get(n),
                    d = JSON.stringify({ t: 'teig', n, d: t });
                for (const j of this.inne.values())
                    if (Math.hypot(j.x - t.x, j.z - t.z) < 90) this.send(j, d);
            }
            this.nytt = null;
        }
        this.sidenLagring += sek;
        if (this.sidenLagring >= this.lagreHvert()) this.lagre();
        if (!this.inne.size) {
            this.lagre();
            clearInterval(this.lokke);
            this.lokke = null;
        }
    }
    tikk = 0;
    /** Fordel radene som er igjen på resten av døgnet: få inne = lagre ofte, mange inne = sjeldnere. Mellom 15 sekunder og 2 minutter. */
    lagreHvert() {
        const igjen = DOGN.rader * 0.9 - this.v.brukt.rader - this.n.rader,
            sek = 86400 - ((Date.now() / 1000) % 86400),
            rad = this.skitne.s.size + this.skitne.t.size + 1;
        return Math.min(120, Math.max(15, rad / Math.max(0.01, igjen / Math.max(sek, 14 * 3600))));
    }
    /** Alt som er endret lagres samlet. Dør tjeneren, er verden høyst to minutter gammel, men aldri halvferdig. */
    lagre() {
        const { s, t } = this.skitne;
        this.sidenLagring = 0;
        this.maalt.lagringer++;
        this.ctx.storage.transactionSync(() => {
            for (const id of s)
                this.kjor(
                    'INSERT INTO spiller VALUES(?,?) ON CONFLICT(id) DO UPDATE SET d=excluded.d',
                    id,
                    JSON.stringify(this.spillere.get(id))
                );
            for (const id of t)
                this.kjor(
                    'INSERT INTO teig VALUES(?,?) ON CONFLICT(id) DO UPDATE SET d=excluded.d',
                    id,
                    JSON.stringify(this.teiger.get(id))
                );
            const b = this.v.brukt,
                n = this.n;
            b.inn += n.inn;
            b.tilkoblinger += n.tilkoblinger;
            b.rader += n.rader + 1;
            b.sek += n.sek;
            this.kjor(
                'INSERT INTO verden VALUES(1,?) ON CONFLICT(id) DO UPDATE SET d=excluded.d',
                JSON.stringify(this.v)
            );
        });
        this.n = { inn: 0, tilkoblinger: 0, rader: 0, sek: 0 };
        s.clear();
        t.clear();
    }
    tall() {
        const sum = (k) => [...this.spillere.values()].reduce((a, s) => a + s.v[k], 0),
            b = this.v.brukt,
            n = this.n;
        return {
            inne: this.inne.size,
            spillere: this.spillere.size,
            teiger: this.teiger.size,
            bygg: [...this.teiger.values()].reduce((a, t) => a + t.bygg.length, 0),
            inn: b.inn + n.inn,
            tilkoblinger: b.tilkoblinger + n.tilkoblinger,
            rader: b.rader + n.rader,
            sek: b.sek + n.sek,
            ...this.maalt,
            gull: sum('gull') + this.v.kasse,
            stein: sum('stein'),
            brukt: this.brukt(),
            byteLagret: this.sql.databaseSize,
            oppe: Date.now() - this.lastet,
            eiere: [...this.spillere.values()].every(
                (s) => [...this.teiger.values()].filter((t) => t.eier === s.id).length === s.teiger
            ),
        };
    }
}
const betal = (v, p) => {
    for (const k in p) if (v[k] < p[k]) return false;
    for (const k in p) v[k] -= p[k];
    return true;
};
function* ringen(n) {
    if (!n) return yield [0, 0];
    let q = -n,
        r = n;
    for (const [a, b] of [
        [1, 0],
        [1, -1],
        [0, -1],
        [-1, 0],
        [-1, 1],
        [0, 1],
    ])
        for (let i = 0; i < n; i++) {
            yield [q, r];
            q += a;
            r += b;
        }
}
const erLand = (q, r) => {
    const h = Math.sin(q * 12.9898 + r * 78.233) * 43758.5453;
    return h - Math.floor(h) > 0.16;
}; // erstattes av det ekte terrenget
export default {
    fetch(req, env) {
        const u = new URL(req.url);
        return env.RIKET.getByName(u.searchParams.get('v') ?? 'riket').fetch(req);
    },
};
