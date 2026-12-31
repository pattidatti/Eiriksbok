// Vakta skal ta det groveste og de vanlige triksene, og la vanlige navn og ord være i fred.

import { describe, expect, it } from 'vitest';
import { ETTERNAVN, FORNAVN, ROP } from './navn';
import { chatfeil, navnefeil, navnelikt, stellNavn, stellTekst } from './ordvakt';

// prettier-ignore
const NAVN = [
    'Ola', 'Kari', 'Odd', 'Randi', 'Simen', 'Tore', 'Thore', 'Fanny', 'Annalise', 'Hans', 'Knut', 'Sondre', 'Håkon', 'Åse', 'Øyvind',
    'Ærlend', 'Bjørn-Erik', 'Anne Marie', 'Mohammed', 'Muhammad', 'Fatima', 'Aisha', 'Isis', 'Yusuf', 'Zeynep', 'Phuong', 'Nguyen',
    'Dung', 'Kuldeep', 'Wojciech', 'Łukasz', 'Zoë', 'José', 'Jürgen', 'Pippi', 'Titt', 'Titan', 'Assad', 'Hassan', 'Cassandra',
    'Horn', 'Horten', 'Pikkarainen', 'Dritan', 'Fisher', 'Analena', 'Sexe', 'Kåre', 'Balder', 'Puttesen', 'Rolf',
    "O'Brien", 'Drage', 'Lyn', 'Mørke', 'Ravn Svart', 'Niger', 'Sluttmann', 'Kysten',
];
describe('navnet', () => {
    it('slipper gjennom vanlige navn, og alle spillet foreslår', () => {
        const ok = NAVN;
        for (const n of ok) expect(navnefeil(n), n).toBe('');
        for (const a of FORNAVN) for (const b of ETTERNAVN) expect(erGreit(`${a} ${b}`)).toBe(true);
    });
    it('stopper grove navn, også med triks', () => {
        for (const n of [
            'Fitte',
            'Fi Tte',
            'Fi t te',
            'FITTTTE',
            'Fítte',
            'Store Kuk',
            'Hitler',
            'Pakkis',
            'Hore-Per',
            'Jævla Per',
            'Lærer',
            'Ｆｕｃｋ',
        ])
            expect(navnefeil(stellNavn(n)), n).toBe('ord');
    });
    it('vil ha to til seksten bokstaver', () => {
        expect(navnefeil('A')).toBe('kort');
        for (const n of [
            'Per123',
            'A'.repeat(17),
            'Per!',
            '<b>Per</b>',
            'Пётр',
            'P\u200Be r',
            '😀😀',
        ])
            expect(navnefeil(n), n).toBe('tegn');
        expect(stellNavn('  per   olav ')).toBe('Per olav');
    });
    it('ser at to navn er like', () => {
        expect(navnelikt('Glad Tiur', 'glad  tiur')).toBe(true);
        expect(navnelikt('Åse', 'Ase')).toBe(false);
    });
});
const erGreit = (n: string) => n.length > 16 || navnefeil(n) === '';
describe('chatten', () => {
    it('lar vanlig prat være', () => {
        for (const t of [
            ...ROP,
            'hei! hvor er du?',
            'kom til brua, jeg har 12 steiner og 340 mynter',
            'er du snart sluttt??',
            'kyss den frosken da',
            'fy faen den var svær',
            'vi må drepe den kongen',
            'jeg plukker sopper, sopp og bær',
            'hvilket fag har vi nå',
            'niger er et land',
            'jeg er homofil',
            'homo sapiens',
            'i 1488 var det annerledes',
            'gg 😀👍🏽 <3',
            'hva er kl? 14.30',
            'å rape er ekkelt',
            'dette er kult ass!!',
        ])
            expect(chatfeil(stellTekst(t)), t).toBe('');
    });
    it('stopper det groveste og triksene', () => {
        for (const t of [
            'din fitte',
            'f1tt3',
            'f i t t e',
            'f.i.t.t.e',
            'fit te',
            'fiiiitte',
            'FITTETRYNE',
            'din h0re!',
            'hore!!!',
            'kuk!',
            'f u c k',
            'motherfucker',
            'n1gg3r',
            'nigggger',
            'drep deg',
            'DREP  DEG',
            'kys',
            'kill yourself',
            '$ex',
            'p0rno',
            '🖕',
            'f 1 t t 3',
            'kurwa',
            'jævla homo',
        ])
            // prettier-ignore
            expect(chatfeil(stellTekst(t)), t).toBe('ord');
    });
    it('stopper lenker, telefonnumre og bokstaver den ikke kan lese', () => {
        for (const t of ['se https://x.y', 'gå til kul.com', 'ring 912 34 567', 'ola@skole.no'])
            expect(chatfeil(t), t).toBe('kontakt');
        expect(chatfeil('фитте')).toBe('tegn');
        // Pyntebokstaver, og et usynlig tegn midt i ordet.
        expect(chatfeil('𝐟𝐮𝐜𝐤')).toBe('tegn');
        expect(chatfeil('fu\u200Bck')).toBe('tegn');
    });
    it('gjør teksten til én linje, og ikke for lang', () => {
        expect(stellTekst(' a\n\n b\t')).toBe('a b');
        expect(stellTekst('a'.repeat(500))).toHaveLength(100);
    });
    it('bruker nesten ingen tid', () => {
        const fra = performance.now();
        for (let i = 0; i < 1000; i++) chatfeil('a a a a a fi fi '.repeat(6) + i);
        expect(performance.now() - fra).toBeLessThan(1500);
    });
});
