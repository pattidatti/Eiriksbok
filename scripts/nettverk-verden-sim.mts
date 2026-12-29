// Porten til den åpne verdenen i Kjøpmannen: fem roboter med hvert sitt lynne spiller 20 verdener hver.
// Kjør: npx tsx scripts/nettverk-verden-sim.mts          (40 år hver, omtrent ett minutt på fire kjerner)
//       npx tsx scripts/nettverk-verden-sim.mts --lang   (fra 1340 til 1500, omtrent tjue minutter på fire kjerner)
//       --del=1/3 kjører bare en tredel av verdenene, så det lange løpet kan deles
import { fork } from 'node:child_process';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { BYGG } from '../src/games/nettverk/sild';
import { AMBISJONER } from '../src/games/nettverk/verden/ambisjoner';
import { VERDENSBYER } from '../src/games/nettverk/verden/data';
import { HENDELSER } from '../src/games/nettverk/verden/regi';
import { LYNNER, type Resultat, spill } from '../src/games/nettverk/verden/robot';
import { innhold } from '../src/games/nettverk/verden/verden';

const LANG = process.argv.includes('--lang');
const AAR = LANG ? 160 : 40;
const [del, deler] = (process.argv.find((a) => a.startsWith('--del='))?.slice(6) ?? '1/1')
    .split('/')
    .map(Number);
const FRO = [...Array(20).keys()].map((n) => n + 1).filter((n) => n % deler === del - 1);

