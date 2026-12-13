import * as THREE from 'three';

/** Felles 3D-hjelpere for bordet: dempet glidning og stoler per beat. */

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}
export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export type Modus = 'nasser' | 'union' | 'ledere' | 'idag';

export const FARGE = {
    egypt: '#d97706',
    syria: '#15803d',
    irak: '#7c3aed',
    libya: '#0e7490',
    saudi: '#a16207',
    noytral: '#a8a29e',
    leder: '#eab308',
    rod: '#b91c1c',
};

/** Målet for én stol på én beat. */
export interface StolMal {
    id: string;
    x: number;
    z: number;
    /** Retning stolen ser (radianer om y). */
    rot: number;
    farge: string;
    skala: number;
    synlig: boolean;
    /** Lyser (gløder) for å vise at den er i fokus. */
    lys?: boolean;
    /** Høy rygg: lederplassen. */
    hoy?: boolean;
    /** Startplass på x når visualen monteres på denne beaten (stolene glir sammen). */
    fraX?: number;
    /** Sekunder ut i beaten før lyset tennes. */
    lysForsinkelse?: number;
}

const mot = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);

function stol(
    id: string,
    x: number,
    z: number,
    farge: string,
    ekstra: Partial<StolMal> = {}
): StolMal {
    return { id, x, z, rot: mot(x, z, 0, 0), farge, skala: 1, synlig: true, ...ekstra };
}

/** Sideplassene ved langbordet (bordet går langs x, fra -5 til 5). */
const SIDE: [number, number][] = [
    [-3, 2.3],
    [0, 2.3],
    [3, 2.3],
    [-3, -2.3],
    [0, -2.3],
    [3, -2.3],
];
const sideRot = (z: number) => (z > 0 ? Math.PI : 0);
const HODE: [number, number] = [-6.6, 0];

export function stolerFor(modus: Modus, beat: number): StolMal[] {
    switch (modus) {
        case 'nasser': {
            const egyptHode = beat >= 4;
            const ut: StolMal[] = SIDE.slice(1).map(([x, z], i) => {
                const vend = beat >= 4 ? mot(x, z, HODE[0], HODE[1]) : sideRot(z);
                const samlet = beat >= 5;
                return {
                    id: `n${i}`,
                    x: samlet ? x * 0.7 : x,
                    z,
                    rot: vend,
                    farge: FARGE.noytral,
                    skala: 1,
                    synlig: true,
                };
            });
            ut.push({
                id: 'egypt',
                x: egyptHode ? HODE[0] : SIDE[0][0],
                z: egyptHode ? HODE[1] : SIDE[0][1],
                rot: egyptHode ? Math.PI / 2 : Math.PI,
                farge: FARGE.egypt,
                skala: egyptHode ? 1.2 : 1,
                synlig: true,
                lys: beat === 4,
            });
            return ut;
        }
        case 'union': {
            const egyptStor = beat >= 2 && beat <= 3;
            return [
                {
                    id: 'egypt',
                    x: -1.1,
                    fraX: beat === 0 ? -4.5 : undefined,
                    z: -1.6,
                    rot: 0,
                    farge: FARGE.egypt,
                    skala: egyptStor ? 1.55 : 1,
                    synlig: true,
                    hoy: beat >= 1,
                },
                {
                    id: 'syria',
                    x: beat >= 4 ? 5.4 : 1.1,
                    fraX: beat === 0 ? 4.5 : undefined,
                    z: beat >= 4 ? -2.4 : -1.6,
                    rot: beat >= 4 ? 0.6 : 0,
                    farge: beat === 3 ? FARGE.rod : FARGE.syria,
                    skala: egyptStor ? 0.7 : 1,
                    synlig: true,
                },
            ];
        }
        case 'ledere': {
            const plass: Record<string, [number, number]> = {
                egypt: SIDE[0],
                irak: SIDE[3],
                syria: SIDE[5],
                libya: SIDE[2],
                n1: SIDE[1],
                n2: SIDE[4],
            };
            const ved: Record<string, [number, number]> = {
                egypt: [-5.4, 1.5],
                irak: [-5.4, -1.5],
                syria: [-4.1, -2.0],
                libya: [-4.1, 2.0],
            };
            const fram = (id: string) =>
                (beat === 1 && id === 'egypt') ||
                (beat >= 2 && beat <= 3 && id === 'irak') ||
                (beat === 3 && (id === 'syria' || id === 'libya'));
            const ut: StolMal[] = Object.entries(plass).map(([id, [x, z]]) => {
                const f = fram(id);
                const [px, pz] = f ? ved[id] : [x, z];
                const farge = (FARGE as Record<string, string>)[id] ?? FARGE.noytral;
                return {
                    id,
                    x: px,
                    z: pz,
                    rot: f ? mot(px, pz, HODE[0], HODE[1]) : sideRot(z),
                    farge,
                    skala: 1,
                    synlig: true,
                };
            });
            ut.push({
                id: 'leder',
                x: HODE[0],
                z: HODE[1],
                rot: Math.PI / 2,
                farge: FARGE.leder,
                skala: 1.25,
                synlig: true,
                hoy: true,
            });
            return ut;
        }
        case 'idag': {
            const ut: StolMal[] = [];
            const n = 22;
            const r = 5.6;
            for (let i = 0; i < n; i++) {
                const a = (i / n) * Math.PI * 2 + Math.PI / 2;
                const x = Math.cos(a) * r;
                const z = Math.sin(a) * r;
                const id = i === 4 ? 'irak' : i === 18 ? 'syria' : i === 0 ? 'saudi' : `l${i}`;
                const farge =
                    id === 'irak'
                        ? FARGE.irak
                        : id === 'syria'
                          ? FARGE.syria
                          : id === 'saudi'
                            ? FARGE.saudi
                            : '#c4a77d';
                let synlig = beat >= 2;
                if (id === 'irak' || id === 'syria') synlig = true;
                // 2011: lyset går fra stol til stol og blir stående
                const k = LYS_REKKE.indexOf(i);
                const lys = beat === 4 && k >= 0;
                ut.push(
                    stol(id, x, z, farge, {
                        synlig,
                        lys,
                        lysForsinkelse: k >= 0 ? k * LYS_STEG : 0,
                    })
                );
            }
            return ut;
        }
    }
}

/** Rekkefølgen lyset går rundt bordet i 2011, og tiden mellom hvert hopp. */
export const LYS_REKKE = [11, 12, 10, 13, 9, 14, 8, 15];
export const LYS_STEG = 0.45;
