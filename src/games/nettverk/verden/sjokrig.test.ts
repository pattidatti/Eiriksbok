import { describe, expect, it } from 'vitest';
import { erHav, naerHav, sjovei } from './hav';
import { hendelse } from './regi';
import { LYNNER, spill } from './robot';
import {
    beOmFred,
    bestillSkip,
    del,
    egne,
    etterSlaget,
    flaate,
    framme,
    havn,
    iHavn,
    kjopSkip,
    KONGENS,
    kongens,
    led,
    maalVed,
    seil,
    sjofeil,
    snu,
    STAL,
    startKrigen,
    stengt,
    styr,
    sundtoll,
    SUNDET,
    utenfor,
} from './sjokrig';
import { avgjor, brukKnep, type Ordre, nyttSlag, slagsteg, type Styrke, SVAR } from './sjoslag';
import type { Skipstype } from './tilstand';
import { Verden } from './verden';

/** Velger det første svaret som er gratis og lov. */
function svarGratis(g: Verden) {
    const h = g.kort!;
    g.svar(hendelse(h.id).valg.findIndex((v) => !v.koster && (!v.kan || v.kan(g, h))));
}
/** En verden der eleven har spilt noen år og har god råd. */
function verden(): Verden {
    let g!: Verden;
    spill(LYNNER[4], 5, 6, 0.2, (x) => (g = x));
    g.s.mark = 100000;
    return g;
}
const start = JSON.stringify(verden().s);
const ny = () => {
    const g = new Verden(JSON.parse(start));
    g.v.neste = 1e9;
    g.hendelser.length = 0;
    return g;
};
/** Lar tida gå til noe er sant. Gir typene på alt som skjedde. */
function til(g: Verden, sant: () => boolean, maks = 200) {
    const ut: string[] = [];
    for (let t = 0; t < maks && !sant(); t += 0.1) {
        if (g.kort) svarGratis(g);
        if (g.velger) g.velgAmbisjon(g.v.tilbud[0]);
        g.steg(0.1);
        ut.push(...g.hendelser.map((h) => h.type));
        g.hendelser.length = 0;
    }
    return ut;
}
const lik = (typer: Skipstype[], stil: Styrke['stil'], fra = 1): Styrke => ({
    skip: typer.map((type, i) => ({ id: i + fra, navn: `${i}`, type, hel: 1 })),
    knep: null,
    stil,
});

describe('havet', () => {
    it('vet hva som er sjø og hva som er land', () => {
        expect(erHav(SUNDET.x, SUNDET.y) || !!naerHav(SUNDET.x, SUNDET.y, 40)).toBe(true);
        const g = ny();
        expect(erHav(g.kart.by('luneburg').x, g.kart.by('luneburg').y)).toBe(false);
    });
    it('finner en vei mellom havnene som aldri går over land', () => {
        const g = ny();
        const byer = Object.keys(g.alleByer).filter((id) => !g.innland(id));
        for (const id of byer) {
            const v = sjovei(havn(g, 'lubeck'), havn(g, id));
            expect(v, id).not.toBeNull();
        }
        const v = sjovei(havn(g, 'lubeck'), havn(g, 'bergen'))!;
        let land = 0;
        for (let i = 2; i < v.length; i += 2)
            for (let u = 0; u <= 1; u += 0.1) {
                const [x, y] = [
                    v[i - 2] + (v[i] - v[i - 2]) * u,
                    v[i - 1] + (v[i + 1] - v[i - 1]) * u,
                ];
                if (!naerHav(x, y, 16)) land++;
            }
        expect(land).toBe(0);
    });
});

