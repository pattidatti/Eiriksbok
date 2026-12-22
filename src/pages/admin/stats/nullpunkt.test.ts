import { describe, expect, it } from 'vitest';
import { fraNullpunkt } from './nullpunkt';
import { tomStats } from './statsModel';

describe('fraNullpunkt', () => {
    it('bygger totalene bare av dager fra nullpunktet', () => {
        const dag = { sider: { a: 2 }, film: { f: { start: 1, scener: { '0': 1 } } } };
        const ut = fraNullpunkt(
            { ...tomStats(), views: { a: 999 }, daily: { '2026-12-01': dag, '2026-12-22': dag, '2026-12-23': dag } },
            '2026-12-22'
        );
        expect(ut.views).toEqual({ a: 4 });
        expect(ut.film.f).toEqual({ start: 2, scener: { '0': 2 } });
        expect(Object.keys(ut.daily)).toEqual(['2026-12-22', '2026-12-23']);
    });
});
