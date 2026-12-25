import { useLens } from '../../features/religion-nav/links';
import { Choices } from '../ui/Choices';
import { DIMENSIONS } from './dimensionMeta';

/**
 * De sju spørsmålene som runde valg. Valget ligger i `?dim=` og følger eleven mellom
 * religionsrommet, profilen, temaene og sammenligningen.
 */
export function LensRail() {
    const { dim, setDim } = useLens();
    return (
        <Choices
            label="Velg et spørsmål"
            listOnPhone
            value={dim}
            onChange={setDim}
            options={DIMENSIONS.map((d) => ({ id: d.key, label: d.question }))}
        />
    );
}
