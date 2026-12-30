import { readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import LYDER from './lydplan.json';
import PLAN from './musikkplan.json';
import { Musikkvelger, type Situasjon } from './musikk';

const MAPPE = 'public/audio/taakelandet';
const eng: Situasjon = {
    naa: 0,
    modus: 'gaa',
    hoyde: 0,
    fare: 0,
    klokke: 12,
    hule: false,
    dystert: false,
    by: 500,
    bygger: false,
    stupet: false,
    svevd: true,
    fart: 0,
};
/** Spiller av en rekke hendelser, ti ganger i sekundet, og svarer med stykket til slutt. */
const robot = () => {
    const v = new Musikkvelger();
    let t = 0;
    return (sek: number, o: Partial<Situasjon> = {}, topp = false) => {
        let ut = v.les({ ...eng, ...o, naa: t }, topp);
        for (let i = 0; i < sek * 10; i++) ut = v.les({ ...eng, ...o, naa: (t += 0.1) }, topp);
        return ut;
    };
};

describe('lydfilene i Tåkelandet', () => {
    const filer = readdirSync(MAPPE, { recursive: true })
        .map(String)
        .filter((f) => f.endsWith('.mp3'))
        .map((f) => f.replaceAll('\\', '/'));
    it('har alle filene i planen, og ingen til overs', () => {
        const plan = [
            ...Object.keys(LYDER).map((f) => `${f}.mp3`),
            ...[
                'vind',
                'fart',
                'bekk',
                'foss',
                'hav',
                'natt',
                'by',
                'ild',
                'hule',
                'regn',
                'tak',
            ].map((l) => `miljo-${l}.mp3`),
            ...Object.entries(PLAN).flatMap(([n, { deler, lag }]) =>
                deler.flatMap((d) => lag.map((l) => `musikk/${n}-${d}-${l}.mp3`))
            ),
        ];
        expect(filer.sort()).toEqual(plan.sort());
    });
    it('holder seg under ni megabyte, og er lett i det første minuttet', () => {
        const mb = (f: string[]) =>
            f.reduce((a, n) => a + statSync(`${MAPPE}/${n}`).size, 0) / 1024 / 1024;
        expect(mb(filer)).toBeLessThan(9);
        // Stupet og den første turen: tre biter av svevemusikken, effektene og to løkker med vind
        expect(
            mb(
                filer.filter(
                    (f) =>
                        /^musikk\/sveve-(bygg|topp|stille)/.test(f) ||
                        ['naer.mp3', 'steg.mp3', 'miljo-vind.mp3', 'miljo-fart.mp3'].includes(f)
                )
            )
        ).toBeLessThan(1.5);
    });
    it('har minst tre utgaver av det som høres hele tida', () => {
        const navn = Object.values(LYDER).flatMap((f) => Object.keys(f));
        for (const n of 'hugg tre stein steg_gress steg_jord steg_stein steg_tre bygg treff hopp lande vinge skvulp plukk sving'.split(
            ' '
        ))
            expect(navn.filter((q) => q.replace(/\d+$/, '') === n).length, n).toBeGreaterThan(2);
    });
});

describe('musikken i Tåkelandet', () => {
    it('følger de store øyeblikkene, og går tilbake til det vanlige etterpå', () => {
        const gaa = robot();
        expect(gaa(20).stykke).toBe('dag');
        // Rett etter en kamp reiser gården seg. Da er det fest med en gang, ikke kamp i seks sekunder til.
        expect(gaa(3, { fare: 1 }).stykke).toBe('fare');
        expect(gaa(0.2, { oyeblikk: 'fest' }).stykke).toBe('by');
        expect(gaa(0.2, { oyeblikk: 'stille', klokke: 21 }).stykke).toBeNull();
        expect(gaa(0.2, { oyeblikk: 'stort', klokke: 5.4 }).foran).toBe(true);
        expect(gaa(20).stykke).toBe('dag');
    });
    it('er stille på stupet, løfter seg i det første hoppet, og lar enga puste etterpå', () => {
        const gaa = robot();
        const ny = { svevd: false, stupet: true };
        expect(gaa(20, ny).stykke).toBe(null);
        const opp = gaa(0.1, { ...ny, modus: 'sveve', hoyde: 60 });
        expect(opp.stykke).toBe('sveve');
        expect(opp.kraft).toBeGreaterThan(1.5);
        expect(gaa(20, { modus: 'sveve', hoyde: 20 }).stykke).toBe('sveve');
        // Lander midt i toppen: melodien får komme hjem
        expect(gaa(6, {}, true).stykke).toBe('sveve');
        expect(gaa(1).stykke).toBe(null);
        expect(gaa(15).stykke).toBe(null);
        expect(gaa(15).stykke).toBe('dag');
    });
    it('spiller ikke den store musikken for hvert lille hopp', () => {
        const gaa = robot();
        gaa(10);
        expect(gaa(2, { modus: 'sveve', hoyde: 8 }).stykke).toBe('dag');
        expect(gaa(10, { modus: 'sveve', hoyde: 25 }).stykke).toBe('sveve');
        gaa(30);
        expect(gaa(10, { modus: 'sveve', hoyde: 25 }).stykke).toBe('dag');
    });
    it('følger stedet og klokka, men skifter ikke for hvert skritt over en grense', () => {
        const gaa = robot();
        expect(gaa(10).stykke).toBe('dag');
        expect(gaa(1, { by: 40 }).stykke).toBe('dag');
        expect(gaa(5, { by: 40 }).stykke).toBe('by');
        expect(gaa(10, { by: 80 }).stykke).toBe('by');
        expect(gaa(10, { by: 100 }).stykke).toBe('dag');
        expect(gaa(10, { klokke: 23 }).stykke).toBe('natt');
        expect(gaa(5, { hule: true }).stykke).toBe('hule');
        expect(gaa(5).stykke).toBe('dag');
        expect(gaa(6, { dystert: true }).stykke).toBe('hule');
        expect(gaa(5, { bygger: true }).stykke).toBe('hjem');
        expect(gaa(15).stykke).toBe('hjem');
        expect(gaa(20).stykke).toBe('dag');
    });
    it('går til kamp med en gang, holder ut til den er over, og puster ut etterpå', () => {
        const gaa = robot();
        gaa(10);
        expect(gaa(0.6, { fare: 0.8 }).stykke).toBe('fare');
        expect(gaa(4).stykke).toBe('fare');
        expect(gaa(4).stykke).toBe(null);
        expect(gaa(12).stykke).toBe('dag');
    });
});
