import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { Choices } from '../components/ui/Choices';
import { Section } from '../components/ui/Headings';
import { ToolPage } from '../components/ui/ToolPage';

type ContentItem = {
    tittel: string;
    link: string;
    begrunnelse?: string;
};

type Goal = {
    id: string;
    nummer: number;
    kortNavn: string;
    tekst: string;
    merknad?: string;
    innhold: {
        artikler?: ContentItem[];
        stier?: ContentItem[];
        tidsreise?: ContentItem[];
        detektiv?: ContentItem[];
        spill?: ContentItem[];
        verktoy?: ContentItem[];
    };
};

type KjennetegnRow = {
    kategori: string;
    k2: string;
    k4: string;
    k6: string;
};

type KjennetegnNivaa = {
    id: 'k2' | 'k4' | 'k6';
    karakter: number;
    label: string;
    beskrivelse: string;
};

type Kjennetegn = {
    innledning: string;
    nivaaer: KjennetegnNivaa[];
    kategorier: KjennetegnRow[];
};

type CompetencyData = {
    subject: string;
    subjectLabel: string;
    lkCode: string;
    lkTitel: string;
    trinn: string;
    trinnLabel: string;
    merknad: string;
    kilde: { kompetansemaal: string; kjennetegn: string };
    goals: Goal[];
    kjennetegn: Kjennetegn;
};

const KINDS: { id: keyof Goal['innhold']; label: string }[] = [
    { id: 'stier', label: 'Læringsstier' },
    { id: 'artikler', label: 'Artikler' },
    { id: 'tidsreise', label: 'Tidsreiser' },
    { id: 'detektiv', label: 'Detektivsaker' },
    { id: 'spill', label: 'Spill' },
    { id: 'verktoy', label: 'Verktøy' },
];

const countContent = (goal: Goal): number =>
    Object.values(goal.innhold).reduce((sum, list) => sum + (list?.length ?? 0), 0);

