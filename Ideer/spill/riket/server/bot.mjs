// Roboter som spiller mot tjeneren. node bot.mjs <antall> <sekunder> [port] [id-start]
// Hver robot går, hogger, bygger, setter flagg og handler, og hviler innimellom, omtrent som en elev.
import { readFileSync, readdirSync } from 'node:fs';
const N = +(process.argv[2] ?? 30),
    S = +(process.argv[3] ?? 30),
    P = process.argv[4] ?? 8798,
    V = process.env.V ?? 'riket',
    FRA = +(process.env.FRA ?? 0),
    base = `127.0.0.1:${P}`,
    vent = (ms) => new Promise((r) => setTimeout(r, ms));
const cpu = () => {
    let s = 0;
    for (const d of readdirSync('/proc'))
        if (/^\d+$/.test(d))
            try {
                if (readFileSync(`/proc/${d}/comm`, 'utf8').startsWith('workerd')) {
                    const f = readFileSync(`/proc/${d}/stat`, 'utf8').split(') ')[1].split(' ');
                    s += +f[11] + +f[12];
                }
            } catch {
                /* borte */
            }
    return s / 100;
};
const tall = async () => (await fetch(`http://${base}/tall?v=${V}`)).json(),
    PRIS = { hus: [5, 0], aker: [3, 0], smie: [6, 4], torg: [8, 4], tarn: [4, 8] };
function bot(i) {
    return new Promise((ok, nei) => {
        const w = new WebSocket(
            `ws://${base}/?v=${V}&id=${FRA ? FRA + i : 0}${process.env.SAMLET ? '&samlet' : ''}`
        );
        w.binaryType = 'arraybuffer';
        const b = { w, ko: [], sendt: 0, svar: 0, ja: 0, rtt: [], naer: new Map(), lukket: null };
        w.onerror = nei;
        w.onclose = (e) => (b.lukket = `${e.code} ${e.reason}`);
        w.onmessage = ({ data: d }) => {
            if (typeof d !== 'string') {
                const v = new DataView(d),
                    n = v.getUint8(0);
                let o = 1;
                for (let k = 0; k < n; k++, o += 9)
                    b.naer.set(v.getUint32(o), [v.getInt16(o + 4) / 20, v.getInt16(o + 6) / 20]);
                for (; o < d.byteLength; o += 4) b.naer.delete(v.getUint32(o));
                return;
            }
            const m = JSON.parse(d);
            if (m.t === 'hei') {
                Object.assign(b, {
                    id: m.id,
                    x: m.x,
                    z: m.z,
                    hx: m.x,
                    hz: m.z,
                    meg: m.meg,
                    takt: m.takt,
                    rute: 'gaa',
                    til: 0,
                });
                ok(b);
            }
            if (m.t === 'takt') b.takt = m.takt;
            if (m.t === 'svar') {
                if (b.vent) {
                    b.rtt.push(performance.now() - b.vent);
                    b.vent = 0;
                }
                b.svar += m.svar.length;
                b.ja += m.svar.filter((q) => q[1] === true).length;
                b.meg.v = m.v;
                for (const q of m.svar)
                    if (q[0] === 'tilbake') {
                        b.x = q[1];
                        b.z = q[2];
                        b.tilbake = (b.tilbake ?? 0) + 1;
                    }
            }
        };
    });
}
function lev(b, dt) {
    // 20 ganger i sekundet hos «eleven», sendes når den snur eller gjør noe, høyst 2 ganger i sekundet, ellers hvert halvannet sekund
    if (b.lukket) return;
    b.til -= dt;
    if (b.til <= 0) {
        const k = Math.random();
        b.rute = k < 0.55 ? 'gaa' : k < 0.8 ? 'hugg' : 'tenk';
        b.til = 1 + Math.random() * 4;
        const hjem = Math.hypot(b.x - b.hx, b.z - b.hz) > 16;
        b.a =
            hjem && Math.random() < 0.7 ? Math.atan2(b.hx - b.x, b.hz - b.z) : Math.random() * 6.28;
        b.slag = 0;
        if (b.rute === 'tenk') {
            const l = Object.keys(PRIS),
                t = l[(Math.random() * 5) | 0],
                r = Math.random(),
                n = [...b.naer].filter(([, p]) => Math.hypot(p[0] - b.x, p[1] - b.z) < 7)[0];
            b.ko.push(
                r < 0.35
                    ? ['b', t, b.x + 2, b.z]
                    : r < 0.6
                      ? ['f']
                      : r < 0.75
                        ? ['k']
                        : n
                          ? [
                                'o',
                                n[0],
                                'stein',
                                1 + ((Math.random() * 3) | 0),
                                (Math.random() * 6) | 0,
                            ]
                          : ['f']
            );
        }
    }
    if (b.rute === 'gaa') {
        b.x += Math.sin(b.a) * 5.6 * dt;
        b.z += Math.cos(b.a) * 5.6 * dt;
        b.flytt = true;
    }
    if (b.rute === 'hugg' && (b.slag -= dt) < 0) {
        b.slag = 0.55;
        b.ko.push(['h']);
    }
    b.klokke = (b.klokke ?? 0) + dt * 1000;
    if (
        (b.klokke >= b.takt &&
            (b.a !== b.sa || b.rute !== b.sr || b.ko.some((k) => k[0] !== 'h'))) ||
        (b.klokke >= 1500 && (b.flytt || b.ko.length))
    ) {
        const l = b.flytt
            ? [
                  [
                      'g',
                      +b.x.toFixed(1),
                      +b.z.toFixed(1),
                      b.rute === 'gaa'
                          ? Math.round((((b.a % 6.2832) + 6.2832) % 6.2832) * 5.0929) % 32
                          : 32,
                  ],
                  ...b.ko,
              ]
            : b.ko;
        b.w.send(JSON.stringify(l));
        if (!b.vent && b.ko.some((k) => k[0] !== 'h')) b.vent = performance.now();
        b.sendt++;
        b.klokke = 0;
        b.sa = b.a;
        b.sr = b.rute;
        b.flytt = false;
        b.ko = [];
    }
}
const boter = [];
for (let i = 0; i < N; i += 25)
    boter.push(
        ...(await Promise.all(Array.from({ length: Math.min(25, N - i) }, (_, k) => bot(i + k))))
    );
