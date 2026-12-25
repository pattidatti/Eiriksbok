// Menyen i Pengeliv: de elleve modulene i tre grupper. Selve menyen er den
// samme som på fagsidene, så den blir en nedtrekksliste på telefon av seg selv.

import {
    Briefcase,
    CreditCard,
    Hourglass,
    House,
    LayoutDashboard,
    PieChart,
    PiggyBank,
    Receipt,
    TrendingUp,
    Users,
    Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SideMenu } from '../../../components/ui/SideMenu';
import type { ModulDefinisjon, ModulId } from '../types';

// Bare ikonene menyen faktisk bruker importeres, så vi ikke drar inn hele
// lucide-biblioteket i pakka.
const IKONER: Record<string, LucideIcon> = {
    'layout-dashboard': LayoutDashboard,
    receipt: Receipt,
    wallet: Wallet,
    'credit-card': CreditCard,
    'piggy-bank': PiggyBank,
    'pie-chart': PieChart,
    'trending-up': TrendingUp,
    hourglass: Hourglass,
    briefcase: Briefcase,
    house: House,
    users: Users,
};

interface SidemenyProps {
    moduler: ModulDefinisjon[];
    aktiv: ModulId;
    onVelg: (id: ModulId) => void;
}

export function Sidemeny({ moduler, aktiv, onVelg }: SidemenyProps) {
    return (
        <SideMenu
            label="Velg del"
            active={aktiv}
            onSelect={(id) => onVelg(id as ModulId)}
            items={moduler.map(({ id, navn, gruppe, ikon }) => {
                const Ikon = IKONER[ikon] ?? LayoutDashboard;
                return {
                    id,
                    label: navn,
                    group: gruppe,
                    icon: <Ikon className="h-4.5 w-4.5 shrink-0" />,
                };
            })}
        />
    );
}