const GoalRow: React.FC<{ goal: Goal }> = ({ goal }) => {
    const total = countContent(goal);
    return (
        <details className="group border-b border-linje">
            <summary className="focus-ring flex cursor-pointer list-none items-start gap-4 rounded-lg py-4 text-blekk [&::-webkit-details-marker]:hidden">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pille font-bold">
                    {goal.nummer}
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block text-kort group-hover:underline">{goal.kortNavn}</span>
                    <span className="block text-dempet">{goal.tekst}</span>
                </span>
                {total > 0 && (
                    <span className="shrink-0 pt-2 text-under font-bold text-dempet">
                        {total} i boka
                    </span>
                )}
                <ChevronDown
                    aria-hidden
                    className="mt-2 h-5 w-5 shrink-0 transition-transform group-open:rotate-180"
                />
            </summary>
            <div className="flex flex-col gap-5 pb-6 sm:pl-14">
                {goal.merknad && <p className="text-dempet">{goal.merknad}</p>}
                {KINDS.map(({ id, label }) => {
                    const items = goal.innhold[id];
                    if (!items || items.length === 0) return null;
                    return (
                        <section key={id}>
                            <h3 className="mb-1 font-bold text-blekk">{label}</h3>
                            <ul className="flex flex-col">
                                {items.map((item) => (
                                    <li key={`${item.link}-${item.tittel}`} className="py-1.5">
                                        <Link
                                            to={item.link}
                                            className="font-bold text-aksent hover:underline"
                                        >
                                            {item.tittel}
                                        </Link>
                                        {item.begrunnelse && (
                                            <span className="block text-under text-dempet">
                                                {item.begrunnelse}
                                            </span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    );
                })}
                {total === 0 && (
                    <p className="text-dempet">Vi har ikke koblet noe til dette målet ennå.</p>
                )}
            </div>
        </details>
    );
};

const KjennetegnTabell: React.FC<{ data: Kjennetegn }> = ({ data }) => {
    if (data.kategorier.length === 0) {
        return (
            <div className="space-y-4">
                <p className="max-w-3xl text-dempet">{data.innledning}</p>
            </div>
        );
    }
    return (
        <div className="space-y-4">
            <p className="max-w-3xl text-dempet">{data.innledning}</p>

            {/* Desktop: tabell */}
            <div className="hidden md:block overflow-hidden rounded-rad border border-linje">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                            <th className="text-left px-4 py-3 font-bold text-slate-700 w-44">
                                Kategori
                            </th>
                            {data.nivaaer.map((n) => (
                                <th
                                    key={n.id}
                                    className="text-left px-4 py-3 font-bold text-slate-700"
                                >
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-base">{n.label}</span>
                                        <span className="text-xs font-normal text-slate-500">
                                            {n.beskrivelse}
                                        </span>
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {data.kategorier.map((row, i) => (
                            <tr
                                key={row.kategori}
                                className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}
                            >
                                <td className="px-4 py-3 font-semibold text-slate-800 align-top">
                                    {row.kategori}
                                </td>
                                <td className="px-4 py-3 text-slate-700 leading-relaxed align-top">
                                    {row.k2}
                                </td>
                                <td className="px-4 py-3 text-slate-700 leading-relaxed align-top">
                                    {row.k4}
                                </td>
                                <td className="px-4 py-3 text-slate-700 leading-relaxed align-top">
                                    {row.k6}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobil: stables i kort */}
            <div className="md:hidden space-y-3">
                {data.kategorier.map((row) => (
                    <div key={row.kategori} className="rounded-rad bg-band p-4">
                        <h4 className="font-bold text-slate-900 mb-3">{row.kategori}</h4>
                        <div className="space-y-3">
                            {data.nivaaer.map((n) => {
                                const text = (row as Record<string, string>)[n.id];
                                return (
                                    <div key={n.id}>
                                        <div className="text-sm font-bold text-blekk mb-1">
                                            {n.label}{' '}
                                            <span className="font-normal text-dempet">
                                                - {n.beskrivelse}
                                            </span>
                                        </div>
                                        <div className="text-sm text-slate-700 leading-relaxed">
                                            {text}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const SUBJECTS: Array<{ id: string; label: string }> = [
    { id: 'samfunnsfag', label: 'Samfunnsfag' },
    { id: 'norsk', label: 'Norsk' },
    { id: 'krle', label: 'KRLE' },
    { id: 'musikk', label: 'Musikk' },
];

export const CompetencyGoalsPage: React.FC = () => {
    const [subject, setSubject] = useState<string>('samfunnsfag');
    const [data, setData] = useState<CompetencyData | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Bytter eleven fag, tømmes forrige fags mål med en gang. Justeres under
    // render i stedet for i effecten, så det nye faget aldri vises et øyeblikk
    // med det forrige sitt innhold mens hentingen pågår.
    const [prevSubject, setPrevSubject] = useState(subject);
    if (subject !== prevSubject) {
        setPrevSubject(subject);
        setData(null);
        setError(null);
    }

    useEffect(() => {
        let cancelled = false;
        fetch(`${import.meta.env.BASE_URL}content/kompetansemal/${subject}-10-trinn.json`)
            .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then((json: CompetencyData) => {
                if (!cancelled) setData(json);
            })
            .catch((err) => {
                if (!cancelled) setError(err.message ?? 'Ukjent feil');
            });
        return () => {
            cancelled = true;
        };
    }, [subject]);

    return (
        <ToolPage
            to="/oving/kompetansemal"
            text="Dette skal du kunne etter 10. trinn. Velg et mål og se hva i boka som hjelper deg dit."
        >
            <Choices label="Velg fag" value={subject} onChange={setSubject} options={SUBJECTS} />
            {error && (
                <p role="alert" className="font-bold text-blekk">
                    Fikk ikke tak i målene. Last siden på nytt.
                </p>
            )}
            {!data && !error && <p className="text-dempet">Henter målene ...</p>}
            {data && (
                <>
                    <Section
                        title={`Målene i ${data.subjectLabel === 'KRLE' ? 'KRLE' : data.subjectLabel.toLowerCase()}`}
                    >
                        <div className="border-t border-linje">
                            {data.goals.map((goal) => (
                                <GoalRow key={goal.id} goal={goal} />
                            ))}
                        </div>
                    </Section>
                    <Section title="Hva skal til for hver karakter?">
                        <KjennetegnTabell data={data.kjennetegn} />
                    </Section>
                    <Section title="Om målene">
                        <p className="max-w-3xl text-dempet">{data.merknad}</p>
                        <p className="flex flex-wrap gap-x-6 gap-y-1">
                            {[
                                [data.kilde.kompetansemaal, `Målene hos Udir (${data.lkCode})`],
                                [data.kilde.kjennetegn, 'Karakterene hos Udir'],
                            ].map(([href, label]) => (
                                <a
                                    key={href}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-bold text-aksent hover:underline"
                                >
                                    {label}
                                </a>
                            ))}
                        </p>
                    </Section>
                </>
            )}
        </ToolPage>
    );
};

export default CompetencyGoalsPage;
