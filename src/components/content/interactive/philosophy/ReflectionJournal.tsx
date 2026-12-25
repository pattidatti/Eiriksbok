import { findQuestConfig } from '../../../../data/philosophy/questRegistry';
import { usePhilosophyProfile } from '../../../../hooks/usePhilosophyProfile';
import { Section } from '../../../ui/Headings';

/**
 * Tenkedagboken: elevens egne svar på refleksjonsspørsmålene, samlet per samtale.
 * Vises ikke før det finnes minst ett svar.
 */
export function ReflectionJournal() {
    const { reflections } = usePhilosophyProfile();

    const entries = Object.entries(reflections)
        .map(([questId, answers]) => ({
            questId,
            title: findQuestConfig(questId)?.title ?? questId,
            answers: (answers ?? []).filter((r) => r && r.a.trim()),
        }))
        .filter((e) => e.answers.length > 0);

    if (entries.length === 0) return null;

    return (
        <Section title="Tenkedagboka di">
            <div className="grid items-start gap-4 lg:grid-cols-2">
                {entries.map((entry) => (
                    <article key={entry.questId} className="rounded-flate bg-band p-5 sm:p-6">
                        <h3 className="mb-3 text-kort text-blekk">{entry.title}</h3>
                        <dl className="space-y-3">
                            {entry.answers.map((r, i) => (
                                <div key={i}>
                                    <dt className="text-under text-dempet">{r.q}</dt>
                                    <dd className="leading-relaxed">{r.a}</dd>
                                </div>
                            ))}
                        </dl>
                    </article>
                ))}
            </div>
        </Section>
    );
}
