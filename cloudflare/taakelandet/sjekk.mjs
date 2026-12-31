// Svarer tjeneren? To prøveelever går inn i byen og ser om de finner hverandre.
// node cloudflare/taakelandet/sjekk.mjs wss://eiriksbok-taakelandet.eiriksbok.workers.dev/
const adresse = process.argv[2],
    side = process.argv[3] ?? 'https://xn--lrmeg-sra.no';

const inn = (nokkel, z) =>
    new Promise((ok, nei) => {
        const t = setTimeout(() => nei(new Error('Ikke svar på 20 sekunder.')), 20_000),
            ws = new WebSocket(`${adresse}?n=${nokkel}`, { headers: { Origin: side } }),
            sett = [];
        ws.onerror = (e) => nei(new Error(`Fikk ikke kontakt: ${e.message ?? e.type}`));
        ws.onmessage = (e) => {
            for (const p of JSON.parse(e.data)) {
                sett.push(p[0]);
                if (p[0] === 'hviler' || p[0] === 'nei') return nei(new Error(`Slapp ikke inn: ${p}`));
                if (p[0] === 'hei') {
                    console.log(`${p[2].navn} er inne. Verden er på dag ${p[3].dag}.`);
                    ws.send(JSON.stringify([['p', 3, z, 0, 0, 0]]));
                }
                if (p[0] === 'hvem') {
                    clearTimeout(t);
                    ok({ ws, ser: p[2] });
                }
            }
        };
        ws.onclose = (e) => nei(new Error(`Brutt (${e.code}) etter ${sett.join(', ') || 'ingenting'}.`));
    });
try {
    const to = await Promise.all([
        inn('proveelev-fra-github-nummer-1', 14),
        inn('proveelev-fra-github-nummer-2', 16),
    ]);
    console.log(`De ser hverandre: ${to.map((e) => e.ser).join(' og ')}.`);
    for (const e of to) e.ws.close();
    process.exit(0);
} catch (e) {
    console.error(e.message);
    process.exit(1);
}
