// Skriver startpunktene for kapittel 2, 3 og 4 i reisen gjennom Hansaen (src/games/nettverk/start/).
// Planleggeren spiller seg fram dit med de samme reglene som eleven, så byene er bygd på ordentlig.
// Kjør på nytt når reglene i sild.ts eller oppdragene i sildDeler.ts endres:
//   npx tsx scripts/nettverk-start.mts
import { mkdirSync, writeFileSync } from 'node:fs';
import { lagRng, STEG } from '../src/games/nettverk/felles';
import { Sild } from '../src/games/nettverk/sild';
import { REISE_ROBOTER } from '../src/games/nettverk/sildBots';

const mappe = new URL('../src/games/nettverk/start/', import.meta.url);
mkdirSync(mappe, { recursive: true });
const bot = REISE_ROBOTER.find((b) => b.navn === 'planlegger')!;
const g = new Sild();
const rng = lagRng(8);
while (g.s.kap < 3) {
    bot.gjor(g, rng);
    for (let t = 0; t < bot.takt; t += STEG) g.steg(STEG);
    g.hendelser.length = 0;
    if (g.kapAar > 15) throw new Error(`Kom ikke videre fra ${g.del.tittel}`);
    if (!g.ferdig) continue;
    g.nesteKapittel();
    // Korte tall, så fila blir liten
    const json = JSON.stringify(g.s, (_, v) =>
        typeof v === 'number' ? Math.round(v * 1000) / 1000 : v
    );
    writeFileSync(new URL(`${g.del.id}.json`, mappe), `${json}\n`);
    console.log(g.del.id, `${(json.length / 1024).toFixed(1)} kB`, g.s.mark, 'mark');
}
