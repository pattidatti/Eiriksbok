// Slaget om igjen på femten sekunder, med strekene hver avdeling gikk, og stedet der det snudde.

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Pause, Play } from 'lucide-react';
import { Bord, RundKnapp } from './bord';
import { Effekter } from './effekter';
import { useLerret } from './lerret';
import { useSkjermform } from './skjerm';
import { Vaer } from './Vaer';
import { LYD } from './lyd';
import type { Opptak } from './opptak';
import type { Slag } from './sim';
import { lagModellbord } from './stiler/modellbord';
import { hentTerreng, rensTerreng, Tegner } from './tegn';
import { BREDDE } from './terreng';
import type { Kart } from './typer';

const VARER = 15;
/** Rundt vendepunktet går det saktere, så eleven rekker å se det. */
const SAKTE = 0.4;
const NAER_VENDING = 6;
const SPOR = 24;

export function Reprise({
    opptak,
    slag,
    kart,
    storrelse,
    onLukk,
}: {
    opptak: Opptak;
    slag: Slag;
    kart: Kart;
    storrelse: number;
    onLukk: () => void;
}) {
    const { lengde } = opptak;
    const vending = useMemo(() => opptak.vendepunkt(slag), [opptak, slag]);
    const lerretRef = useRef<HTMLCanvasElement>(null);
    const kartRef = useRef<HTMLDivElement>(null);
    const tidRef = useRef(0);
    const [tid, setTid] = useState(0);
    const [gaar, setGaar] = useState(true);
    const gaarRef = useRef(true);
    const spill = (paa: boolean) => {
        if (paa && tidRef.current >= lengde) tidRef.current = 0;
        gaarRef.current = paa;
        setGaar(paa);
    };
    useLerret(lerretRef);
    const form = useSkjermform();

    useEffect(() => {
        const lerret = lerretRef.current!;
        const ctx = lerret.getContext('2d')!;
        const stil = lagModellbord();
        const grunn = hentTerreng(stil, kart);
        kartRef.current!.prepend(grunn);
        const tegner = new Tegner(grunn, stil);
        const fx = new Effekter();
        const valgte = new Set<number>();
        let forrige = performance.now();
        let sist = 0;
        let nesteVis = 0;
        let ropt = false;
        let ramme = 0;
        const bilde = (naa: number) => {
            ramme = requestAnimationFrame(bilde);
            // Klokka kan ligge litt foran bildet når terrenget nettopp er malt.
            const dt = Math.max(0, Math.min(0.1, (naa - forrige) / 1000));
            forrige = naa;
            const ved = vending && Math.abs(tidRef.current - vending.tid) < NAER_VENDING;
            if (gaarRef.current) {
                tidRef.current = Math.min(
                    lengde,
                    tidRef.current + dt * Math.max(2, lengde / VARER) * (ved ? SAKTE : 1)
                );
                if (tidRef.current >= lengde) {
                    gaarRef.current = false;
                    setGaar(false);
                }
            }
            const t = tidRef.current;
            if (t < sist) {
                // Tilbake i tid: marka skal være ren, og soldatene stå der de sto.
                rensTerreng(grunn, kart);
                tegner.glem();
                ropt = t > (vending?.tid ?? 0);
            }
            sist = t;
            const naaSlag = opptak.slagVed(slag, t);
            const r = kartRef.current!.getBoundingClientRect();
            const px = lerret.width / lerret.clientWidth;
            const skala = (r.width / BREDDE) * px;
            ctx.setTransform(skala, 0, 0, skala, r.left * px, r.top * px);
            const visning = { valgte, oppstilling: false, soneX: 0, storrelse };
            tegner.tegn(ctx, naaSlag, visning, dt, naa / 1000);
            // Sporene ligger under soldatene.
            ctx.save();
            ctx.globalCompositeOperation = 'destination-over';
            ctx.lineCap = ctx.lineJoin = 'round';
            ctx.lineWidth = 5;
            for (const e of slag.enheter) {
                const spor = opptak.spor(e.id, t, SPOR);
                ctx.strokeStyle = e.side === 0 ? '#8fc0ff' : '#ff9a7d';
                for (let i = 1; i < spor.length; i++) {
                    ctx.globalAlpha = (i / spor.length) ** 1.5 * 0.75;
                    ctx.beginPath();
                    ctx.moveTo(spor[i - 1].x, spor[i - 1].y);
                    ctx.lineTo(spor[i].x, spor[i].y);
                    ctx.stroke();
                }
            }
            ctx.restore();
            const hvem = vending?.id === undefined ? undefined : naaSlag.enheter[vending.id];
            if (ved && hvem) {
                const puls = 46 * storrelse + Math.sin(naa / 130) * 5;
                for (const [farge, bredde] of [
                    ['#1c120a', 9],
                    ['#ffdf6b', 5],
                ] as const) {
                    ctx.strokeStyle = farge;
                    ctx.lineWidth = bredde;
                    ctx.beginPath();
                    ctx.arc(hvem.x, hvem.y, puls, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }
            if (vending && !ropt && t >= vending.tid) {
                ropt = true;
                LYD[slag.vinner === 0 ? 'bra' : 'aau']();
            }
            fx.tegn(ctx, dt);
            if (naa > nesteVis) {
                nesteVis = naa + 80;
                setTid(t);
            }
        };
        ramme = requestAnimationFrame(bilde);
        return () => {
            cancelAnimationFrame(ramme);
            grunn.remove();
        };
    }, [kart, lengde, opptak, slag, storrelse, vending, form]);

    const x = (s: number) => (s / Math.max(1, lengde)) * 100;
    /** Blått er andelen eleven har av det som er igjen. Rødt er resten. */
    const flate = opptak.prover
        .map((p) => `L ${x(p.tid)} ${100 - (p.kraft[0] / (p.kraft[0] + p.kraft[1] || 1)) * 100}`)
        .join(' ');
    const vises = vending && Math.abs(tid - vending.tid) < NAER_VENDING;
    return (
        <Bord
            venstre={
                <RundKnapp navn="Tilbake" onClick={onLukk}>
                    <ArrowLeft size={23} />
                </RundKnapp>
            }
            kartRef={kartRef}
            foran={
                <>
                    <canvas
                        ref={lerretRef}
                        className="absolute inset-0 h-full w-full"
                        role="img"
                        aria-label="Opptak av slaget"
                    />
                    <Vaer kart={kart} letter={1} />
                </>
            }
            over={
                <div className="fh-topp">
                    <p key={String(vises)} className="fh-boble fh-lite" aria-live="polite">
                        {vises
                            ? vending.id === undefined
                                ? vending.tekst
                                : `Her snudde det: ${vending.tekst}`
                            : 'Slik gikk slaget'}
                    </p>
                </div>
            }
            bunn={
                <div className="fh-lite fh-brett flex shrink-0 items-center justify-center gap-4">
                    <RundKnapp
                        navn={gaar ? 'Stopp' : 'Spill av'}
                        onClick={() => {
                            LYD.trykk();
                            spill(!gaar);
                        }}
                    >
                        {gaar ? <Pause size={22} /> : <Play size={22} />}
                    </RundKnapp>
                    <div className="fh-tidslinje">
                        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                            <rect width="100" height="100" fill="#c23a2b" />
                            <path d={`M 0 100 ${flate} L 100 100 Z`} fill="#3f82e0" />
                            <path d="M 0 50 H 100" stroke="#fff" strokeOpacity="0.35" />
                        </svg>
                        {vending && (
                            <span
                                className="fh-vending"
                                style={{ left: `${x(vending.tid)}%` }}
                                title="Her snudde det"
                            />
                        )}
                        <span className="fh-naa" style={{ left: `${x(tid)}%` }} />
                        <input
                            type="range"
                            min={0}
                            max={lengde}
                            step={0.5}
                            value={tid}
                            aria-label="Tid i slaget"
                            onChange={(e) => {
                                spill(false);
                                tidRef.current = Number(e.target.value);
                                setTid(tidRef.current);
                            }}
                        />
                    </div>
                    <button type="button" className="fh-knapp" onClick={onLukk}>
                        Ferdig
                    </button>
                </div>
            }
        />
    );
}