describe('slaget', () => {
    it('blir likt hver gang når starten er lik', () => {
        const s = { liker: 'skyt', lur: 0.3 } as const;
        const kjor = () =>
            avgjor(nyttSlag(lik(['kogge', 'snekke'], s), lik(['kogge', 'snekke'], s, 100), 7));
        expect(kjor()).toEqual(kjor());
    });
    it('har et svar på hver ordre, og svaret lønner seg', () => {
        const vinner = (a: Ordre, b: Ordre) => {
            let n = 0;
            for (let f = 1; f <= 40; f++) {
                const s = nyttSlag(
                    lik(['kogge', 'kogge', 'kogge'], { liker: a, lur: 0 }),
                    lik(['kogge', 'kogge', 'kogge'], { liker: b, lur: 0 }, 100),
                    f * 7919
                );
                while (s.ferdig === undefined) slagsteg(s, 0.1, [], [false, false]);
                if (s.ferdig === 0) n++;
            }
            return n;
        };
        for (const de of ['skyt', 'bord', 'lenk'] as const)
            expect(vinner(SVAR[de], de), `${SVAR[de]} mot ${de}`).toBeGreaterThan(24);
    });
    it('slutter alltid, også når ingen vil slåss', () => {
        const s = nyttSlag(
            lik(['holk'], { liker: 'lenk', lur: 0 }),
            lik(['holk'], { liker: 'lenk', lur: 0 }, 100),
            3
        );
        avgjor(s);
        expect(s.ferdig).toBeDefined();
        expect(s.tid).toBeLessThan(110);
    });
    it('lar et knep bli brukt én gang', () => {
        const a = lik(['kogge'], { liker: 'bord', lur: 0 });
        const s = nyttSlag({ ...a, knep: 'horn' }, lik(['kogge'], a.stil, 100), 5);
        expect(brukKnep(s, 0, [])).toBe(true);
        expect(s.mot[0]).toBeGreaterThan(0);
        expect(brukKnep(s, 0, [])).toBe(false);
    });
});

describe('flåtene', () => {
    it('gjør stedet til ordren', () => {
        const g = ny();
        kjopSkip(g, 'snekke');
        const lubeck = g.kart.by('lubeck');
        expect(maalVed(g, lubeck, 40)).toEqual({ slag: 'havn', by: 'lubeck' });
        expect(maalVed(g, { x: 1400, y: 960 }, 40)?.slag).toBe('vokt');
        expect(maalVed(g, g.kart.by('luneburg'), 10)).toBeNull();
        startKrigen(g);
        // Ligger flåten hans der, er det den vi møter. Ellers stenger vi havna
        const [k] = kongens(g);
        Object.assign(k, { x: 1400, y: 960, sti: [], maal: { slag: 'vokt' } });
        if (KONGENS in g.s.byer)
            expect(maalVed(g, g.kart.by(KONGENS), 40)).toEqual({ slag: 'steng', by: KONGENS });
        expect(maalVed(g, k, 40)).toEqual({ slag: 'jag', id: k.id });
    });
    it('kan deles, og blir én igjen i den samme havna', () => {
        const g = ny();
        for (let i = 0; i < 4; i++) kjopSkip(g, 'snekke');
        const [f] = egne(g);
        expect(f.skip).toHaveLength(4);
        seil(g, f.id, { slag: 'vokt' }, { x: 1400, y: 960 });
        til(g, () => framme(f));
        expect(del(g, f.id)).toBe(true);
        expect(egne(g).map((x) => x.skip.length)).toEqual([2, 2]);
        for (const x of egne(g)) seil(g, x.id, { slag: 'havn', by: 'lubeck' });
        til(g, () => egne(g).length === 1);
        expect(egne(g)[0].skip).toHaveLength(4);
        expect(sjofeil(g)).toEqual([]);
    });
    it('jager sjørøverne bort', () => {
        const g = ny();
        g.slippRovere('gotland', 2);
        for (let i = 0; i < 4; i++) kjopSkip(g, 'kogge');
        const [f] = egne(g);
        expect(seil(g, f.id, { slag: 'rovere', farvann: 'gotland' })).toBe(true);
        til(g, () => !!g.v.sjo!.slag);
        const tid = g.s.tid;
        g.steg(1);
        expect(g.s.tid).toBe(tid); // tida står til eleven har valgt
        const r = styr(g)!;
        expect(r.vant).toBe(true);
        expect(g.s.rovere.skip.gotland).toBe(0);
        expect(g.v.sjo!.slag).toBeUndefined();
        expect(sjofeil(g)).toEqual([]);
    });
    it('kan snu, og får seile hjem i fred', () => {
        const g = ny();
        g.slippRovere('gotland', 6);
        kjopSkip(g, 'snekke');
        const [f] = egne(g);
        seil(g, f.id, { slag: 'rovere', farvann: 'gotland' });
        til(g, () => !!g.v.sjo!.slag);
        expect(snu(g)).toBe(true);
        til(g, () => iHavn(f));
        expect(iHavn(f)).toBe(true);
    });
    it('får nye skip fra verftet når varene er der', () => {
        const g = ny();
        const by = g.s.byer.lubeck;
        const i = by.tomter.findIndex((t) => t) as number;
        by.tomter[i] = { ...by.tomter[i]!, slag: 'verft', trinn: 1, del: null, mangler: [] };
        expect(bestillSkip(g, 'lubeck', i, 'holk')).toBe(false);
        expect(bestillSkip(g, 'lubeck', i, 'snekke')).toBe(true);
        by.lager.ved = 20;
        const s = til(g, () => egne(g).length > 0, 60);
        expect(s).toContain('stabel');
        expect(egne(g)[0].skip[0].type).toBe('snekke');
    });
});

