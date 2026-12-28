// Tåkelandet (`/oving/taakelandet`): en stor, felles verden å utforske, bygge og slåss i.
// Konseptet: docs/Design documents/mmo-konsept.md

import { useEffect, useRef } from 'react';
import { useLayout } from '../../context/LayoutContext';
import { Spill } from './spill';

export function TaakelandetPage() {
    const { setHideHeader } = useLayout();
    const lerret = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        setHideHeader(true);
        return () => setHideHeader(false);
    }, [setHideHeader]);
    useEffect(() => {
        const s = new Spill(lerret.current!, true);
        if (import.meta.env.DEV) (window as unknown as { __taake: Spill }).__taake = s;
        s.start();
        return () => s.dispose();
    }, []);
    return <canvas ref={lerret} className="fixed inset-0 h-full w-full touch-none outline-none" />;
}
