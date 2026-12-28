import { readFileSync, readdirSync } from 'node:fs';
const N = +process.argv[2],
    S = +(process.argv[3] ?? 12),
    klynge = process.argv[4] === 'klynge' ? 1 : 0,
    v = `v${N}${klynge}${Date.now()}`;
const P = 8799;
const cpu = () => {
    let s = 0;
    for (const d of readdirSync('/proc'))
        if (/^\d+$/.test(d))
            try {
                if (readFileSync(`/proc/${d}/comm`, 'utf8').trim().startsWith('workerd')) {
                    const f = readFileSync(`/proc/${d}/stat`, 'utf8').split(') ')[1].split(' ');
                    s += +f[11] + +f[12];
                }
            } catch {}
    return s / 100;
};
const bots = await Promise.all(
    Array.from(
        { length: N },
        () =>
            new Promise((ok, nei) => {
                const w = new WebSocket(`ws://127.0.0.1:${P}/?v=${v}&klynge=${klynge}`);
                w.binaryType = 'arraybuffer';
                const b = {
                    w,
                    bytes: 0,
                    pk: 0,
                    gap: [],
                    sist: 0,
                    rtt: [],
                    vent: new Map(),
                    n: 0,
                    ok: 0,
                    nei: 0,
                };
                w.addEventListener('error', nei);
                w.addEventListener('message', ({ data: d }) => {
                    const bin = typeof d !== 'string';
                    const t = performance.now();
                    if (bin) {
                        b.bytes += d.byteLength;
                        b.pk++;
                        if (b.sist) b.gap.push(t - b.sist);
                        b.sist = t;
                        return;
                    }
                    const m = JSON.parse(d);
                    if (m.t === 'hei') {
                        b.id = m.id;
                        ok(b);
                    }
                    if (b.vent.has(m.n)) {
                        b.rtt.push(t - b.vent.get(m.n));
                        b.vent.delete(m.n);
                        if (m.t === 'svar') m.ok ? b.ok++ : b.nei++;
                    }
                });
            })
    )
);
const styr = (b) => {
    const a = Math.random() * 6.28;
    b.w.send(new Int8Array([Math.cos(a) * 127, Math.sin(a) * 127, Math.random() < 0.5 ? 1 : 0]));
};
const spor = (b, m) => {
    m.n = ++b.n;
    b.vent.set(m.n, performance.now());
    b.w.send(JSON.stringify(m));
};
const t1 = setInterval(() => bots.forEach(styr), 250),
    t2 = setInterval(() => bots.forEach((b) => spor(b, { t: 'ping' })), 1000);
const t3 = setInterval(
    () =>
        bots.forEach((b) => {
            if (Math.random() < 0.3)
                spor(
                    b,
                    Math.random() < 0.5
                        ? {
                              t: 'selg',
                              vare: 'jern',
                              antall: 1 + ((Math.random() * 3) | 0),
                              pris: 5 + ((Math.random() * 20) | 0),
                          }
                        : { t: 'kjop' }
                );
        }),
    500
);
await new Promise((r) => setTimeout(r, 2000));
bots.forEach((b) => {
    b.bytes = 0;
    b.pk = 0;
    b.gap = [];
    b.rtt = [];
});
const c0 = cpu(),
    t0 = performance.now();
await new Promise((r) => setTimeout(r, S * 1000));
const c1 = cpu(),
    dt = (performance.now() - t0) / 1000;
[t1, t2, t3].forEach(clearInterval);
const q = (a, p) => a.sort((x, y) => x - y)[Math.floor(a.length * p)] ?? 0;
const alt = (k) => bots.flatMap((b) => b[k]);
await new Promise((r) => setTimeout(r, 300));
const tall = await (await fetch(`http://127.0.0.1:${P}/tall?v=${v}`)).json();
console.log(
    JSON.stringify({
        spillere: N,
        klynge,
        kBsNed: +(alt('bytes').reduce((a, b) => a + b, 0) / N / dt / 1024).toFixed(2),
        pakkerPrSek: +(alt('pk').reduce((a, b) => a + b, 0) / N / dt).toFixed(1),
        cpuProsent: +(((c1 - c0) / dt) * 100).toFixed(1),
        msPrTikk: +(((c1 - c0) / dt / 10) * 1000).toFixed(2),
        gapP50: +q(alt('gap'), 0.5).toFixed(0),
        gapP99: +q(alt('gap'), 0.99).toFixed(0),
        svarP50: +q(alt('rtt'), 0.5).toFixed(1),
        svarP99: +q(alt('rtt'), 0.99).toFixed(1),
        handler: bots.reduce((a, b) => a + b.ok, 0),
        avvist: bots.reduce((a, b) => a + b.nei, 0),
        sum: tall.sum.map((r) => `${r.vare}:${r.n}`).join(' '),
        skalVaere: `jern:${N * 20} vadmel:${N * 100}`,
    })
);
bots.forEach((b) => b.w.close());
process.exit(0);
