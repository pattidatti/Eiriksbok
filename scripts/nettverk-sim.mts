// Spiller kapitlene i nettverksspillet med roboter, uten nettleser.
//   npx tsx scripts/nettverk-sim.mts [--runder 60]
// Portene: den som følger fagregelen, klarer det. Den som ikke gjør noe eller trykker i vei, gjør det ikke.
import { lagRng, STEG } from '../src/games/nettverk/felles';
import { Hansa, TALL } from '../src/games/nettverk/hansa';
import { Pest, PEST, stjerner } from '../src/games/nettverk/pest';
import { Sild, TALL as SILD } from '../src/games/nettverk/sild';
import { DELER } from '../src/games/nettverk/sildDeler';
import {
    KONGE_ROBOTER,
    NORD_ROBOTER,
    OSTER_ROBOTER,
    SILD_ROBOTER,
    sildFeil,
    type SildRobot,
} from '../src/games/nettverk/sildBots';
import { HANSA_ROBOTER, PEST_ROBOTER } from '../src/games/nettverk/bots';

const i = process.argv.indexOf('--runder');
const RUNDER = i > 0 ? Number(process.argv[i + 1]) : 60;
const pl = process.argv.indexOf('--plan');
const PLAN = pl > 0 ? Number(process.argv[pl + 1]) : undefined;
const median = (a: number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const feil: string[] = [];
const krev = (ok: boolean, tekst: string) => ok || feil.push(tekst);

console.log(`HANSAEN (${RUNDER} runder per robot, mål: ${TALL.maalAar} år)`);
const h: Record<string, { vinn: number; levert: number }> = {};
for (const bot of HANSA_ROBOTER) {
    const levert: number[] = [];
    const aar: number[] = [];
    const tapt: Record<string, number> = {};
    let vinn = 0;
    const kjop: number[] = [];
    const tjent: number[] = [];
    const toll: number[] = [];
    const ranet: number[] = [];
    const fanget: number[] = [];
    const torke: number[] = [];
    for (let n = 0; n < RUNDER; n++) {
        const g = new Hansa(1000 + n, PLAN ?? bot.plan ?? n);
        const rng = lagRng(n + 7);
        let neste = 1;
        let sistKjop = 0;
        let lengst = 0;
        for (let t = 0; t < 600 && g.fase === 'spiller'; t += STEG) {
            if (t >= neste) {
                g.hendelser.length = 0;
                bot.gjor(g, rng);
                neste += bot.takt;
            }
            if (g.hendelser.some((e) => e.type === 'kjopt')) sistKjop = t;
            lengst = Math.max(lengst, t - sistKjop);
            g.steg(STEG);
        }
        if (g.fase === 'vunnet') vinn++;
        if (g.taptBy) tapt[g.taptBy] = (tapt[g.taptBy] ?? 0) + 1;
        kjop.push(g.kjopTotalt);
        tjent.push(g.tjent);
        toll.push(g.tollBetalt);
        ranet.push(g.ranet);
        fanget.push(g.fanget);
        torke.push(lengst);
        levert.push(g.levert);
        aar.push(g.aar);
    }
    if (bot.navn === 'omvei')
        krev(
            median(torke) <= 32,
            'Hansaen: en god spiller skal aldri vente mer enn 32 s på neste kjøp'
        );
    h[bot.navn] = { vinn: vinn / RUNDER, levert: median(levert) };
    console.log(
        `  ${bot.navn.padEnd(13)} vinner ${String(Math.round((vinn / RUNDER) * 100)).padStart(3)} %   ` +
            `levert ${String(median(levert)).padStart(3)}   tjent ${String(median(tjent)).padStart(4)}   kjøp ${String(median(kjop)).padStart(2)}   lengst uten kjøp ${Math.round(median(torke))} s   toll ${median(toll)}   ranet ${median(ranet)}   fanget ${median(fanget)}   år ${median(aar)}   tapt i ${JSON.stringify(tapt)}`
    );
}
krev(h.seende.vinn >= 0.8, 'Hansaen: seende skal vinne minst 80 %');
krev(h.middels.vinn >= 0.5, 'Hansaen: middels skal vinne som oftest');
krev(h.sein.vinn >= 0.1 && h.sein.vinn <= 0.95, 'Hansaen: sein skal vinne av og til');
krev(h.omvei.vinn >= 0.7, 'Hansaen: omveien over Hamburg skal holde');
krev(h.uforberedt.vinn <= 0.75, 'Hansaen: å ikke kjøpe korn før uåret skal ofte gå galt');
krev(h.ranet.vinn <= 0.6, 'Hansaen: å la sjørøverne være skal ofte gå galt');
krev(h.ignorerer.vinn <= 0.4, 'Hansaen: å ignorere stengt Øresund skal som oftest gå galt');
for (const n of ['passiv', 'gjerrig', 'tilfeldig', 'nabo'])
    krev(h[n].vinn <= 0.1, `Hansaen: ${n} skal vinne høyst 10 %`);
krev(h.middels.levert > h.tilfeldig.levert, 'Hansaen: middels skal slå tilfeldig');

console.log(`\nSVARTEDAUDEN (${PEST.lengde} s)`);
const p: Record<string, number> = {};
for (const bot of PEST_ROBOTER) {
    const tapt: number[] = [];
    const sult: number[] = [];
    const smittet: number[] = [];
    const st = [0, 0, 0, 0];
    for (let n = 0; n < RUNDER; n++) {
        const g = new Pest(2000 + n);
        const rng = lagRng(n + 7);
        let neste = 1;
        for (let t = 0; t < 400 && g.fase === 'spiller'; t += STEG) {
            if (t >= neste) {
                bot.gjor(g, rng);
                neste += bot.takt;
            }
            g.steg(STEG);
            g.hendelser.length = 0;
        }
        const b = [...g.byer.values()];
        tapt.push(g.tapt);
        sult.push(b.reduce((s, x) => s + x.doede.sult, 0) / b.length);
        smittet.push(b.filter((x) => x.tilstand !== 'frisk').length);
        st[stjerner(g.tapt)]++;
    }
    p[bot.navn] = median(tapt);
    console.log(
        `  ${bot.navn.padEnd(13)} døde ${String(Math.round(median(tapt) * 100)).padStart(3)} %   ` +
            `sult ${Math.round(median(sult) * 100)} %   smittede byer ${median(smittet)}/15   stjerner 0-3: ${st.join('/')}`
    );
}
krev(
    p.passiv >= 0.42 && p.passiv <= 0.58,
    'Svartedauden: uten grep skal omtrent halvparten dø, som i virkeligheten'
);
krev(p.seende <= 0.25, 'Svartedauden: seende skal berge minst tre av fire');
krev(
    p.bareSyke < p.passiv - 0.05 && p.bareSyke > p.seende,
    'Svartedauden: å stenge syke havner skal hjelpe, men ikke være best'
);
krev(p.middels < p.passiv - 0.05, 'Svartedauden: den som er treg, skal også få noe igjen');
krev(
    p.tilfeldig >= 0.36 && p.stengOgGlem >= 0.36,
    'Svartedauden: blind stenging skal ikke gi stjerner'
);

const AAR = 14;
/** Lar robotene spille en rolig del, og gir hvor mange år hver av dem brukte. */
function rolig(del: keyof typeof DELER, tittel: string, roboter: SildRobot[]) {
    console.log(`\n${tittel}`);
    const ut: Record<string, number> = {};
    for (const bot of roboter) {
        // Bare den tilfeldige bruker terningen, de andre spiller likt hver gang
        const antall = bot.navn === 'tilfeldig' ? 12 : 1;
        const aar: number[] = [];
        const oppdrag: number[] = [];
        let stjerner = 0;
        for (let n = 0; n < antall; n++) {
            let g = new Sild(DELER[del]);
            const rng = lagRng(n + 7);
            let galt: string | null = null;
            let lagret = false;
            for (let tid = 0; tid < SILD.aar * AAR && !g.ferdig; tid += bot.takt) {
                bot.gjor(g, rng);
                for (let t = 0; t < bot.takt; t += STEG) g.steg(STEG);
                g.hendelser.length = 0;
                galt ??= sildFeil(g);
                // Lagre og hent igjen underveis: spillet skal gå videre som før
                if (g.aar === 2 && !lagret) {
                    lagret = true;
                    g = new Sild(DELER[del], JSON.parse(JSON.stringify(g.s)));
                }
            }
            krev(!galt, `${tittel}: regnskapet stemmer ikke for ${bot.navn}: ${galt}`);
            aar.push(g.s.ferdigAar === null ? AAR + 1 : g.s.ferdigAar + 1);
            oppdrag.push(g.s.oppdrag);
            stjerner = g.stjerner;
        }
        ut[bot.navn] = median(aar);
        console.log(
            `  ${bot.navn.padEnd(13)} oppdrag ${median(oppdrag)}/${DELER[del].oppdrag.length}   ` +
                (ut[bot.navn] > AAR
                    ? 'ikke ferdig'
                    : `ferdig på ${ut[bot.navn]} år, ${stjerner} stjerner`)
        );
    }
    krev(ut.planlegger >= 4 && ut.planlegger <= 8, `${tittel}: planleggeren skal bruke 4-8 år`);
    krev(ut.treg <= 11, `${tittel}: den som er treg, skal også komme i mål`);
    krev(ut.tilfeldig > AAR && ut.passiv > AAR, `${tittel}: gjetting skal ikke holde`);
    return ut;
}
const s = rolig('sild', 'Sild og salt', SILD_ROBOTER);
krev(s.bareLubeck > s.planlegger, 'Sild og salt: Hamburg skal lønne seg');
krev(s.fraktSild > AAR, 'Sild og salt: silda må saltes i Skanør');
const o = rolig('oster', 'Korn og is', OSTER_ROBOTER);
krev(
    o.sparerIkke > o.planlegger,
    'Korn og is: den som ikke sparer til vinteren, skal bli hengende'
);

const n = rolig('nord', 'Ull og tørrfisk', NORD_ROBOTER);
krev(n.utenKontor > AAR, 'Ull og tørrfisk: kontorene skal trengs');
const k = rolig('konge', 'Byene mot kongen', KONGE_ROBOTER);
krev(k.utenMat > AAR, 'Byene mot kongen: flåten skal trenge korn');

console.log(feil.length ? '\nRØDT\n- ' + feil.join('\n- ') : '\nGRØNT');
process.exit(feil.length ? 1 : 0);
