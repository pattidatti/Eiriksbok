import { memo, useMemo } from 'react';
import { geoNaturalEarth1, geoPath, type GeoPath } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { Kort, Overskrift, SvgFlate, Vis } from './Svg';

/**
 * Én sannhet for alle? Verdenskartet som bilde på debatten. Relativisme: hvert land i sin
 * egen farge (det riktige kommer an på kulturen). Objektivisme: hele verden i én farge (noe
 * er galt uansett hvor). «balanse»: fargene får være, men en felles kant rundt alle viser
 * verdiene som skal gjelde for alle.
 */

type Modus = 'debatt' | 'balanse';
type Farge = 'gra' | 'mange' | 'en';

const PALETT = [
    '#f59e0b',
    '#ec4899',
    '#8b5cf6',
    '#10b981',
    '#ef4444',
    '#3b82f6',
    '#eab308',
    '#14b8a6',
    '#f97316',
    '#a855f7',
];
const ANTARKTIS = '010';

const Land = memo(function Land({
    geographies,
    sti,
    farge,
    kant,
}: {
    geographies: GeoFeature[];
    sti: GeoPath;
    farge: Farge;
    kant: boolean;
}) {
    return (
        <>
            {geographies
                .filter((g) => String(g.id) !== ANTARKTIS)
                .map((g, i) => {
                    const n = Number(g.id) || i;
                    const fill =
                        farge === 'gra'
                            ? '#d6d3d1'
                            : farge === 'en'
                              ? '#0f766e'
                              : PALETT[(n * 7) % PALETT.length];
                    return (
                        <path
                            key={i}
                            d={sti(g as never) ?? ''}
                            fill={fill}
                            stroke={kant ? '#0f766e' : '#ffffff'}
                            strokeWidth={kant ? 6 : 1}
                            style={{ transition: 'fill 0.9s' }}
                        />
                    );
                })}
        </>
    );
});

export function EtikkVerdenskart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'debatt';
    const { geographies } = useFilmVerden();
    const sti = useMemo(() => {
        const proj = geoNaturalEarth1().fitExtent(
            [
                [40, 130],
                [1560, 870],
            ],
            { type: 'Sphere' } as never
        );
        return geoPath(proj);
    }, []);

    let farge: Farge;
    let overskrift: string;
    if (modus === 'debatt') {
        farge = beat === 0 ? 'gra' : beat === 2 || beat === 3 ? 'en' : 'mange';
        overskrift = [
            'Én sannhet for alle?',
            'Relativisme',
            'Objektivisme',
            'Objektivisme',
            'Relativismen: toleranse',
            'En vanlig innvending',
        ][Math.min(beat, 5)];
    } else {
        farge = 'mange';
        overskrift = [
            'En balanse',
            'Ulike måter å leve på',
            'Rettssamfunnene: noe skal gjelde for alle',
        ][Math.min(beat, 2)];
    }
    const kant = modus === 'balanse' && beat >= 2;
    const demp = (modus === 'balanse' && beat === 0) || (modus === 'debatt' && beat >= 5);

    return (
        <SvgFlate bakgrunn="#cfe3f1">
            <g opacity={demp ? 0.45 : 1}>
                <Land geographies={geographies} sti={sti} farge={farge} kant={kant} />
            </g>
            {modus === 'debatt' && (
                <>
                    <Vis vis={beat === 1}>
                        <Kort
                            x={800}
                            y={810}
                            tekst="Riktig kommer an på personen, gruppen eller kulturen"
                            str={34}
                        />
                    </Vis>
                    <Vis vis={beat === 2}>
                        <Kort
                            x={800}
                            y={810}
                            tekst="Visse handlinger er gale uansett hvor og når"
                            str={32}
                        />
                    </Vis>
                    <Vis vis={beat === 3}>
                        <Kort
                            x={800}
                            y={700}
                            tekst="Å pine et uskyldig barn: galt overalt"
                            str={32}
                            farge="#fee2e2"
                            kant="#b91c1c"
                        />
                        <Kort x={800} y={810} tekst="Grunnlag for menneskerettighetene" str={30} />
                    </Vis>
                    <Vis vis={beat === 4}>
                        <Kort
                            x={800}
                            y={810}
                            tekst="Kan forsvare respekt for at kulturer bestemmer selv"
                            str={34}
                        />
                    </Vis>
                    <Vis vis={beat >= 5}>
                        <Kort
                            x={800}
                            y={810}
                            tekst="Hvordan si at Holocaust var galt, uansett hva noen mente?"
                            str={33}
                            farge="#fee2e2"
                            kant="#b91c1c"
                        />
                    </Vis>
                </>
            )}
            {modus === 'balanse' && (
                <>
                    <Vis vis={beat === 0}>
                        <Kort x={800} y={810} tekst="De fleste moderne rettssamfunn" str={32} />
                    </Vis>
                    <Vis vis={beat === 1}>
                        <Kort x={800} y={810} tekst="Respekt for ulike levemåter" str={32} />
                    </Vis>
                    <Vis vis={beat >= 2}>
                        <Kort
                            x={800}
                            y={810}
                            tekst="For alle: retten til liv og frihet fra tortur"
                            str={32}
                            farge="#0f172a"
                            kant="#0f172a"
                            tekstFarge="#ffffff"
                        />
                    </Vis>
                </>
            )}
            <Overskrift tekst={overskrift} />
        </SvgFlate>
    );
}