if (process.env.SAMLET)
    for (const b of boter) {
        b.hx = 15;
        b.hz = 15;
    }
let sist = performance.now();
const klokke = setInterval(() => {
    const t = performance.now(),
        dt = (t - sist) / 1000;
    sist = t;
    for (const b of boter) lev(b, dt);
}, 50);
await vent(1500);
const a = await tall(),
    c0 = cpu(),
    t0 = performance.now();
if (process.env.DREP) {
    await vent(S * 1000);
    const f = await tall();
    console.log(
        JSON.stringify({
            foer: {
                gull: f.gull,
                stein: f.stein,
                spillere: f.spillere,
                teiger: f.teiger,
                bygg: f.bygg,
                lagringer: f.lagringer,
            },
        })
    );
    process.exit(0);
}
await vent(S * 1000);
clearInterval(klokke);
const c1 = cpu(),
    e = await tall(),
    dt = (performance.now() - t0) / 1000,
    T = (N * dt) / 3600,
    rtt = boter.flatMap((b) => b.rtt).sort((x, y) => x - y),
    q = (p) => +(rtt[Math.floor(rtt.length * p)] ?? 0).toFixed(1),
    inn = e.inn - a.inn,
    rad = e.rader - a.rader,
    ptS = inn / 20 / T,
    ptR = rad / T;
console.log(
    JSON.stringify({
        spillere: N,
        sekunder: +dt.toFixed(0),
        pakkerInnPrElevSek: +(inn / N / dt).toFixed(2),
        kBsNedPrElev: +((e.bytes - a.bytes) / N / dt / 1024).toFixed(2),
        prosentAvEnKjerne: +(((c1 - c0) / dt) * 100).toFixed(1),
        svarMs: [q(0.5), q(0.99)],
        foresporslerPrElevtime: +ptS.toFixed(0),
        raderPrElevtime: +ptR.toFixed(0),
        elevtimerPrDoegn_foresporsler: Math.floor(100000 / ptS),
        elevtimerPrDoegn_rader: Math.floor(100000 / ptR),
        teiger: e.teiger,
        bygg: e.bygg,
        gull: e.gull,
        eiere: e.eiere,
        byteLagret: e.byteLagret,
        sendtTilbake: boter.reduce((s, b) => s + (b.tilbake ?? 0), 0),
        handlinger: [boter.reduce((s, b) => s + b.ja, 0), boter.reduce((s, b) => s + b.svar, 0)],
        lukket: [...new Set(boter.map((b) => b.lukket).filter(Boolean))],
        ider: [boter[0].id, boter[N - 1].id],
    })
);
for (const b of boter) b.w.close();
await vent(600);
process.exit(0);