if (process.send) {
    process.on('message', ([l, fro]: [number, number]) => {
        try {
            process.send!(spill(LYNNER[l], fro, AAR));
        } catch (e) {
            process.send!({ lynne: LYNNER[l].navn, fro, krasj: String((e as Error).stack) });
        }
    });
} else {
    const ko = FRO.flatMap((f) => LYNNER.map((_, l) => [l, f]));
    const ut: Resultat[] = [];
    const feil: string[] = [];
    await Promise.all(
        [...Array(Math.min(4, cpus().length)).keys()].map(
            () =>
                new Promise<void>((ferdig) => {
                    const p = fork(fileURLToPath(import.meta.url), process.argv.slice(2));
                    const neste = () => {
                        const jobb = ko.shift();
                        if (jobb) p.send(jobb);
                        else {
                            p.kill();
                            ferdig();
                        }
                    };
                    p.on('message', (r: Resultat & { krasj?: string }) => {
                        if (r.krasj) feil.push(`${r.lynne} i verden ${r.fro} krasjet: ${r.krasj}`);
                        else ut.push(r);
                        neste();
                    });
                    neste();
                })
        )
    );
    ut.sort((a, b) => a.fro - b.fro);
    const snitt = (l: Resultat[], f: (r: Resultat) => number) =>
        Math.round((l.reduce((n, r) => n + f(r), 0) / l.length) * 10) / 10;
    console.log(`DEN ÅPNE VERDENEN (${ut.length} spill på ${AAR} år)`);
    for (const { navn } of LYNNER) {
        const l = ut.filter((r) => r.lynne === navn);
        if (!l.length) continue;
        console.log(
            `  ${navn.padEnd(16)}starten ${snitt(l, (r) => r.startAar)} år   mark ${Math.min(...l.map((r) => r.mark))}-${Math.max(...l.map((r) => r.mark))}   byer ${snitt(l, (r) => r.byer)}   vekst ${snitt(l, (r) => r.nivaaer)}   ambisjoner ${snitt(l, (r) => r.evner.length)}   hendelser ${snitt(l, (r) => r.hendelser.length)}   lån ${snitt(l, (r) => r.laan)}   stille ${Math.max(...l.map((r) => r.stille))} år   ${Math.max(...l.map((r) => r.kb))} kB`
        );
        console.log(
            `  ${''.padEnd(16)}rivalene har ${snitt(l, (r) => r.rivalhus)} hus   ga opp ${snitt(l, (r) => r.ute)}   fikk bort ${snitt(l, (r) => r.tatt)}   ledere ${snitt(l, (r) => r.ledere)}   pest ${snitt(l, (r) => r.pest)}`
        );
    }
    // 1. Ingen krasjer, går i stå eller blir uendelig rike, og ingen blir bedt om noe umulig
    for (const r of ut) {
        const hvor = `${r.lynne} i verden ${r.fro}`;
        for (const f of r.feil) feil.push(`${hvor}: ${f}`);
        if (r.aar < AAR) feil.push(`${hvor} kom bare til år ${r.aar}`);
        if (r.stille > 1) feil.push(`${hvor} solgte ingenting på ${r.stille} år`);
        if (r.startAar < 0 || r.startAar > 7)
            feil.push(`${hvor} brukte ${r.startAar} år på starten`);
        if (r.byer < 10) feil.push(`${hvor} fant bare ${r.byer} byer`);
        if (r.mark > r.aar * 15000) feil.push(`${hvor} ble for rik: ${r.mark}`);
        if (r.kb > 300) feil.push(`${hvor} tar ${r.kb} kB å lagre`);
        // 4. Minst ett år mellom to hendelser
        r.hendelser.forEach((h, i) => {
            const ro = i ? h.aar - r.hendelser[i - 1].aar : 9;
            // Gir lederen seg selv, kommer arven med en gang
            // Slutten på en krig kommer når den kommer
            const krigen = h.id.startsWith('sund-');
            if (ro < 1 && !krigen && !(h.id === 'arv' && r.lynne === 'byggeren'))
                feil.push(`${hvor}: bare ${ro.toFixed(2)} år før ${h.id}`);
        });
    }
    // Krigen om Øresund skal kunne både vinnes og tapes, og den skal ikke dra ut
    const kjemper = ut.filter((r) => r.sjo.vunnet + r.sjo.tapt);
    const vunnet = kjemper.reduce((n, r) => n + r.sjo.vunnet, 0);
    const kriger = vunnet + kjemper.reduce((n, r) => n + r.sjo.tapt, 0);
    const lengde = kjemper.flatMap((r) => r.sjo.krigsaar);
    const slag = ut.reduce((n, r) => n + r.sjo.seire + r.sjo.tap, 0);
    console.log(
        `  Kriger om Øresund: ${kriger}, vunnet ${Math.round((vunnet / kriger) * 100)} %, ${(lengde.reduce((a, n) => a + n, 0) / lengde.length).toFixed(1)} år i snitt. Sjøslag: ${slag}`
    );
    if (kriger > 20 && (vunnet / kriger < 0.3 || vunnet / kriger > 0.75))
        feil.push(`robotene vant ${vunnet} av ${kriger} kriger`);
    // De andre handelshusene skal klare seg selv, men ikke ta alt
    const fred = ut.filter((r) => r.lynne === 'den trege');
    if (
        fred.length > 3 &&
        (snitt(fred, (r) => r.rivalhus) < 3 || fred.some((r) => r.rivalhus > 18))
    )
        feil.push(`rivalene har ${fred.map((r) => r.rivalhus)} hus når ingen plager dem`);
    // Pesten kommer i alle verdener, og på 160 år må huset gå i arv
    for (const r of ut) {
        if (!r.pest) feil.push(`${r.lynne} i verden ${r.fro} så aldri pesten`);
        if (LANG && r.ledere < 3)
            feil.push(`${r.lynne} i verden ${r.fro} hadde ${r.ledere} ledere`);
    }
    // 2. Den samme roboten i to verdener får ulik historie
    let [like, par] = [0, 0];
    for (const { navn } of LYNNER) {
        const l = ut.filter((r) => r.lynne === navn);
        for (let i = 1; i < l.length; i++) {
            const [a, b] = [l[i - 1].hendelser, l[i].hendelser];
            const n = Math.min(12, a.length, b.length);
            like += a.slice(0, n).filter((h, k) => h.id === b[k].id).length / n;
            par++;
        }
    }
    console.log(`  Like hendelser i to verdener: ${Math.round((like / par) * 100)} %`);
    if (like / par > 0.5) feil.push('for mange like hendelser');
    // Alt som er skrevet, skal også bli brukt
    const sett = new Set(ut.flatMap((r) => r.hendelser.map((h) => h.id)));
    const naadd = new Set(ut.flatMap((r) => r.evner));
    const usett = HENDELSER.filter((h) => !sett.has(h.id)).map((h) => h.id);
    const unaadd = AMBISJONER.filter((a) => !naadd.has(a.id)).map((a) => a.id);
    // Noe kommer først etter mer enn 40 år, så bare det lange løpet kan si at det aldri skjer
    const alt = deler === 1 && LANG ? feil : [];
    if (usett.length) alt.push(`hendelser som aldri kom: ${usett}`);
    if (unaadd.length) alt.push(`ambisjoner ingen nådde: ${unaadd}`);
    // 3. Alt en by ønsker seg, kan lages et sted i den samme verdenen
    for (let f = 1; f <= 200; f++) {
        const { byer } = innhold(f);
        const kan = new Set<string>();
        const bygg = Object.values(byer).flatMap((b) => b.bygg.map(([x]) => BYGG[x]));
        for (let n = -1; n < kan.size;) {
            n = kan.size;
            for (const b of bygg) if (b.ut && b.inn.every((v) => kan.has(v))) kan.add(b.ut);
        }
        for (const [id, b] of Object.entries(byer)) {
            const kjoper = b.marked.map((m) => m.vare);
            if (new Set(kjoper).size < kjoper.length) feil.push(`${id} kjøper noe to ganger`);
            for (const v of kjoper) if (!kan.has(v)) feil.push(`verden ${f}: ingen lager ${v}`);
            for (const v of b.vokser.flatMap((x) => Object.keys(x)))
                if (!(kjoper as string[]).includes(v))
                    feil.push(`${id} trenger ${v}, men kjøper det ikke`);
        }
    }
    for (const [id, b] of Object.entries(VERDENSBYER))
        for (const n of b.nabo) if (!VERDENSBYER[n]) feil.push(`${id} har en ukjent nabo ${n}`);
    console.log(feil.length ? `\nFEIL\n${[...new Set(feil)].slice(0, 25).join('\n')}` : '\nGRØNT');
    process.exit(feil.length ? 1 : 0);
}
