import { readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import LYDER from './lydplan.json';
import PLAN from './musikkplan.json';
import type { Musikkplan } from '../../lib/spillyd/dirigent';
import { BASEBIT, Musikkvelger, type Situasjon } from './musikk';
import { BASER } from './regler/baser';

const MAPPE = 'public/audio/taakelandet';
const eng: Situasjon = {
    naa: 0,
    modus: 'gaa',
    hoyde: 0,
    fare: 0,
    klokke: 12,
    hule: false,
    land: 'dal',
    base: -1,
    rir: false,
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
            ...Object.entries(PLAN as Musikkplan<string>).flatMap(
                ([n, { deler, lag = [], mangler }]) =>
                    deler.flatMap((d) =>
                        lag
                            .filter((l) => !mangler?.[d]?.includes(l))
                            .map((l) => `musikk/${n}-${d}-${l}.mp3`)
                    )
            ),
        ];
        expect(filer.sort()).toEqual(plan.sort());
    });
    it('holder seg under tretti megabyte, og er lett i det første minuttet', () => {
        const mb = (f: string[]) =>
            f.reduce((a, n) => a + statSync(`${MAPPE}/${n}`).size, 0) / 1024 / 1024;
        // Bitene hentes først når eleven er der de spilles. Ingen henter alt
        expect(mb(filer)).toBeLessThan(30);
        // Én bit med alle lagene er det som må fram før musikken kan begynne et nytt sted
        for (const [n, { deler }] of Object.entries(PLAN))
            for (const d of deler)
                expect(mb(filer.filter((f) => f.startsWith(`musikk/${n}-${d}-`))), d).toBeLessThan(
                    0.8
                );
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
    it('gir hvert land sitt eget stykke, og hver base sin egen melodi', () => {
        const landene = ['skog', 'kyst', 'fjell', 'ild', 'taake'] as const;
        for (const land of landene) {
            const gaa = robot();
            expect(gaa(6, { land }).stykke).toBe(land);
            // På sjøen spiller landet du kom fra, videre
            expect(gaa(20, { land: 'hav' }).stykke).toBe(land);
        }
        const hort = new Set<string>();
        for (const { i, navn } of BASER) {
            if (!i) continue;
            const bit = BASEBIT[i];
            expect(bit, navn).toBeTruthy();
            hort.add(bit);
            const stykke = Object.entries(PLAN).find(([, p]) =>
                (p.deler as string[]).includes(bit)
            )![0];
            const gaa = robot(),
                her = { land: (stykke === 'dag' ? 'dal' : stykke) as Situasjon['land'], base: i };
            const v = gaa(10, her);
            expect(v.stykke).toBe(stykke);
            expect(v.deler![0]).toBe(bit);
            // Ute igjen hører du landet, ikke basen
            expect(gaa(5, { land: her.land }).deler).not.toContain(bit);
        }
        expect(hort.size).toBe(BASER.length - 1);
    });
    it('lar landets egen musikk vokse når du løper og slåss, og gå videre etterpå', () => {
        const gaa = robot(),
            land = 'skog' as const;
        expect(gaa(10, { land })).toMatchObject({ stykke: 'skog', puls: 0, kamp: 0 });
        expect(gaa(1, { land, fart: 1 }).puls).toBeLessThan(0.2);
        expect(gaa(10, { land, fart: 1 }).puls).toBeGreaterThan(0.5);
        expect(gaa(10, { land, fart: 1, rir: true }).puls).toBeGreaterThan(0.9);
        const slaass = gaa(0.2, { land, fare: 0.8 });
        expect(slaass.stykke).toBe('skog');
        expect(slaass.kamp).toBeGreaterThan(0.6);
        expect(slaass.deler).not.toContain('stille');
        expect(gaa(8, { land })).toMatchObject({ stykke: 'skog', kamp: 0 });
        expect(gaa(1, { land, klokke: 23 }).deler![0]).toBe('natt');
    });
    it('gir sjefen sin egen musikk, som blir villere når den nesten er slått', () => {
        const gaa = robot(),
            i = { land: 'skog' as const, fare: 1 };
        expect(gaa(1, { ...i, sjef: 1 })).toMatchObject({ stykke: 'sjef', kamp: 0 });
        expect(gaa(1, { ...i, sjef: 0.3 })).toMatchObject({ stykke: 'sjef', kamp: 1 });
        // Så er det stille en stund, før skogen kommer tilbake
        expect(gaa(8, { land: 'skog' }).stykke).toBe(null);
        expect(gaa(20, { land: 'skog' }).stykke).toBe('skog');
    });
});
