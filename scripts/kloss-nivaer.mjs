/* Måler hvor sterk hver byggekloss i Studio er, og skriver volumet som gir den riktig plass i miksen.
   Start dev-serveren og kjør: node scripts/kloss-nivaer.mjs [adresse] */
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const address = process.argv[2] ?? 'http://localhost:5173';
/** Så sterk skal hver rolle være, i desibel slik øret hører det. */
const GOAL = { trommer: -12, perk: -23, bass: -14, akkorder: -19, melodi: -16.5, pynt: -20 };
const WORKERS = 6;

const browser = await chromium.launch();
const parts = await Promise.all(
    Array.from({ length: WORKERS }, async (_, worker) => {
        const page = await browser.newPage();
        page.on('pageerror', (e) => console.log('FEIL', e.message));
        await page.goto(`${address}/robots.txt`);
        return page.evaluate(
            async ([worker, workers]) => {
                const base = '/src/features/music/studio/';
                const { allBlocks, blockClip, blockTrack, findStyle } = await import(
                    `${base}blocks/blocks.ts`
                );
                const { renderAlone } = await import(`${base}engine.ts`);
                const { newProject } = await import(`${base}model.ts`);
                const loudness = async ({ buffer, gain = 1 }) => {
                    const ctx = new OfflineAudioContext(2, buffer.length, buffer.sampleRate);
                    const source = new AudioBufferSourceNode(ctx, { buffer });
                    const shelf = new BiquadFilterNode(ctx, {
                        type: 'highshelf',
                        frequency: 1500,
                        gain: 4,
                    });
                    const cut = new BiquadFilterNode(ctx, {
                        type: 'highpass',
                        frequency: 38,
                        Q: 0.5,
                    });
                    source.connect(shelf).connect(cut).connect(ctx.destination);
                    source.start();
                    const out = await ctx.startRendering();
                    const [l, r] = [out.getChannelData(0), out.getChannelData(1)];
                    const size = Math.floor(0.4 * out.sampleRate);
                    const windows = [];
                    for (let at = 0; at + size < l.length; at += size >> 1) {
                        let sum = 0;
                        for (let i = at; i < at + size; i++) sum += l[i] ** 2 + r[i] ** 2;
                        windows.push(sum / size);
                    }
                    // Pauser skal ikke trekke ned, så bare den sterkeste halvdelen teller.
                    windows.sort((a, b) => b - a);
                    const top = windows.slice(0, Math.ceil(windows.length / 2));
                    const mean = top.reduce((a, b) => a + b, 0) / top.length;
                    return 10 * Math.log10(mean + 1e-9) + 20 * Math.log10(gain);
                };
                const rows = [];
                for (const [i, block] of allBlocks().entries()) {
                    if (i % workers !== worker) continue;
                    const style = findStyle(block.genre);
                    const clip = blockClip(block, style.key, style.progression);
                    const track = { ...blockTrack(block), volume: 0.8, pan: 0, clips: [clip] };
                    const project = {
                        ...newProject(''),
                        bpm: style.bpm,
                        key: style.key,
                        volume: 0.8,
                        master: [],
                        tracks: [track],
                    };
                    rows.push([block.id, block.role, await loudness(await renderAlone(project))]);
                }
                return rows;
            },
            [worker, WORKERS]
        );
    })
);
await browser.close();

const volumes = {};
let capped = 0;
for (const [id, role, loud] of parts.flat()) {
    const volume = 0.8 * 10 ** ((GOAL[role] - loud) / 40);
    if (volume > 1 || volume < 0.2) {
        capped++;
        console.log('utenfor', id, loud.toFixed(1), volume.toFixed(2));
    }
    volumes[id] = Number(Math.min(1, Math.max(0.2, volume)).toFixed(2));
}
const lines = Object.entries(volumes)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, v]) => `    '${id}': ${v},`);
writeFileSync(
    fileURLToPath(new URL('../src/features/music/studio/blocks/levels.ts', import.meta.url)),
    `/* Skrevet av scripts/kloss-nivaer.mjs. Ikke endre for hånd. */\n\n/** Volumet på et spor med denne klossen. */\nexport const BLOCK_VOLUME: Record<string, number> = {\n${lines.join('\n')}\n};\n`
);
console.log(`${lines.length} klosser, ${capped} utenfor`);
