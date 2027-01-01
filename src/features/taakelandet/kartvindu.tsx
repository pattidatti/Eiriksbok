// Kartet: et ark du bretter ut. Landet du har sett, er malt. Resten er bare antydet i blyant.

import { useEffect, useRef, useState } from 'react';
import { Tegning } from './drakt/blekk';
import { Tegn } from './drakt/tegn';
import { trollhjornet } from './drakt/troll';
import { Ark, RAND, type Syn } from './kart/ark';
import { STEDENE } from './kart/byplan';
import { Hvemliste } from './kart/hvemliste';
import { Merkelag, rose } from './kart/merkelag';
import type { Boks } from './kart/navneplass';
import { iByen, velgSted } from './finnfram';
import { lyd } from './lyd';
import { gjor } from './regler/spiller';
import { BYRADIUS, KANT } from './regler/kart';
import type { Spill } from './spill';

/** Meter per piksel på skjermen, fra torget i byen til hele landet. */
const NAER = 0.1,
    LANGT = 26,
    /** Så mye av landet du ser når du ikke ser på byen. */
    LANDET = 5,
    /**
     * Arket tegnes så mange piksler forbi kanten. Når du drar eller forstørrer, flytter vi bare det ferdige
     * bildet, og tegner på nytt først når kanten nærmer seg eller kartet har stått stille et øyeblikk.
     */
    MARG = 112;
