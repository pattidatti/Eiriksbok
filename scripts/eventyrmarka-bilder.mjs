// Tar bilder av tingene, fiendene, folkene og ridedyrene i Eventyrmarka med spillets egne modeller, til wikien.
// Kjøres slik: node scripts/eventyrmarka-bilder.mjs <utmappe>   (krever npm install og Playwright)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { createServer } from 'vite';

const krev = createRequire(path.join(execSync('npm root -g').toString().trim(), 'x.js'));
const { chromium } = krev('playwright');
const rot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ut = path.resolve(process.argv[2]);
const F = path.join(rot, 'src/features/taakelandet');

/* Folkene i historiene står rett i hendelsene. De leses derfra, med hvor de hører til. */
const STED = { aasene: 'Åsene', elva: 'Elva', jon: 'Elva', skogen: 'Skogkanten', huset: 'Skogkanten', haugen: 'Klokkeheim', tyven: 'Klokkeheim', perpost: 'Klokkeheim', natta: 'Klokkeheim', kongeveien: 'Klokkeheim' };
// Utseender kan bygge på hverandre (`...VETLE`). Da slås de opp i samme fil.
const verdi = (t, kilde) =>
    new Function(`return (${kilde.replace(/\.\.\.([A-ZÆØÅ_]+)/g, (hele, navn) => {
        const k = t.match(new RegExp(`const ${navn}\\b[^=]*=\\s*(\\{[^{}]*\\})`))?.[1];
        return k ? `...${JSON.stringify(verdi(t, k))}` : '';
    })})`)();
const folk = [];
for (const fil of Object.keys(STED)) {
    const t = fs.readFileSync(path.join(F, 'hendelser', fil + '.ts'), 'utf8');
    for (const m of t.matchAll(/nyFigur\(\s*(\{[^{}]*\}|[A-ZÆØÅ_]+)\s*\)[^]{0,90}?navn:\s*'([^']+)',\s*rolle:\s*'([^']+)'/g)) {
        const kilde = m[1].startsWith('{') ? m[1] : t.match(new RegExp(`const ${m[1]}\\b[^=]*=\\s*(\\{[^{}]*\\})`))?.[1];
        const u = kilde && verdi(t, kilde);
        if (u?.kjole && !folk.some((q) => q.navn === m[2])) folk.push({ navn: m[2], rolle: m[3], sted: STED[fil], u });
    }
}

