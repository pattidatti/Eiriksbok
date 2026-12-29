// Det som er tegnet rett på lufta: livet, kjempa og navnet på stedet.

import { useEffect, useLayoutEffect, useRef } from 'react';
import { FARGE as F } from './farger';
import { etterTur, lerret, medSkygge, skarphet, type G } from './lerret';
import { aasen, motiv, omriss, type Kjempe, type Motiv } from './motiv';
import { nyPenn, rn, strek } from './penn';
import { Viskes } from './viskes';

/** Et bilde som viskes ut. Måler plassen sin, og tegnes på nytt bare hvis den endrer seg. */
const Utvisket = ({
    andel,
    slag,
    hel,
    rest,
    pensel = false,
    fra,
}: {
    andel: number;
    /** Nytt slag gir en ny tegning. */
    slag: string;
    hel: (b: number, h: number) => HTMLCanvasElement;
    rest: (b: number, h: number) => HTMLCanvasElement;
    pensel?: boolean;
    /** Så mye av bredden står til livet er slutt. */
    fra?: (b: number, h: number) => number;
}) => {
    const el = useRef<HTMLCanvasElement>(null),
        bilde = useRef<Viskes | null>(null),
        naa = useRef(andel);
    useLayoutEffect(() => {
        const c = el.current!;
        let sist = '';
        const lag = () => {
            const b = c.clientWidth,
                h = c.clientHeight;
            if (!b || !h || sist === `${b} ${h}`) return;
            sist = `${b} ${h}`;
            bilde.current?.slutt();
            bilde.current = new Viskes(c, hel(b, h), rest(b, h), pensel, fra?.(b, h));
            bilde.current.sett(naa.current);
        };
        lag();
        const o = new ResizeObserver(lag);
        o.observe(c);
        return () => {
            o.disconnect();
            bilde.current?.slutt();
        };
        // Tegningen lages på nytt bare når den er en annen, ikke hver gang livet endrer seg.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slag]);
    useEffect(() => {
        naa.current = andel;
        bilde.current?.sett(andel);
    }, [andel]);
    return <canvas ref={el} />;
};
/** Et bredt strøk rød tusj. */
const stroket = (b: number, h: number) =>
    medSkygge(
        b,
        h,
        (g) => {
            nyPenn(17);
            const t = 5,
                u = h - 5;
            for (let i = 0; i < 15; i++) {
                const y = t + ((u - t) * (i + 0.5)) / 15,
                    q = Math.abs(i - 7) / 7;
                strek(
                    g,
                    [
                        [4 + q * 4 + rn(0, 2), y],
                        [b * 0.4, y + rn(-0.8, 0.8)],
                        [b - 5 - q * 3 - rn(0, 4), y + rn(-0.8, 0.8)],
                    ],
                    (u - t) / 9,
                    ['#a8392c', '#96301f', '#b8483a', '#8a2a1f'][i % 4],
                    { ut: false }
                );
            }
            g.globalAlpha = 0.55;
            strek(
                g,
                [
                    [10, t + 2],
                    [b * 0.5, t + 1.4],
                    [b - 14, t + 2],
                ],
                1.1,
                '#f0b79a'
            );
        },
        3
    );
const linja = (b: number, h: number) =>
    medSkygge(b, h, (g) => {
        nyPenn(5);
        g.globalAlpha = 0.85;
        strek(
            g,
            [
                [4, h - 3.4],
                [b * 0.5, h - 2.8],
                [b - 3, h - 3.6],
            ],
            1.3,
            F.krem
        );
        for (let i = 0; i < 9; i++) {
            const x = b - 6 - i * 9;
            g.globalAlpha = 0.5 - i * 0.045;
            strek(
                g,
                [
                    [x, h - 6],
                    [x + 4, 6],
                ],
                0.9,
                F.krem
            );
        }
    });
export const Livstrek = ({ andel }: { andel: number }) => (
    <Utvisket andel={andel} slag="liv" hel={stroket} rest={linja} pensel />
);
/** Hodet ligger mørkt til kjempa er død. Bare ryggen viskes ut. */
export const Kjempeas = ({ slag, andel }: { slag: Kjempe; andel: number }) => (
    <Utvisket
        andel={andel}
        slag={slag}
        fra={(b, h) => (slag === 'leir' ? h * 0.9 : h * 2.2) / b}
        hel={(b, h) => medSkygge(b, h, (g) => aasen(g, slag, b, h), 4)}
        rest={(b, h) => medSkygge(b, h, (g) => omriss(g, slag, b, h), 4)}
    />
);
/** Motivet på begge sider av et navn, og streken det står på. */
export const Stedsmotiv = ({ slag, navn }: { slag: Motiv; navn: string }) => {
    const el = useRef<HTMLCanvasElement>(null);
    useLayoutEffect(() => {
        const c = el.current!,
            b = c.clientWidth,
            h = c.clientHeight,
            // Tittelen står i midten. Motivet får det som er igjen på hver side.
            tekst = (c.nextElementSibling as HTMLElement).offsetWidth,
            side = Math.max(34, Math.min(h * 1.7, (b - tekst) / 2 - 10));
        const t = medSkygge(b, h, (g) => {
            const y = h - 12;
            motiv(g, slag, b, y, side, h - 24);
            strek(
                g,
                [
                    [2, y + 1],
                    [b * 0.3, y],
                    [b * 0.7, y + 1.4],
                    [b - 2, y],
                ],
                1.5,
                F.krem
            );
        });
        c.width = t.width;
        c.height = t.height;
        c.getContext('2d')!.drawImage(t, 0, 0);
    }, [slag, navn]);
    return <canvas ref={el} />;
};
const tegnet = new Map<string, HTMLCanvasElement>();
/** Et lerret for det som tegnes en gang. Med `navn` venter det på tur, og spares til neste gang. */
export const Tegning = ({
    className,
    tegn,
    navn,
}: {
    className: string;
    tegn: (g: G, b: number, h: number) => void;
    navn?: string;
}) => {
    const el = useRef<HTMLCanvasElement>(null);
    useLayoutEffect(() => {
        const c = el.current!,
            b = c.clientWidth,
            h = c.clientHeight,
            k = `${navn} ${b} ${h} ${skarphet()}`;
        if (!b || !h) return;
        let borte = false;
        const vis = () => {
            if (borte) return;
            const t = tegnet.get(k) ?? lerret(b, h, (g) => tegn(g, b, h));
            if (navn) tegnet.set(k, t);
            c.width = t.width;
            c.height = t.height;
            c.getContext('2d')!.drawImage(t, 0, 0);
        };
        if (navn && !tegnet.has(k)) etterTur(vis);
        else vis();
        return () => {
            borte = true;
        };
        // Tegningen er den samme hver gang.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return <canvas ref={el} className={className} />;
};
