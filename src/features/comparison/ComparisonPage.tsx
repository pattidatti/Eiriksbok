import React, { useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { PageSkeleton } from '../../components/Skeleton';
import { useComparisonManifest, fetchJsonAsset } from './manifest';
import { EntityPicker } from './EntityPicker';
import { ComparisonMatrix } from './ComparisonMatrix';
import { ComparisonCell } from './ComparisonCell';
import { ComparisonTasks } from './ComparisonTasks';
import { readStoredLens, storeLens } from '../religion-nav/links';
import { nameInText } from '../religion-nav/names';
import { LoadError } from './LoadError';
import { Choices } from '../../components/ui/Choices';
import { ReligionHeader } from '../../components/religion/ReligionHeader';
import { DimensionWheel } from '../../components/religion/DimensionWheel';
import { DIMENSIONS, type DimensionKey } from '../../components/religion/dimensionMeta';
import type {
    ComparisonDomainConfig,
    ComparisonEntity,
    ComparisonMatrixData,
    ManifestEntity,
} from './types';

interface ComparisonPageProps {
    config: ComparisonDomainConfig;
    /**
     * Avslutningen på siden. Tar imot utvalget og linsen, slik at «Videre
     * herfra» kan navngi nettopp de religionene eleven har på skjermen i
     * stedet for å tilby generiske lenker.
     */
    footerExtra?: (context: { selected: string[]; dim: string }) => React.ReactNode;
}

const ALL_DIMENSIONS = new Set<DimensionKey>(DIMENSIONS.map((d) => d.key));

const GRID_BY_COUNT: Record<number, string> = {
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2',
};

export const ComparisonPage: React.FC<ComparisonPageProps> = ({ config, footerExtra }) => {
    const manifestQuery = useComparisonManifest();
    const [searchParams, setSearchParams] = useSearchParams();

    const availableEntities: ManifestEntity[] = useMemo(() => {
        const list = manifestQuery.data?.[config.manifestKey] ?? [];
        // Kun entiteter som faktisk har dimensjonsdata kan sammenlignes
        return list.filter((e) => Object.keys(e.dimensions).length > 0);
    }, [manifestQuery.data, config.manifestKey]);

    const availableIds = useMemo(
        () => new Set(availableEntities.map((e) => e.id)),
        [availableEntities]
    );

    const selected: string[] = useMemo(() => {
        const fromUrl = (searchParams.get('velg') ?? '')
            .split(',')
            .map((s) => s.trim())
            .filter((id) => availableIds.has(id));
        // Tom URL -> hele standardutvalget. Ellers: fyll opp til minimum,
        // slik at ?velg=<én filosof> (f.eks. fra Odyssey) også fungerer.
        if (fromUrl.length === 0) {
            return config.defaultSelected
                .filter((id) => availableIds.has(id))
                .slice(0, config.maxSelected);
        }
        const base = [...fromUrl];
        for (const id of config.defaultSelected) {
            if (base.length >= config.minSelected) break;
            if (availableIds.has(id) && !base.includes(id)) base.push(id);
        }
        return base.slice(0, config.maxSelected);
    }, [searchParams, availableIds, config]);

    const toggleEntity = useCallback(
        (id: string) => {
            const next = selected.includes(id)
                ? selected.filter((s) => s !== id)
                : [...selected, id];
            setSearchParams(
                (params) => {
                    params.set('velg', next.join(','));
                    return params;
                },
                { replace: true }
            );
        },
        [selected, setSearchParams]
    );

    const entityQueries = useQueries({
        queries: selected.map((id) => ({
            queryKey: ['comparison-entity', config.domain, id],
            queryFn: () => config.fetchEntity(id),
            staleTime: Infinity,
        })),
    });

    const entities = entityQueries
        .map((q) => q.data)
        .filter((e): e is ComparisonEntity => Boolean(e));
    const entitiesLoading = entityQueries.some((q) => q.isLoading);

    // ?dim=<nøkkel> er fasit så lenge siden står åpen: andre sider lenker rett
    // inn på én dimensjon, og fanebytte skrives tilbake til URL-en slik at
    // lenken eleven deler eller bokmerker beholder linsen.
    const activeDimKey = useMemo(() => {
        const fromUrl = searchParams.get('dim');
        if (config.dimensions.some((d) => d.key === fromUrl)) return fromUrl as string;
        // Kom eleven hit uten `dim`, arves linsen fra forrige side i økta.
        const stored = config.domain === 'religion' ? readStoredLens() : null;
        if (stored && config.dimensions.some((d) => d.key === stored)) return stored;
        return config.dimensions[0].key;
    }, [searchParams, config]);

    const setActiveDimKey = useCallback(
        (key: string) => {
            storeLens(key);
            setSearchParams(
                (params) => {
                    params.set('dim', key);
                    return params;
                },
                { replace: true }
            );
        },
        [setSearchParams]
    );
    const activeDim = config.dimensions.find((d) => d.key === activeDimKey) ?? config.dimensions[0];

    // --- Sammenligningsmatrisen ---
    const { data: matrix } = useQuery({
        queryKey: ['comparison-matrix', config.domain],
        queryFn: () =>
            config.matrixUrl
                ? fetchJsonAsset<ComparisonMatrixData>(config.matrixUrl)
                : Promise.resolve(null),
        staleTime: Infinity,
    });
    const matrixRows = matrix?.dimensions?.[activeDim.key] ?? [];

    if (manifestQuery.isLoading) return <PageSkeleton />;

    if (manifestQuery.isError || availableEntities.length === 0) {
        return <LoadError onRetry={() => manifestQuery.refetch()} />;
    }

    const gridClass = GRID_BY_COUNT[Math.min(Math.max(entities.length, 2), 4)];

    const dimensionChoices = (
        <Choices
            label={config.wheelLens ? 'Velg et spørsmål' : 'Velg tema'}
            listOnPhone
            value={activeDimKey}
            onChange={setActiveDimKey}
            options={config.dimensions.map((d) => ({ id: d.key, label: d.question ?? d.label }))}
        />
    );

    return (
        <div className="flex flex-col gap-8 pt-1 pb-18 lg:gap-9">
            <ReligionHeader
                title={config.title}
                text={config.intro}
                active={config.wheelLens ? 'sammenlign' : undefined}
            />

            <div className="grid items-start gap-8 lg:grid-cols-[280px_1fr] lg:gap-10">
                <div className="flex flex-col gap-7">
                    {config.wheelLens ? (
                        <>
                            <div className="hidden lg:block">
                                <DimensionWheel
                                    religionName="Spørsmålet"
                                    color="var(--color-aksent)"
                                    selected={activeDimKey as DimensionKey}
                                    visited={ALL_DIMENSIONS}
                                    available={ALL_DIMENSIONS}
                                    onSelect={setActiveDimKey}
                                    mode="picker"
                                    maxWidth={280}
                                />
                            </div>
                            <div className="lg:hidden">{dimensionChoices}</div>
                        </>
                    ) : (
                        dimensionChoices
                    )}
                    <EntityPicker
                        label={config.domain === 'religion' ? 'Velg religioner' : 'Velg filosofer'}
                        entities={availableEntities}
                        selected={selected}
                        onToggle={toggleEntity}
                        maxSelected={config.maxSelected}
                        minSelected={config.minSelected}
                    />
                </div>

                <div className="flex min-w-0 flex-col gap-8">
                    <div>
                        <h2 className="text-seksjon text-blekk">
                            {activeDim.question ?? activeDim.label}
                        </h2>
                        {activeDim.blurb && <p className="mt-1 text-dempet">{activeDim.blurb}</p>}
                    </div>

                    {!entitiesLoading && matrixRows.length > 0 && (
                        <ComparisonMatrix rows={matrixRows} entities={entities} />
                    )}

                    {entitiesLoading ? (
                        <div className={`grid ${gridClass} gap-6`}>
                            {selected.map((id) => (
                                <div
                                    key={id}
                                    className="h-64 animate-pulse rounded-flate bg-band"
                                />
                            ))}
                        </div>
                    ) : (
                        <div className={`grid ${gridClass} gap-x-6 gap-y-10`}>
                            {entities.map((entity) => {
                                const detailLink = `${config.detailLink(entity.id)}?dim=${activeDim.key}`;
                                return (
                                    <article key={entity.id} className="flex min-w-0 flex-col">
                                        <div className="mb-3 flex min-h-11 items-center justify-between gap-2 border-b-2 border-blekk">
                                            <h3 className="text-xl font-bold text-blekk">
                                                <Link
                                                    to={detailLink}
                                                    className="focus-ring rounded no-underline hover:underline"
                                                >
                                                    {entity.name}
                                                </Link>
                                            </h3>
                                            {entities.length > config.minSelected && (
                                                <button
                                                    type="button"
                                                    onClick={() => toggleEntity(entity.id)}
                                                    aria-label={`Fjern ${entity.name}`}
                                                    className="focus-ring flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-dempet hover:bg-pille hover:text-blekk"
                                                >
                                                    <X size={18} />
                                                </button>
                                            )}
                                        </div>
                                        <ComparisonCell
                                            // Ny tekst starter alltid sammenfoldet
                                            key={activeDim.key}
                                            content={entity.dimensions[activeDim.key]}
                                            card={entity.cards?.[activeDim.key]}
                                            compact={entities.length === 4}
                                            articleLinks={
                                                config.articleLinks && manifestQuery.data
                                                    ? config.articleLinks(
                                                          manifestQuery.data,
                                                          entity.id,
                                                          activeDim.key
                                                      )
                                                    : undefined
                                            }
                                            detailLink={detailLink}
                                            detailLabel={`Mer om ${nameInText(entity.name)}`}
                                        />
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    {!entitiesLoading && entities.length >= 2 && (
                        <ComparisonTasks
                            // Remount ved dimensjons-/utvalgsbytte nullstiller runde og oppgaver
                            key={`${activeDim.key}:${entities.map((e) => e.id).join(',')}`}
                            config={config}
                            dimension={activeDim}
                            entities={entities}
                            matrixRows={matrixRows}
                        />
                    )}
                </div>
            </div>

            {footerExtra?.({ selected, dim: activeDimKey })}
        </div>
    );
};
