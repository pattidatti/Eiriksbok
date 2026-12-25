import { useNavigate } from 'react-router-dom';
import { profileHref, type ProfileView } from '../../features/religion-nav/links';
import { loadVisitedDimensions } from '../../features/religion-nav/progress';
import { SelectField } from '../ui/Choices';
import { DIMENSIONS } from './dimensionMeta';

export interface SwitcherReligion {
    id: string;
    name: string;
    /** Har religionen en profil, eller finnes den bare som artikler? */
    hasProfile: boolean;
}

interface ReligionSwitcherProps {
    religions: SwitcherReligion[];
    activeId: string;
    /** Spørsmålet og visningen følger med til neste religion. */
    dim: string;
    visning: ProfileView;
}

/** Nedtrekksliste for å gå rett til en annen religion. */
export function ReligionSwitcher({ religions, activeId, dim, visning }: ReligionSwitcherProps) {
    const navigate = useNavigate();

    const nameOf = ({ id, name, hasProfile }: SwitcherReligion) => {
        // Hjulet viser alt hvor langt eleven er kommet i den som er åpen.
        if (visning !== 'profil' || !hasProfile || id === activeId) return name;
        const read = loadVisitedDimensions(id).size;
        return read > 0 ? `${name} (${read} av ${DIMENSIONS.length} lest)` : name;
    };

    return (
        <SelectField
            label="Bytt religion"
            value={activeId}
            onChange={(id) => {
                const next = religions.find((r) => r.id === id);
                if (!next) return;
                navigate(
                    profileHref(id, { dim, visning: next.hasProfile ? visning : 'leksjoner' })
                );
            }}
            options={religions.map((r) => ({ id: r.id, label: nameOf(r) }))}
        />
    );
}
