// Hendelsene med de andre handelshusene. Regissøren (regi.ts) blander dem inn blant de andre.
import { BYGG } from '../sild';
import type { Hendelsesdef } from './regi';
import { flyttInn, huset, HUSENE, nyttHus, rival, steng } from './rival';
import type { Paagaar, RivalSt } from './tilstand';
import type { Verden } from './verden';

const def = (h: Paagaar) => huset(h.hus ?? HUSENE[0].id);
const leder = (h: Paagaar) => def(h).leder;
/** Bare fornavnet, der hele navnet blir for langt. */
const fornavn = (h: Paagaar) => leder(h).split(' ')[0];
const ansikt = (h: Paagaar) => `r-${def(h).id}`;
const by = (g: Verden, h: Paagaar) => (h.by ? g.kart.by(h.by).navn : 'byen');
const endre = (g: Verden, h: Paagaar, n: number) => {
    const r = rival(g, h.hus!);
    if (r) r.forhold = Math.max(-100, Math.min(60, r.forhold + n));
};
/** Et av husene som er her, og som passer. */
const etHus = (g: Verden, ok: (r: RivalSt) => boolean) => {
    const l = g.v.rivaler!.hus.filter(ok);
    return l.length ? l[Math.floor(g.tall() * l.length)] : null;
};
/** Et hus de har i en by der eleven også har bygd noe som lager varer. */
const sammeBy = (g: Verden, r: RivalSt) =>
    r.hus.find((h) => g.s.byer[h.by].tomter.some((t) => t && BYGG[t.slag].ut));

