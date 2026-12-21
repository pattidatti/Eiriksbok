import { describe, expect, it } from 'vitest';
import { sidenokkel } from './analytics';

describe('sidenokkel', () => {
    it('lager nøkler for alle sider unntatt admin', () => {
        expect(sidenokkel('/')).toBe('forsiden');
        expect(sidenokkel('/historie/vikingtiden/')).toBe('historie_vikingtiden');
        expect(sidenokkel('/quiz-battle/play/1234')).toBe('quiz-battle_play');
        expect(sidenokkel('/admin/stats')).toBeNull();
    });
});