/** `rom` er kartet inne i kartrommet. Der handler det om landet, så byen kommer ikke fram av seg selv. */
export const Kart = ({ s, rom }: { s: Spill; rom?: boolean }) => {
    const bunn = useRef<HTMLCanvasElement>(null),
        topp = useRef<HTMLCanvasElement>(null),
        syn = useRef<Syn>({ x: 0, z: 0, m: 5 }),
        /** Dit kartet er på vei. Null når eleven styrer selv. */
        mot = useRef<Syn | null>(null),
        fingre = useRef(new Map<number, { x: number; y: number }>()),
        dratt = useRef(0),
        [lag] = useState(() => new Merkelag(s)),
        [ark] = useState(() => new Ark(s.samfunn.kart, s.by)),
        /** Er det byen du ser på nå? Da står lista ved siden av. */
        [byen, settByen] = useState(() => !rom && iByen(s)),
        visByen = useRef(() => {}),
        byttet = useRef(-1e9);
    useEffect(() => {
        // Nå vet eleven at bykartet finnes.
        if (byen) gjor(s.sp, 'bykart');
    }, [byen, s]);
    useEffect(() => {
        const c = bunn.current!,
            d = topp.current!,
            g = c.getContext('2d', { alpha: false })!,
            o = d.getContext('2d')!,
            K = s.samfunn.kart,
            v = syn.current,
            start = s.inngang ?? s.jeg;
        // Omtrent like mye av landet på en telefon som på en stor skjerm.
        Object.assign(v, {
            x: start.x,
            z: start.z,
            m: Math.max(3.2, Math.min(8.5, 4300 / c.clientWidth)),
        });
        let villeByen = !rom && iByen(s);
        let r = 0,
            tegnet = '',
            sist = 0,
            /** Utsnittet arket sist ble tegnet fra, og hva som var på det. */
            arket = { x: 0, z: 0, m: 1 },
            innhold = '',
            arktid = 0,
            forrige = '',
            flytt = 0,
            maalt = -1e9;
        /** Tittelen og knappene ligger oppå arket når kartet er brettet helt ut. */
        const finnFaste = () => {
            const o = d.getBoundingClientRect();
            const vindu = d.closest('.taake-vindu'),
                liste = vindu?.querySelector('.taake-finnhvem')?.getBoundingClientRect();
            // Lista står til venstre på brede skjermer, og nederst på smale.
            lag.dekke = {
                v: liste && liste.height > o.height * 0.6 ? liste.right - o.left : 0,
                h: 0,
                b: liste && liste.height <= o.height * 0.6 ? o.bottom - liste.top : 0,
            };
            lag.faste = [
                ...(vindu?.querySelectorAll('header > *, .kartknapper, .taake-finnhvem') ?? []),
            ]
                .map((q) => q.getBoundingClientRect())
                .map((q): Boks => [
                    q.left - o.left,
                    q.top - o.top,
                    q.right - o.left,
                    q.bottom - o.top,
                ])
                .filter((q) => q[2] > q[0] && q[3] > 0);
        };
        /** Torget og husene rundt, midt i den delen av arket som ikke er dekket av lista. */
        const byutsnitt = (): Syn => {
            const { v: V, b: B } = lag.dekke,
                // Tittelen ligger over lista når den står til venstre. Knappene er alltid til høyre.
                topp = V ? 24 : 58,
                H = 56,
                bredde = c.clientWidth - V - H,
                hoyde = c.clientHeight - B - topp,
                meg = s.hule ? 0 : Math.hypot(s.jeg.x, s.jeg.z),
                // Du skal være med på tegningen selv, så lenge du er innenfor muren.
                // Ved siden av lista er det smalt, så husene ytterst trenger litt mer luft.
                r = Math.max(V ? 39 : 33, meg < BYRADIUS ? meg + 6 : 0),
                m = Math.max(NAER, (2 * r) / Math.max(120, Math.min(bredde, hoyde)));
            return { x: ((H - V) / 2) * m, z: ((B - topp) / 2) * m, m };
        };
        visByen.current = () => {
            byttet.current = performance.now();
            mot.current =
                syn.current.m < STEDENE
                    ? { x: 0, z: 0, m: LANDET }
                    : { ...byutsnitt(), x: 0, z: 0 };
            // Lista kommer først når byen er nær. Da vet vi hvor mye av arket som er fritt.
            villeByen = mot.current.m < STEDENE;
        };
        const tegn = (naa: number) => {
            r = requestAnimationFrame(tegn);
            const px = Math.min(2, devicePixelRatio),
                b = c.clientWidth,
                h = c.clientHeight,
                m = mot.current;
            if (!b || !h) return;
            if (d.width !== Math.round(b * px) || d.height !== Math.round(h * px)) {
                d.width = Math.round(b * px);
                d.height = Math.round(h * px);
                c.width = Math.round((b + 2 * MARG) * px);
                c.height = Math.round((h + 2 * MARG) * px);
                // Vinduet er dratt større eller mindre, så knappene og lista har flyttet seg.
                maalt = -1e9;
                innhold = '';
            }
            const naer = v.m < STEDENE && Math.hypot(v.x, v.z) < BYRADIUS + 40;
            settByen(!rom && (naer || (villeByen && !mot.current && !tegnet)));
            if (naa - maalt > 1000 || villeByen) {
                maalt = naa;
                finnFaste();
            }
            if (villeByen && (lag.dekke.v || lag.dekke.b)) {
                // Første gang står byen der med en gang. Siden glir kartet dit.
                if (tegnet) mot.current = byutsnitt();
                else Object.assign(v, byutsnitt());
                villeByen = false;
            }
            if (m) {
                v.x += (m.x - v.x) * 0.2;
                v.z += (m.z - v.z) * 0.2;
                v.m *= (m.m / v.m) ** 0.2;
                if (Math.hypot(m.x - v.x, m.z - v.z) < v.m && Math.abs(m.m / v.m - 1) < 0.01)
                    mot.current = null;
            }
            hold(v, b, h);
            K.tegn(tegnet ? 7 : 1);
            const arkflate = { g, b: b + 2 * MARG, h: h + 2 * MARG, px };
            // Arket først, så vinduet åpner med en gang. Skogen og fjellene kommer i neste bilde.
            if (!tegnet) {
                ark.tegn(arkflate, v, [], true);
                arket = { ...v };
                lag.tegn({ g: o, b, h, px }, v, naa, b < 560);
                tegnet = 'arket';
                return;
            }
            const syn = `${v.x} ${v.z} ${v.m}`,
                nytt = `${syn} ${K.versjon} ${K.grunn.versjon} ${d.width} ${d.height}`,
                flyttet = nytt !== tegnet;
            if (syn !== forrige) flytt = naa;
            forrige = syn;
            tegnet = nytt;
            // Så mye er det ferdige bildet større og forskjøvet i forhold til utsnittet du ser nå.
            let k = arket.m / v.m,
                dx = (arket.x - v.x) / v.m,
                dy = (arket.z - v.z) / v.m;
            const paaArk = `${K.versjon} ${K.grunn.versjon}`,
                utenfor =
                    k < 0.7 ||
                    k > 1.45 ||
                    Math.abs(dx) > (k * (b + 2 * MARG) - b) / 2 ||
                    Math.abs(dy) > (k * (h + 2 * MARG) - h) / 2,
                stille = naa - flytt > 120 && (k !== 1 || dx !== 0 || dy !== 0);
            // Mens skogen og fjellene blir klare, er det nok å male dem inn noen ganger i sekundet.
            if (!innhold || utenfor || stille || (paaArk !== innhold && naa - arktid > 250)) {
                ark.tegn(arkflate, v, lag.opptatt(v, b + 2 * MARG, h + 2 * MARG));
                arket = { ...v };
                innhold = paaArk;
                arktid = naa;
                k = 1;
                dx = dy = 0;
            }
            c.style.transform = `translate(${dx}px, ${dy}px) scale(${k})`;
            if (!flyttet && naa - sist < 80) return;
            sist = naa;
            lag.tegn({ g: o, b, h, px }, v, naa, b < 560);
        };
        tegn(performance.now());
        const hjul = (e: WheelEvent) => {
            e.preventDefault();
            mot.current = null;
            const q = d.getBoundingClientRect();
            zoomVed(
                v,
                Math.exp(e.deltaY * 0.0012),
                e.clientX - q.left - q.width / 2,
                e.clientY - q.top - q.height / 2
            );
        };
        d.addEventListener('wheel', hjul, { passive: false });
        return () => {
            cancelAnimationFrame(r);
            d.removeEventListener('wheel', hjul);
        };
    }, [s, ark, lag, rom]);
    const zoom = (k: number) => {
        const v = mot.current ?? syn.current;
        mot.current = { ...v, m: Math.min(LANGT, Math.max(NAER, v.m * k)) };
        lyd('klikk');
    };
    const velg = (id: string) => {
        // Kartet er akkurat byttet. Et dobbelttrykk skal ikke velge det som tilfeldigvis kom under fingeren.
        if (performance.now() - byttet.current < 700) return;
        // Er pila på vei dit, er du ferdig med kartet.
        if (velgSted(s, id)) s.lukkOverste();
    };
    const trykket = (cx: number, cy: number) => {
        const q = topp.current!.getBoundingClientRect(),
            v = syn.current,
            px = cx - q.left,
            py = cy - q.top,
            pil = lag.felt.find((f) => Math.hypot(f.x - px, f.y - py) < 30),
            x = v.x + (px - q.width / 2) * v.m,
            z = v.z + (py - q.height / 2) * v.m,
            m = s.samfunn.merke,
            sted = lag.steder.find(
                (q) => Math.abs(q.x - px) < q.b + 5 && Math.abs(q.y - py) < q.h + 5
            );
        if (sted) return velg(sted.q.id);
        lyd('klikk');
        // Pilene i kanten tar deg dit de peker.
        if (pil) return void (mot.current = { ...pil.til, m: v.m });
        // Trykker du på byen, kommer du nærmere, så du ser hvor alle er.
        if (!rom && v.m >= STEDENE && Math.hypot(x, z) < Math.max(BYRADIUS, 26 * v.m))
            return visByen.current();
        // eslint-disable-next-line react-hooks/immutability -- spillet er ikke React-tilstand
        s.samfunn.merke = m && Math.hypot(m.x - x, m.z - z) < 24 * v.m ? null : { x, z };
    };
    return (
        <div className={`taake-kart ${byen ? 'medliste' : ''}`}>
            <div className="arket">
                <canvas ref={bunn} style={{ inset: -MARG }} />
            </div>
            <canvas
                ref={topp}
                onPointerDown={(e) => {
                    if (!fingre.current.size) dratt.current = 0;
                    fingre.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
                    e.currentTarget.setPointerCapture(e.pointerId);
                    mot.current = null;
                }}
                onPointerMove={(e) => {
                    const F = fingre.current,
                        p = F.get(e.pointerId),
                        v = syn.current;
                    if (!p) return;
                    const n = F.size,
                        [a, b] = [...F.values()],
                        for_ = n > 1 ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
                    v.x -= ((e.clientX - p.x) * v.m) / n;
                    v.z -= ((e.clientY - p.y) * v.m) / n;
                    dratt.current += Math.abs(e.clientX - p.x) + Math.abs(e.clientY - p.y);
                    p.x = e.clientX;
                    p.y = e.clientY;
                    if (n > 1) {
                        const q = e.currentTarget.getBoundingClientRect();
                        zoomVed(
                            v,
                            for_ / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)),
                            (a.x + b.x) / 2 - q.left - q.width / 2,
                            (a.y + b.y) / 2 - q.top - q.height / 2
                        );
                        dratt.current += 10;
                    }
                }}
                onPointerUp={(e) => {
                    if (fingre.current.size === 1 && dratt.current < 8)
                        trykket(e.clientX, e.clientY);
                    fingre.current.delete(e.pointerId);
                }}
                onPointerCancel={(e) => fingre.current.delete(e.pointerId)}
            />
            <Tegning className="troll" tegn={trollhjornet} navn="kartroll" />
            <Tegning className="rose" tegn={rose} navn="kartrose" />
            {byen && <Hvemliste s={s} velg={velg} />}
            <div className="kartknapper">
                {!rom && (
                    <button
                        type="button"
                        aria-label={byen ? 'Vis landet' : 'Vis Klokkeheim'}
                        data-navn={byen ? 'Vis landet' : 'Vis Klokkeheim'}
                        data-mus
                        onClick={() => {
                            visByen.current();
                            lyd('klikk');
                        }}
                    >
                        <Tegn n={byen ? 'kart' : 'torg'} />
                    </button>
                )}
                <button type="button" aria-label="Nærmere" onClick={() => zoom(0.62)}>
                    <Tegn n="pluss" />
                </button>
                <button type="button" aria-label="Lenger unna" onClick={() => zoom(1.6)}>
                    <Tegn n="minus" />
                </button>
                <button
                    type="button"
                    aria-label="Finn meg"
                    onClick={() => {
                        const { x, z } = s.inngang ?? s.jeg;
                        mot.current = { x, z, m: Math.min(syn.current.m, 5) };
                        lyd('klikk');
                    }}
                >
                    <Tegn n="finn" />
                </button>
            </div>
        </div>
    );
};
/** Forstørrer rundt et punkt, så det du peker på, blir stående. */
const zoomVed = (v: Syn, k: number, dx: number, dy: number) => {
    const m = Math.min(LANGT, Math.max(NAER, v.m * k));
    v.x += dx * (v.m - m);
    v.z += dy * (v.m - m);
    v.m = m;
};
/** Du kan ikke dra kartet ut av arket. */
const hold = (v: Syn, b: number, h: number) => {
    const akse = (p: number, a: number, c: number, halv: number) =>
        c - a <= halv * 2 ? (a + c) / 2 : Math.min(c - halv, Math.max(a + halv, p));
    v.m = Math.min(
        v.m,
        Math.max((KANT.x1 - KANT.x0 + RAND * 2) / b, (KANT.z1 - KANT.z0 + RAND * 2) / h, NAER)
    );
    v.x = akse(v.x, KANT.x0 - RAND, KANT.x1 + RAND, (b / 2) * v.m);
    v.z = akse(v.z, KANT.z0 - RAND, KANT.z1 + RAND, (h / 2) * v.m);
};