export const RIVALHENDELSER: Hendelsesdef[] = [
    {
        id: 'nytt-hus',
        tittel: (h) => def(h).navn,
        slag: 'valg',
        bilde: ansikt,
        // Kommer når tida er inne, ikke tilfeldig
        vekt: 0,
        aar: 0.1,
        sted: (g) => {
            const n = nyttHus(g);
            return n && { hus: n.hus, by: n.by };
        },
        tekst: (g, h) =>
            `${leder(h)} har kjøpt et hus i ${by(g, h)} og vil handle her. «${def(h).hilsen}» ${def(h).lynne}, sier folk.`,
        valg: [
            {
                knapp: 'Inviter til middag',
                hjelp: 'Dere får en god start',
                koster: 40,
                gjor: (g, h) => flyttInn(g, h.hus!, h.by!, 20),
                svar: (h) =>
                    `Dere spiser stekt gås og snakker til lysene er brent ned. ${fornavn(h)} smiler på vei ut.`,
            },
            {
                knapp: 'Si at dette er din by',
                hjelp: 'De blir sinte. Folk ler og synes du er tøff',
                gjor: (g, h) => {
                    flyttInn(g, h.hus!, h.by!, -25);
                    g.omdomme(4);
                },
                svar: (h) =>
                    `${fornavn(h)} ser lenge på deg. «Det får vi se på», er alt du får til svar.`,
            },
            {
                knapp: 'Hils høflig',
                hjelp: 'Så får vi se hva slags naboer de er',
                gjor: (g, h) => flyttInn(g, h.hus!, h.by!, 0),
                svar: 'Dere nikker til hverandre over gata. Nå er dere to som selger her.',
            },
        ],
        merke: 'Nytt hus',
        logg: (g, h) => `${def(h).navn} åpnet et hus i ${by(g, h)}.`,
        fakta: 'En by hadde mange kjøpmenn som kjempet om de samme kundene. Ofte kom de fra samme familie, slik at en bror bodde i Lübeck og en annen i Riga.',
    },
    {
        id: 'veddemaal',
        tittel: 'Hvem kommer først?',
        slag: 'valg',
        bilde: ansikt,
        vekt: 1.6,
        dag: [0.2, 0.7],
        aar: 0.3,
        sted: (g) => {
            const r = etHus(g, (x) => x.forhold > -20 && x.skip.length > 0);
            return r && { hus: r.id, by: r.skip[0].b };
        },
        tekst: (g, h) =>
            `${leder(h)} slår i bordet. «Skipet mitt er i ${by(g, h)} før ditt! Skal vi vedde?» Alle på kroa ser på deg.`,
        valg: [
            {
                knapp: 'Vedd penger',
                hjelp: 'Vinner du, får du det dobbelte tilbake',
                koster: 80,
                gjor: (g, h) => {
                    h.vant = g.tall() < 0.55;
                    if (h.vant) g.s.mark += g.valgpris(80) * 2;
                    endre(g, h, 6);
                },
                svar: (h) =>
                    h.vant
                        ? `Skipet ditt glir inn en halv time før det andre. ${fornavn(h)} ler og betaler.`
                        : `Vinden snudde i siste liten. ${fornavn(h)} vant, og spanderer øl på deg.`,
            },
            {
                knapp: 'Bli med uten penger',
                hjelp: 'Det er for moro skyld',
                gjor: (g, h) => {
                    endre(g, h, 6);
                    g.omdomme(2);
                },
                svar: 'Halve byen står på kaia og heier. Etterpå husker ingen hvem som vant.',
            },
        ],
        merke: 'Veddemål',
        logg: (_, h) => `Du seilte om kapp med ${def(h).navn}.`,
    },
    {
        id: 'rykter-om-deg',
        tittel: 'Stygge rykter',
        slag: 'ond',
        bilde: ansikt,
        vekt: 1.8,
        aar: 0.7,
        sted: (g) => {
            const r = etHus(g, (x) => x.forhold < 4);
            const h = r?.hus[0];
            return r && h ? { hus: r.id, by: h.by } : null;
        },
        tekst: (g, h) =>
            `${leder(h)} forteller alle i ${by(g, h)} at du blander sand i saltet ditt. Det er ikke sant. Men noen tror på det.`,
        virkning: (h) => (h.valg === 2 ? { salg: 0.88 } : undefined),
        valg: [
            {
                knapp: 'La folk smake',
                hjelp: 'Gratis mat på torget. Ryktet dør',
                koster: 60,
                gjor: (g) => g.omdomme(5),
                svar: 'Folk spiser seg mette og ler av ryktet. Nå stoler de mer på deg enn før.',
            },
            {
                knapp: 'Si noe verre om dem',
                hjelp: 'De blir rasende, og du ser ikke bra ut',
                gjor: (g, h) => {
                    endre(g, h, -20);
                    g.omdomme(-3);
                    const r = rival(g, h.hus!);
                    if (r) r.mark -= 120 * g.dyrere;
                },
                svar: (h) => `Nå snakker hele byen om dere begge. ${fornavn(h)} taper også på det.`,
            },
            {
                knapp: 'Ikke bry deg',
                hjelp: 'Folk handler litt sjeldnere en stund',
                svar: 'Det går over. Rykter dør når ingen mater dem.',
            },
        ],
        merke: 'Rykter',
        logg: (_, h) => `${def(h).navn} spredte løgner om deg.`,
        fakta: 'En kjøpmann levde av at folk stolte på ham. Ble noen tatt i å lure kundene, kunne byen nekte dem å handle der.',
    },
    {
        id: 'lokker-arbeidere',
        tittel: 'De lokker arbeiderne dine',
        slag: 'ond',
        bilde: ansikt,
        vekt: 1.6,
        aar: 0.7,
        sted: (g) => {
            const r = etHus(g, (x) => x.forhold < 25 && !!sammeBy(g, x));
            return r && { hus: r.id, by: sammeBy(g, r)!.by };
        },
        tekst: (g, h) =>
            `${leder(h)} betaler folk i ${by(g, h)} bedre enn du gjør. Flere av arbeiderne dine vurderer å slutte.`,
        virkning: (h) => (h.valg === 2 ? { by: h.by, arbeid: { alt: 0.6 } } : undefined),
        valg: [
            {
                knapp: 'Gi dem mer lønn',
                hjelp: 'Alle blir hos deg',
                koster: 80,
                gjor: (g) => g.omdomme(4),
                svar: 'Arbeiderne kaster lua i været. Ingen vil slutte nå.',
            },
            {
                knapp: 'Be dem holde opp',
                hjelp: (g, h) =>
                    (rival(g, h.hus!)?.forhold ?? 0) >= 12
                        ? 'Dere er venner nok til det'
                        : 'Da må dere være bedre venner',
                kan: (g, h) => (rival(g, h.hus!)?.forhold ?? 0) >= 12,
                gjor: (g, h) => endre(g, h, -8),
                svar: (h) => `${fornavn(h)} sukker. «Greit. Men da skylder du meg en tjeneste.»`,
            },
            {
                knapp: 'La dem gå',
                hjelp: 'Alt arbeid i byen går saktere en stund',
                svar: 'Halvparten av plassene står tomme. Det tar tid å lære opp nye.',
            },
        ],
        merke: 'Få arbeidere',
        logg: (g, h) => `${def(h).navn} lokket på arbeiderne dine i ${by(g, h)}.`,
    },
    {
        id: 'rival-laan',
        tittel: 'En konkurrent i nød',
        slag: 'valg',
        bilde: ansikt,
        vekt: 1.5,
        aar: 1,
        sted: (g) => {
            const r = etHus(g, (x) => x.forhold > -30 && x.hus.length > 0);
            return r && { hus: r.id, by: r.hus[0].by };
        },
        tekst: (_, h) =>
            `${leder(h)} banker på sent en kveld. To skip er borte i stormen, og kista er tom. «Jeg spør ikke gjerne, men kan du hjelpe meg?»`,
        valg: [
            {
                knapp: 'Lån bort penger',
                hjelp: 'Du får dem igjen om et år, og litt til',
                koster: 100,
                gjor: (g, h) => endre(g, h, 20),
                svar: (h) =>
                    `${fornavn(h)} tar deg i hånda og holder den lenge. Slikt glemmer man ikke.`,
            },
            {
                knapp: 'Kjøp huset billig',
                hjelp: (g, h) => `Halv pris. Tomta i ${by(g, h)} blir ledig`,
                koster: 200,
                gjor: (g, h) => {
                    const r = rival(g, h.hus!);
                    const x = r?.hus.find((y) => y.by === h.by);
                    if (!r || !x) return;
                    r.forhold -= 10;
                    g.v.rivaler!.tatt++;
                    steng(g, r, x);
                },
                svar: (h) => `${fornavn(h)} legger nøkkelen på bordet uten et ord.`,
            },
            {
                knapp: 'Si nei',
                hjelp: 'De må klare seg selv',
                gjor: (g, h) => {
                    endre(g, h, -12);
                    const r = rival(g, h.hus!);
                    if (r) r.mark -= 250 * g.dyrere;
                },
                svar: (h) =>
                    `Døra smeller. Du hører skrittene til ${fornavn(h)} langt nedover gata.`,
            },
        ],
        merke: 'Lån',
        logg: (_, h) =>
            [
                `Du lånte penger til ${def(h).navn}.`,
                `Du kjøpte et hus billig av ${def(h).navn}.`,
                `${def(h).navn} ba om hjelp, men du sa nei.`,
            ][h.valg ?? 2],
        etter: (g, h) => {
            if (h.valg === 0) g.s.mark += Math.round(g.valgpris(100) * 1.4);
        },
        fakta: 'Kjøpmenn lånte ofte penger av hverandre og eide skip sammen. Da mistet ingen alt hvis ett skip sank.',
    },
    {
        id: 'felles-skip',
        tittel: 'Skal vi seile sammen?',
        slag: 'god',
        bilde: ansikt,
        vekt: 1.8,
        dag: [0.1, 0.6],
        aar: 0.9,
        sted: (g) => {
            const r = etHus(g, (x) => x.forhold >= 18);
            return r && { hus: r.id };
        },
        tekst: (_, h) =>
            `${leder(h)} har et forslag: «Skipene våre går samme vei. La dem seile i følge, så kommer de fortere fram, og ingen tør å røre dem.»`,
        virkning: (h) => (h.valg === 0 ? { skipfart: 1.25, last: 1.2 } : undefined),
        valg: [
            {
                knapp: 'Seil sammen',
                hjelp: 'Skipene er raskere og tar 20 % mer',
                koster: 40,
                gjor: (g, h) => endre(g, h, 8),
                svar: 'Seil etter seil stevner ut på rad. Det er et flott syn.',
            },
            {
                knapp: 'Ellers takk',
                hjelp: 'Du seiler helst alene',
                gjor: (g, h) => endre(g, h, -3),
                svar: (h) =>
                    `«Som du vil», sier ${fornavn(h)}. «Tilbudet står om du ombestemmer deg.»`,
            },
        ],
        merke: 'Felles seilas',
        logg: (_, h) =>
            h.valg === 0
                ? `Skipene dine seilte sammen med ${def(h).navn}.`
                : `Du sa nei til å seile sammen med ${def(h).navn}.`,
        fakta: 'Hansakjøpmenn seilte ofte i flokk. Mange skip sammen var vanskeligere å angripe for sjørøvere.',
    },
];