describe('krigen', () => {
    it('kan vinnes med å stenge København', () => {
        const g = ny();
        startKrigen(g);
        expect(kongens(g)).toHaveLength(1);
        const [k] = kongens(g);
        // Kongens flåte er slått ut av spill
        k.skip.length = 1;
        k.skip[0].hel = 0.1;
        for (let i = 0; i < 6; i++) kjopSkip(g, 'kogge');
        const f = [...egne(g)].sort((a, b) => b.skip.length - a.skip.length)[0];
        Object.assign(f, { ...utenfor(g, KONGENS), sti: [], maal: { slag: 'steng', by: KONGENS } });
        expect(stengt(g, KONGENS)).toBe(true);
        for (let n = 0; n < 4000 && g.v.sjo!.krig; n++) {
            if (g.v.sjo!.slag) styr(g);
            g.steg(0.1);
        }
        expect(g.v.sjo!.krig).toBeUndefined();
        g.steg(0.1);
        expect(g.v.hendelse?.id ?? g.v.sjo!.utfall).toMatch(/sund-vunnet|vunnet/);
    });
    it('gir toll når eleven ber om fred mens kongen leder', () => {
        const g = ny();
        startKrigen(g);
        g.v.sjo!.krig!.stilling = -40;
        beOmFred(g);
        expect(g.v.sjo!.krig).toBeUndefined();
        expect(kongens(g)).toHaveLength(0);
        til(g, () => g.kort?.id === 'sund-tapt', 2);
        expect(g.kort?.id).toBe('sund-tapt');
        g.svar(0);
        expect(sundtoll(g)).toBeGreaterThanOrEqual(0);
    });
    it('husker et slag som var i gang da spillet ble lukket', () => {
        const g = ny();
        startKrigen(g);
        const [f, k] = [egne(g)[0], kongens(g)[0]];
        Object.assign(f, { x: k.x, y: k.y, sti: [], maal: { slag: 'jag', id: k.id }, ro: 0 });
        k.maal = { slag: 'vokt' };
        til(g, () => !!g.v.sjo!.slag, 20);
        led(g);
        for (let i = 0; i < 40; i++) slagsteg(g.v.sjo!.slag!.felt!, 0.1);
        const h = new Verden(JSON.parse(JSON.stringify(g.s)));
        expect(h.v.sjo!.slag!.felt!.tid).toBeCloseTo(4, 0);
        avgjor(h.v.sjo!.slag!.felt!);
        expect(etterSlaget(h)).not.toBeNull();
        expect(sjofeil(h)).toEqual([]);
        expect(flaate(h, 99999)).toBeUndefined();
    });
    it('gjør vaktskipene i gamle lagringer til snekker', () => {
        const s = JSON.parse(start);
        delete s.verden.sjo;
        s.ruter[0].vakt = { d: 0, fra: s.ruter[0].a };
        const g = new Verden(s);
        expect(egne(g)[0].skip.map((x) => x.type)).toEqual(['snekke']);
        expect('vakt' in g.s.ruter[0]).toBe(false);
        g.steg(0.1);
        expect(STAL.maksFlaater).toBe(3);
    });
});
