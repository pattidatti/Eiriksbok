/* Måler hvor sterk hver ferdige Prisme-lyd er, og skriver volumene som gjør dem like sterke.
   Start dev-serveren og kjør: node scripts/prisme-nivaer.mjs [adresse] [--bare-se] */
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const address = args.find((a) => a.startsWith('http')) ?? 'http://localhost:5173';
const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('FEIL', e.message));
await page.goto(`${address}/robots.txt`);
const rows = await page.evaluate(async () => {
    const base = '/src/features/music/studio/';
    const { INSTRUMENTS } = await import(`${base}sounds.ts`);
    const { renderAlone } = await import(`${base}engine.ts`);
    const { newProject, newTrack, newClip, newId } = await import(`${base}model.ts`);
    /** Sterkeste 400 ms, veid slik øret hører. */
    const loudness = async (buffer) => {
        const ctx = new OfflineAudioContext(2, buffer.length, buffer.sampleRate);
        const source = new AudioBufferSourceNode(ctx, { buffer });
        const shelf = new BiquadFilterNode(ctx, { type: 'highshelf', frequency: 1500, gain: 4 });
        const cut = new BiquadFilterNode(ctx, { type: 'highpass', frequency: 38, Q: 0.5 });
        source.connect(shelf).connect(cut).connect(ctx.destination);
        source.start();
        const out = await ctx.startRendering();
        const [l, r] = [out.getChannelData(0), out.getChannelData(1)];
        const size = Math.floor(0.4 * out.sampleRate);
        let best = 0;
        for (let at = 0; at + size < l.length; at += size >> 2) {
            let sum = 0;
            for (let i = at; i < at + size; i++) sum += l[i] ** 2 + r[i] ** 2;
            best = Math.max(best, sum / size);
        }
        return 10 * Math.log10(best + 1e-9);
    };
    const measure = async (sound, level) => {
        const { group, octave, recipe } = sound;
        const beats = sound.id === 'p-stig' ? 16 : 4;
        const root = 12 * (octave + 1) + (octave <= 2 ? 5 : 0);
        const chords = group === 'Prisme: akkorder' || group === 'Prisme: teppe';
        const long = group === 'Prisme: teppe' || group === 'Prisme: rare';
        const notes = [0, 1, 2, 3].flatMap((beat) =>
            long && beat > 0
                ? []
                : (chords ? [0, 7, 12, 16] : [beat === 3 ? 7 : 0]).map((up) => ({
                      id: newId(),
                      at: beat,
                      len: long ? beats : 0.9,
                      pitch: root + up,
                      vel: 0.8,
                  }))
        );
        const track = {
            ...newTrack('synth', '', sound.id, 0),
            devices: [],
            clips: [newClip(0, beats, notes)],
        };
        if (recipe.kind === 'prisme') {
            const { patch } = recipe;
            track.prisme = { ...patch, values: { ...patch.values, ut: level } };
        }
        const project = {
            ...newProject(),
            bpm: 120,
            loop: { on: true, from: 0, to: beats },
            tracks: [track],
        };
        const { buffer, gain } = await renderAlone(project);
        const data = [buffer.getChannelData(0), buffer.getChannelData(1)];
        const top = Math.max(...data.map((d) => d.reduce((m, v) => Math.max(m, Math.abs(v)), 0)));
        return { loud: (await loudness(buffer)) + 20 * Math.log10(gain), top: top * gain };
    };
    const GOALS = {
        'Prisme: bass': -11,
        'Prisme: knurr': -8.5,
        'Prisme: solo': -11.5,
        'Prisme: akkorder': -12,
        'Prisme: plukk': -12.5,
        'Prisme: teppe': -15,
        'Prisme: rare': -14.5,
    };
    const out = [];
    for (const sound of INSTRUMENTS) {
        const goal = GOALS[sound.group];
        if (goal === undefined) {
            if (
                ['supersag', 'b-wobbel', 'synthbass', 'plukk', 'lead', 'teppe'].includes(sound.id)
            ) {
                out.push({ id: sound.id, name: sound.name, old: true, ...(await measure(sound)) });
            }
            continue;
        }
        let level = sound.recipe.patch.values.ut;
        const first = await measure(sound, level);
        let now = first;
        for (let i = 0; i < 4 && Math.abs(now.loud - goal) > 0.3; i++) {
            level = Math.min(1, Math.max(0.05, level * 10 ** ((goal - now.loud) / 20 / 2)));
            now = await measure(sound, level);
        }
        // Korte støt har høye topper. De må ha plass, selv om de da måles litt svakere.
        if (now.top > 0.95) {
            level *= Math.sqrt(0.95 / now.top);
            now = await measure(sound, level);
        }
        out.push({ id: sound.id, name: sound.name, goal, level, first: first.loud, ...now });
    }
    return out;
});
await browser.close();
for (const { id, name, goal, level, first, loud, top, old } of rows) {
    const text = old ? 'gammel' : `mål ${goal}  før ${first.toFixed(1)}  volum ${level.toFixed(2)}`;
    console.log(
        `${id.padEnd(14)} ${name.padEnd(20)} ${loud.toFixed(1)} dB  topp ${top.toFixed(2)}  ${text}`
    );
}
if (!args.includes('--bare-se')) {
    const list = rows
        .filter(({ old }) => !old)
        .map(({ id, level }) => `    '${id}': ${Number(level.toFixed(3))},`);
    const head = `/* Volumet på hver ferdige lyd, målt slik at alle høres like sterke ut. Lages av
   scripts/prisme-nivaer.mjs, og skal ikke skrives for hånd. */

export const LEVELS: Record<string, number> = {
`;
    const file = new URL('../src/features/music/studio/prisme/levels.ts', import.meta.url);
    writeFileSync(fileURLToPath(file), `${head}${list.join('\n')}\n};\n`);
}
