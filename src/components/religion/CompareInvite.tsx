import { useComparisonManifest } from '../../features/comparison/manifest';
import { compareHref } from '../../features/religion-nav/links';
import { suggestedPartners } from '../../features/religion-nav/religionPairs';
import { Pill } from '../ui/Pill';
import type { DimensionMeta } from './dimensionMeta';

interface CompareInviteProps {
    religionId: string;
    dimension: DimensionMeta;
}

/** Forslag til hvem det er verdt å sammenligne med, på det samme spørsmålet. */
export function CompareInvite({ religionId, dimension }: CompareInviteProps) {
    const { data } = useComparisonManifest();
    const religions = data?.religions ?? [];
    const partners = suggestedPartners(
        religionId,
        dimension.key,
        religions.map((r) => r.id)
    );
    const nameOf = (id: string) => religions.find((r) => r.id === id)?.name ?? id;

    return (
        <section>
            <h3 className="mb-3 text-kort text-blekk">Sammenlign med</h3>
            <div className="flex flex-wrap gap-2">
                {partners.map((id) => (
                    <Pill key={id} size="liten" to={compareHref([religionId, id], dimension.key)}>
                        {nameOf(id)}
                    </Pill>
                ))}
                <Pill size="liten" to={compareHref([religionId], dimension.key)}>
                    Velg selv
                </Pill>
            </div>
        </section>
    );
}
