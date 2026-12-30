// Går noe galt i ett vindu, skal ikke hele spillet falle. Da lukkes vinduet, og eleven spiller videre.

import { Component, type ReactNode } from 'react';
import type { Spill } from './spill';
import type { Vinduslag } from './stand';

type Props = { s: Spill; v: Vinduslag; children: ReactNode };
export class Vern extends Component<Props, { feil: boolean }> {
    state = { feil: false };
    static getDerivedStateFromError() {
        return { feil: true };
    }
    componentDidCatch(feil: unknown) {
        const { s, v } = this.props;
        console.error('Et vindu i Tåkelandet falt ut', feil);
        s.lukk(v);
        s.tavle.si('Det vinduet virket ikke akkurat nå. Prøv igjen.', 'varsel');
    }
    render() {
        return this.state.feil ? null : this.props.children;
    }
}