const tmp = path.join(rot, '.wikibilder');
fs.mkdirSync(tmp, { recursive: true });
fs.writeFileSync(path.join(tmp, 'index.html'), '<!DOCTYPE html><meta charset="utf-8"><script type="module" src="./b.ts"></script>');
fs.writeFileSync(path.join(tmp, 'b.ts'), `
import * as T from 'three';
import { ikoner } from '../src/features/taakelandet/scene/ikoner';
import { Folk, nyFigur, nyRolle } from '../src/features/taakelandet/scene/figur';
import { Flokk } from '../src/features/taakelandet/scene/monstre';
import { ROLLER } from '../src/features/taakelandet/scene/roller';
import { rideform } from '../src/features/taakelandet/scene/ridedyrmodeller';
import * as ride from '../src/features/taakelandet/regler/ridedyr';
import { stoff, felles, settKvalitet, slippKvalitet } from '../src/features/taakelandet/scene/bygg';
import { ARTER, SJEFER, nyttKryp, gjorSjef, giSlekt } from '../src/features/taakelandet/regler/kryp';
import { SLEKTER } from '../src/features/taakelandet/regler/slekter';

const S = 220, N = 8;
(window as any).tegn = async (historie: any[]) => {
    settKvalitet(2);
    const { fog_pars_vertex, fog_vertex, fog_pars_fragment, fog_fragment } = T.ShaderChunk;
    slippKvalitet();
    Object.assign(T.ShaderChunk, { fog_pars_vertex, fog_vertex, fog_pars_fragment, fog_fragment });
    felles.grad.value.x = -1;
    const ut: { ikoner: Record<string, string>; modeller: any[]; feil: string[] } = { ikoner: {}, modeller: [], feil: [] };
    let ik: Record<string, string> = {};
    await ikoner((l) => (ik = l));
    for (const [k, url] of Object.entries(ik)) {
        // Formlene er tegnet som SVG, og kan brukes som de er.
        if (String(url).startsWith('data:image/svg')) { ut.ikoner[k] = url; continue; }
        try {
            const b = await createImageBitmap(await (await fetch(url)).blob()), c = document.createElement('canvas');
            c.width = c.height = 96;
            c.getContext('2d')!.drawImage(b, 0, 0, 96, 96);
            ut.ikoner[k] = c.toDataURL('image/webp', 0.85);
        } catch (e) {
            ut.feil.push('ikon ' + k + ' (' + String(url).slice(0, 30) + '): ' + (e as Error).message);
        }
    }
    const g = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    g.setSize(S, S, false);
    g.toneMapping = T.NeutralToneMapping;
    g.toneMappingExposure = 1.2;
    const k = new T.PerspectiveCamera(22, 1, 0.1, 500);
    const bilde = (slag: string, navn: string, om: any, bygg: (s: T.Scene) => void) => {
        try {
            const s = new T.Scene();
            s.fog = new T.FogExp2('#ffffff', 0);
            const l = new T.DirectionalLight('#ffe2b4', 2.8), b = new T.DirectionalLight('#b7b0ff', 2);
            l.position.set(3, 4, 4); b.position.set(-4, 3, -3);
            s.add(l, b, new T.HemisphereLight('#fff0e2', '#8a7a78', 1.6));
            bygg(s);
            s.updateMatrixWorld(true);
            const boks = new T.Box3(), m = new T.Matrix4(), del = new T.Box3();
            const maal = (gjennomsiktige: boolean) => s.traverse((q: any) => {
                if (!q.isMesh || !q.visible || (q.isInstancedMesh && !q.count)) return;
                // Skygger, glør og effekter skal ikke styre utsnittet.
                if (q.material.transparent && !gjennomsiktige) return;
                q.geometry.computeBoundingBox();
                for (let i = 0; i < (q.isInstancedMesh ? q.count : 1); i++) {
                    if (q.isInstancedMesh) q.getMatrixAt(i, m); else m.identity();
                    m.premultiply(q.matrixWorld);
                    if (Math.abs(m.determinant()) < 1e-9) continue;
                    boks.union(del.copy(q.geometry.boundingBox).applyMatrix4(m));
                }
                q.frustumCulled = false;
            });
            maal(false);
            // Gjenferdene er gjennomsiktige helt igjennom.
            if (boks.isEmpty()) maal(true);
            if (boks.isEmpty()) throw new Error('tom');
            const midt = boks.getCenter(new T.Vector3()), str = boks.getSize(new T.Vector3());
            const r = Math.max(str.y, Math.hypot(str.x, str.z)) / 2;
            const d = (r * 1.08) / Math.tan((11 * Math.PI) / 180);
            const ark = document.createElement('canvas');
            ark.width = S * N; ark.height = S;
            for (let i = 0; i < N; i++) {
                const a = 0.5 + (i / N) * Math.PI * 2;
                k.position.set(midt.x + Math.sin(a) * d, midt.y + d * 0.22, midt.z + Math.cos(a) * d);
                k.lookAt(midt);
                g.render(s, k);
                ark.getContext('2d')!.drawImage(g.domElement, i * S, 0);
            }
            ut.modeller.push({ slag, navn, om, data: ark.toDataURL('image/webp', 0.82) });
        } catch (e) {
            ut.feil.push(navn + ': ' + (e as Error).message);
        }
    };
    const kryp = (slag: string, navn: string, dyr: any, sjef?: string) =>
        bilde(slag, navn, { dyr }, (s) => {
            const f = new Flokk(s);
            const q = nyttKryp(dyr, 0, 0, 1, 1);
            if (sjef) gjorSjef(q, sjef as any);
            f.tom();
            f.tegn(q, { y: 0, fase: 0, vis: 1, helling: 0 } as any);
            f.ferdig();
        });
    for (const [d, a] of Object.entries(ARTER)) kryp('fiende', a.navn, d);
    for (const [id, a] of Object.entries(SJEFER)) kryp('sjef', a.navn, a.dyr, id);
    for (const [id, sl] of Object.entries(SLEKTER))
        bilde('variant', sl.navn, { art: ARTER[sl.dyr].navn, leder: sl.leder, fra: sl.fra, til: sl.til }, (s) => {
            const f = new Flokk(s);
            const q = nyttKryp(sl.dyr, 0, 0, 1, 1);
            giSlekt(q, id as any);
            f.tom();
            f.tegn(q, { y: 0, fase: 0, vis: 1, helling: 0 } as any);
            f.ferdig();
        });
    const person = (navn: string, om: any, lag: () => any) =>
        bilde('folk', navn, om, (s) => {
            const f = new Folk(s, true), q = lag();
            q.id = 1;
            f.tom(); f.tegn(q); f.ferdig();
        });
    for (const r of Object.keys(ROLLER)) person(r, { rolle: r }, () => nyRolle(r as any));
    for (const h of historie) person(h.navn, { historie: true, jobb: h.rolle, sted: h.sted }, () => nyFigur(h.u));
    const mat = stoff({ side: T.DoubleSide });
    const dyrene: any = (ride as any).RIDEDYR ?? {};
    for (const [d, a] of Object.entries<any>(dyrene))
        bilde('ridedyr', a.navn ?? d, { id: d }, (s) => {
            const m = new T.InstancedMesh(rideform(d as any, 0.6), mat, 1);
            m.setMatrixAt(0, new T.Matrix4());
            m.setColorAt(0, new T.Color('#ffffff'));
            s.add(m);
        });
    return ut;
};
`);
const server = await createServer({ root: rot, server: { port: 5388 }, logLevel: 'error' });
await server.listen();
const nettleser = await chromium.launch();
try {
    const side = await nettleser.newPage();
    side.on('pageerror', (e) => console.log('sidefeil', e.message));
    side.on('console', (e) => e.type() === 'error' && console.log('konsoll', e.text().slice(0, 300)));
    await side.goto('http://localhost:5388/.wikibilder/index.html');
    await side.waitForFunction(() => window.tegn, null, { timeout: 240000 });
    const r = await side.evaluate((h) => window.tegn(h), folk);
    fs.mkdirSync(ut, { recursive: true });
    fs.writeFileSync(path.join(ut, 'bilder.json'), JSON.stringify({ ikoner: r.ikoner, modeller: r.modeller }));
    console.log(Object.keys(r.ikoner).length, 'ikoner,', r.modeller.length, 'modeller', r.feil.slice(0, 8).join(' | '));
} finally {
    await nettleser.close();
    await server.close();
    fs.rmSync(tmp, { recursive: true, force: true });
}
