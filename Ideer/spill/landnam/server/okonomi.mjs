// Leketøysmodell av økonomien i «Landnåm». Spørsmål: holder den for 1, 5, 30 og 300 elever, kan en
// elev som kommer sent ta igjen de andre, og hva gjør sauene med skogen? Tallene er gjettet, forholdene testes.
const rng = (s) => () =>
    ((s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) | 0) >>> 0) / 2 ** 32;
function kjor({ N, uker = 6, sluk = true, lov = false, skip = true, sen = 0, fro = 1 }) {
    const R = rng(fro * 7919 + N);
    const dager = uker * 5;
    let skog = 1; // andel av skogen som står. Kartet skalerer med N
    const E = Array.from({ length: N }, (_, i) => ({
        i,
        start: i < N * sen ? Math.floor(dager * 0.6) : 0,
        penger: 10,
        ved: 0,
        jern: 0,
        mat: 5,
        okser: 0,
        slitt: 0,
        sau: 1,
        fag: ['skog', 'jern', 'mat'][i % 3],
        dyktig: 1,
        niva: 0,
        sultne: 0,
        lagd: 0,
    }));
    const G = { ved: 1, jern: 3, mat: 1.5 };
    const pris = { ...G };
    const lager = { ved: 0, jern: 0, mat: 0 };
    const historie = [];
    for (let d = 0; d < dager; d++) {
        const til = { ved: 0, jern: 0, mat: 0 },
            onske = { ved: 0, jern: 0, mat: 0 };
        let sau = 0,
            akt = 0;
        for (const e of E) {
            if (d < e.start) continue;
            akt++;
            const tid = 6 + R() * 8; // økter på ulik lengde
            const lag = { ved: 0, jern: 0, mat: 0 };
            const f = e.fag === 'skog' ? 'ved' : e.fag;
            const red = e.okser > 0 ? 1.4 : 0.8;
            const m = Math.pow(skog, 0.5);
            lag[f] =
                tid *
                e.dyktig *
                red *
                (f === 'ved' ? 1.2 * m : f === 'jern' ? 0.4 * (0.4 + 0.6 * m) : 0.8);
            e.dyktig = Math.min(2, e.dyktig + 0.04);
            e.niva += 1;
            e[f] += lag[f];
            if (e.okser > 0 && ++e.slitt > 5) {
                e.slitt = 0;
                e.okser--;
            }
            e.penger += e.sau * 0.8 * Math.min(1, skog + 0.25);
            sau += e.sau;
        } // vadmel fra egne sauer = pengene som lages
        // forbruk og handel: hver trenger mat 3, ved 3 per dag, og et redskap (jern 2 + ved 4) når det gamle er slitt
        const behov = { ved: 3, jern: 0, mat: 3 };
        for (const e of E) {
            if (d < e.start) continue;
            for (const v of ['ved', 'jern', 'mat']) {
                const vil = behov[v] + (e.okser < 1 ? (v === 'jern' ? 2 : v === 'ved' ? 4 : 0) : 0);
                const over = e[v] - vil;
                if (over > 0) til[v] += over;
                else onske[v] -= over;
                e['v' + v] = vil;
                e['o' + v] = over;
            }
        }
        for (const v of ['ved', 'jern', 'mat']) {
            const forhold = (onske[v] + 0.1) / (til[v] + 0.1);
            pris[v] = Math.max(
                skip ? G[v] * 0.5 : 0.01,
                Math.min(
                    skip ? G[v] * 2 : 1e9,
                    pris[v] * Math.min(1.25, Math.max(0.8, Math.pow(forhold, 0.3)))
                )
            );
            const solgtAndel = Math.min(1, onske[v] / (til[v] || 1)),
                kjoptAndel = Math.min(1, til[v] / (onske[v] || 1));
            for (const e of E) {
                if (d < e.start) continue;
                const o = e['o' + v];
                if (o > 0) {
                    let s = o * solgtAndel;
                    e[v] -= s;
                    e.penger += s * pris[v] * (sluk ? 0.92 : 1);
                    if (skip) {
                        const r = (e[v] - e['v' + v]) * 0.5;
                        if (r > 0) {
                            e[v] -= r;
                            e.penger += r * G[v] * 0.5;
                        }
                    }
                } else if (o < 0) {
                    let k = Math.min(-o * kjoptAndel, e.penger / pris[v]);
                    e[v] += k;
                    e.penger -= k * pris[v];
                    if (skip) {
                        const q = Math.min(-o - k, e.penger / (G[v] * 2));
                        if (q > 0) {
                            e[v] += q;
                            e.penger -= q * G[v] * 2;
                        }
                    }
                }
            }
        }
        for (const e of E) {
            if (d < e.start) continue;
            if (e.okser < 1 && e.jern >= 1.99 && e.ved >= 6.99) {
                e.jern -= 2;
                e.ved -= 4;
                e.okser++;
                e.lagd++;
            }
            const mett = e.mat >= 2.9 && e.ved >= 2.9;
            if (!mett) e.sultne++;
            e.mat = Math.max(0, e.mat - 3);
            e.ved = Math.max(0, e.ved - 3);
            if (e.penger > 40 + e.sau * 4 && (!lov || e.sau < 4)) {
                e.penger -= 15;
                e.sau++;
            } // flere sauer = mer penger
            if (sluk && e.penger > 60) e.penger -= (e.penger - 60) * 0.25;
        } // hus, skip og fester: slukene
        skog = Math.max(
            0.02,
            Math.min(
                1,
                skog -
                    0.0035 * (sau / akt) -
                    0.0045 * (1 - 0) * (skog > 0.05 ? 1 : 0) +
                    0.012 * (1 - skog) * skog * (lov ? 2 : 1)
            )
        );
        if (d % 5 === 4)
            historie.push({
                uke: (d + 1) / 5,
                skog: +(skog * 100).toFixed(0),
                pengerSnitt: +(
                    E.filter((e) => d >= e.start).reduce((a, e) => a + e.penger, 0) / akt
                ).toFixed(0),
                jern: +pris.jern.toFixed(1),
                ved: +pris.ved.toFixed(1),
            });
    }
    const sp = E.map((e) => e.sultne / (dager - e.start));
    const tidl = E.filter((e) => !e.start),
        sene = E.filter((e) => e.start);
    const sn = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
    return {
        historie,
        sultPst: +(sn(sp) * 100).toFixed(0),
        redskap: +sn(E.map((e) => (e.lagd / (dager - e.start)) * 5)).toFixed(2),
        sen: sene.length
            ? +(sn(sene.map((e) => e.penger)) / sn(tidl.map((e) => e.penger))).toFixed(2)
            : null,
    };
}
const vis = (navn, o) => {
    const r = kjor(o);
    console.log(
        navn.padEnd(34),
        'sult',
        String(r.sultPst).padStart(3) + '%',
        ' redskap/uke',
        r.redskap,
        r.sen ? ' sen/tidlig ' + r.sen : '',
        '\n   skog % ',
        r.historie.map((h) => String(h.skog).padStart(4)).join(''),
        '\n   penger ',
        r.historie.map((h) => String(h.pengerSnitt).padStart(5)).join(''),
        '\n   jernpris',
        r.historie.map((h) => String(h.jern).padStart(5)).join('')
    );
};
console.log('--- ulik klassestørrelse, med handelsskip og sluk');
for (const N of [1, 5, 30, 300]) vis(N + ' elever', { N });
console.log('--- 1 og 5 elever UTEN handelsskip');
for (const N of [1, 5, 30]) vis(N + ' uten skip', { N, skip: false });
console.log('--- uten sluk');
vis('30 uten sluk', { N: 30, sluk: false });
console.log('--- lov på tinget: høyst 4 sauer, hogst med måte');
vis('30 med lov', { N: 30, lov: true });
console.log('--- 20 % kommer i uke 4');
vis('30 med sene', { N: 30, sen: 0.2 });
