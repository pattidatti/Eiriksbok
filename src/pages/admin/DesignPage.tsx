import { useState, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { ArticleHeader } from '../../components/article/ArticleHeader';
import { PathHeader } from '../../components/content/PathHeader';
import { Band } from '../../components/ui/Band';
import { Button } from '../../components/ui/Button';
import { Choices, SelectField } from '../../components/ui/Choices';
import { Door } from '../../components/ui/Door';
import { PageTitle, Section } from '../../components/ui/Headings';
import { PictureCard, PICTURE_GRID } from '../../components/ui/PictureCard';
import { PictureLine, PictureRow, ROW_GRID } from '../../components/ui/PictureRow';
import { Pill } from '../../components/ui/Pill';
import { SearchButton, SearchField } from '../../components/ui/SearchField';
import { SideMenu } from '../../components/ui/SideMenu';
import { TextField } from '../../components/ui/TextField';
import { SplitBanner } from '../../components/ui/SplitBanner';
import { Tabs } from '../../components/ui/Tabs';
import { ProgressBar, Stats } from '../../components/ui/Stats';
import { ToolHeader } from '../../components/ui/ToolPage';
import { useLayout } from '../../context/LayoutContext';
import { usePageTitle } from '../../hooks/usePageTitle';
import { SUBJECT_COLORS } from '../../utils/subjectColors';

// Alle fargene og byggeklossene på ett sted (/admin/design). Endrer du en verdi i
// src/styles/tema.css, ser du her hva som skjer med hele utseendet. Fargerutene
// leser variablene direkte, så siden kan ikke bli utdatert.

const ROLLER = [
    ['blekk', 'Tekst og mørke knapper'],
    ['dempet', 'Undertekst'],
    ['side', 'Bakgrunnen på siden'],
    ['band', 'Rolig stripe eller boks'],
    ['pille', 'Runde valgknapper'],
    ['valgt', 'Valgt linje i en meny'],
    ['linje', 'Rammer og skillelinjer'],
    ['aksent', 'Lenker og fokus'],
    ['gul', 'Merker og dører'],
    ['korall', 'Dører'],
    ['himmel', 'Dører'],
];

const TRINN = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const SKALAER = [
    ['slate', 'Nøytral'],
    ['indigo', 'Kobolt'],
    ['violet', 'Fiolett'],
];

const FAG = ['norsk', 'samfunnskunnskap', 'historie', 'krle', 'musikk'];

const MENY = [
    { id: 'alle', label: 'Alle emner', count: 32 },
    { id: 'middelalder', label: 'Middelalderen', count: 7 },
    { id: 'krig', label: 'Kriger', count: 9 },
];

const BILDE = '/images/forside/stier.webp';

function Prove({ fil, children }: { fil: string; children: ReactNode }) {
    return (
        <div>
            <p className="mb-2.5 text-sm text-dempet">
                <code>src/components/{fil.includes('/') ? fil : `ui/${fil}`}.tsx</code>
            </p>
            {children}
        </div>
    );
}

export function DesignPage() {
    const [fag, setFag] = useState('historie');
    usePageTitle('Design');
    const { openSearch } = useLayout();
    const [sok, setSok] = useState('');
    const [valgt, setValgt] = useState('alle');

    return (
        <div className="flex flex-col gap-14 py-6 pb-20">
            <PageTitle text="Alt utseende styres fra src/styles/tema.css. Endre en verdi der, så endrer den seg i hele appen.">
                Design
            </PageTitle>

            <Section title="Farger etter rolle">
                <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    {ROLLER.map(([navn, bruk]) => (
                        <li key={navn}>
                            <div
                                className="h-16 rounded-rad border border-linje"
                                style={{ background: `var(--color-${navn})` }}
                            />
                            <p className="mt-2 font-bold">{navn}</p>
                            <p className="text-sm text-dempet">{bruk}</p>
                        </li>
                    ))}
                </ul>
            </Section>

            <Section title="Fagfarger">
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {FAG.map((id) => {
                        const fag = SUBJECT_COLORS[id];
                        return (
                            <li key={id} className="overflow-hidden rounded-bilde">
                                <p className={`${fag.bg} ${fag.onBg} px-4 py-6 font-bold`}>
                                    {fag.label}
                                </p>
                                <p
                                    className={`${fag.bgSoft} ${fag.text} flex items-center gap-2 px-4 py-3 font-semibold`}
                                >
                                    <span className={`h-3 w-3 rounded-full ${fag.dot}`} />
                                    Tekst og prikk
                                </p>
                            </li>
                        );
                    })}
                </ul>
            </Section>

            <Section title="Grunntonen">
                <p className="max-w-prose text-dempet">
                    De eldre sidene bruker Tailwinds egne fargenavn. Skalaene under er stemt om i
                    temaet, så de sidene følger med uten at koden deres endres.
                </p>
                {SKALAER.map(([skala, navn]) => (
                    <div key={skala}>
                        <p className="mb-1.5 font-bold">
                            {navn} <span className="font-normal text-dempet">({skala})</span>
                        </p>
                        <div className="flex overflow-hidden rounded-rad border border-linje">
                            {TRINN.map((t) => (
                                <div
                                    key={t}
                                    className="h-12 flex-1"
                                    title={`${skala}-${t}`}
                                    style={{ background: `var(--color-${skala}-${t})` }}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </Section>

            <Section title="Tekst">
                <p className="text-tittel">Sidetittel (text-tittel)</p>
                <p className="text-dor">Dør (text-dor)</p>
                <p className="text-seksjon">Seksjon (text-seksjon)</p>
                <p className="text-kort">Tittel på kort (text-kort)</p>
                <p>Vanlig tekst</p>
                <p className="text-under text-dempet">Undertekst (text-under text-dempet)</p>
            </Section>

            <Section title="Byggeklosser">
                <Prove fil="Button">
                    <div className="flex flex-wrap items-center gap-3 rounded-flate bg-band p-5">
                        <Button>Mørk</Button>
                        <Button variant="lys">Lys</Button>
                        <Button variant="rolig">Rolig</Button>
                        <Button variant="aksent" icon={<ArrowRight size={18} />}>
                            Aksent
                        </Button>
                        <Button size="liten">Liten</Button>
                        <Button disabled>Slått av</Button>
                    </div>
                </Prove>
                <Prove fil="Pill">
                    <div className="flex flex-wrap gap-2.5">
                        <Pill to="/norsk">Norsk</Pill>
                        <Pill to="/historie">Historie</Pill>
                    </div>
                </Prove>
                <Prove fil="SearchField">
                    <div className="grid gap-4 md:grid-cols-2">
                        <SearchButton
                            label="Søk i hele boka"
                            placeholder="Åpner det store søket"
                            onClick={openSearch}
                        />
                        <SearchField
                            size="stor"
                            label="Finn emne"
                            placeholder="Finn emne"
                            value={sok}
                            onChange={setSok}
                        />
                    </div>
                </Prove>
                <Prove fil="Door">
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
                        <Door
                            to="/laeringsstier"
                            title="Marine"
                            text="Undertekst"
                            tone="marine"
                            image={BILDE}
                        />
                        <Door
                            to="/oving"
                            title="Himmel"
                            text="Undertekst"
                            tone="himmel"
                            image={BILDE}
                        />
                        <Door
                            to="/oving/filmer"
                            title="Korall"
                            text="Undertekst"
                            tone="korall"
                            image={BILDE}
                        />
                        <Door
                            to="/oving/arkade"
                            title="Gul"
                            text="Undertekst"
                            tone="gul"
                            image={BILDE}
                        />
                    </div>
                </Prove>
                <Prove fil="PictureCard">
                    <div className={PICTURE_GRID}>
                        <PictureCard
                            to="/historie"
                            title="Kort med merke"
                            subtitle="Undertekst"
                            image={BILDE}
                            badge="3:43"
                        />
                        <PictureCard
                            to="/historie"
                            title="En lengre tittel som går over to linjer"
                            subtitle="Undertekst"
                            image={BILDE}
                        />
                        <PictureCard
                            to="/historie"
                            title="Kort uten bilde ennå"
                            subtitle="Får et mønster"
                        />
                    </div>
                </Prove>
                <Prove fil="PictureRow">
                    <div className={ROW_GRID}>
                        <PictureRow
                            to="/historie/vikingtiden"
                            title="Vikingtiden"
                            subtitle="12 steg"
                            image={BILDE}
                        />
                        <PictureRow to="/historie" title="Uten undertekst" image={BILDE} />
                    </div>
                    <div className="mt-3 max-w-xl">
                        <PictureLine
                            to="/historie/vikingtiden"
                            title="Linje i en liste (PictureLine)"
                            info="22 steg"
                            image={BILDE}
                        />
                    </div>
                </Prove>
                <Prove fil="SideMenu">
                    <div className="max-w-64">
                        <SideMenu
                            label="Velg emne"
                            items={MENY}
                            active={valgt}
                            onSelect={setValgt}
                        />
                    </div>
                </Prove>
                <Prove fil="SplitBanner">
                    <div className="flex flex-col gap-4">
                        <SplitBanner label="Eksempel" image={BILDE}>
                            <h3 className="text-seksjon">Fortsett med Vikingtiden</h3>
                            <p>Steg 4 av 22</p>
                            <Button to="/laeringsstier" variant="gul" className="mt-3">
                                Fortsett
                            </Button>
                        </SplitBanner>
                        <SplitBanner tone="bg-gul text-blekk" image={BILDE} height="lav">
                            <p className="text-tittel">Fagbanner</p>
                        </SplitBanner>
                    </div>
                </Prove>
                <Prove fil="Band">
                    <Band title="Fortsett med Romerriket" text="Du har gjort 4 steg" image={BILDE}>
                        <Button to="/historie">Fortsett</Button>
                        <Button to="/oving/dagens-okt" variant="lys">
                            Dagens økt
                        </Button>
                    </Band>
                </Prove>
            </Section>

            <Section title="Øving og Min læring">
                <Prove fil="ToolPage">
                    <ToolHeader
                        title="Hengemann"
                        text="Gjett ordet før tegningen er ferdig."
                        image="/images/oving/hengemann.webp"
                    />
                </Prove>
                <Prove fil="Choices">
                    <div className="flex flex-col gap-5">
                        <Choices
                            label="Velg fag"
                            value={fag}
                            onChange={setFag}
                            options={[
                                { id: 'historie', label: 'Historie', count: 12 },
                                { id: 'norsk', label: 'Norsk', hint: 'Med forklaring' },
                                { id: 'musikk', label: 'Musikk', disabled: true },
                            ]}
                        />
                        <SelectField
                            label="Velg emne"
                            value={fag}
                            onChange={setFag}
                            options={[
                                { id: 'historie', label: 'Romerriket' },
                                { id: 'norsk', label: 'Vikingtiden' },
                            ]}
                        />
                    </div>
                </Prove>
                <Prove fil="TextField">
                    <div className="max-w-md">
                        <TextField label="Kallenavn" placeholder="Kari" />
                    </div>
                </Prove>
                <Prove fil="Tabs">
                    <Tabs
                        label="Eksempel"
                        active="artikler"
                        items={[
                            { id: 'artikler', label: 'Artikler', to: '/admin/design' },
                            { id: 'sporsmal', label: 'Sju spørsmål', to: '/admin/design' },
                        ]}
                    />
                </Prove>
                <Prove fil="Stats">
                    <div className="flex max-w-md flex-col gap-5">
                        <Stats
                            items={[
                                { value: 4, label: 'dager på rad' },
                                { value: 12, label: 'utmerkelser' },
                            ]}
                        />
                        <ProgressBar value={0.6} label="Eksempel" />
                    </div>
                </Prove>
            </Section>

            <Section title="Oppgaver i artikler">
                <p className="mb-4 max-w-2xl text-dempet">
                    Alle oppgavene deler dette skallet. Rammen, toppen og tekststørrelsene endres i
                    src/styles/tema.css, under «Oppgavene inne i artiklene».
                </p>
                <div className="oppgave max-w-3xl">
                    <div className="oppgave-topp">
                        <div>
                            <h3 className="oppgave-tittel">Tittel på oppgaven</h3>
                            <p className="oppgave-under">Én linje om hva eleven skal gjøre.</p>
                        </div>
                    </div>
                    <div className="p-5 sm:p-6">
                        <div className="mb-5 rounded-rad bg-band p-4">Her er selve oppgaven.</div>
                        <button
                            type="button"
                            className="rounded-full bg-blekk px-6 py-2 text-sm font-medium text-white hover:bg-slate-800"
                        >
                            Sjekk svaret
                        </button>
                    </div>
                </div>
            </Section>

            <Section title="Artikler og stier">
                <Prove fil="article/ArticleHeader">
                    <ArticleHeader
                        title="Stormingen av Bastillen"
                        category="Europa"
                        year="1789"
                        readTime="8 min lesning"
                        image={BILDE}
                        film="/filmer"
                    />
                </Prove>
                <Prove fil="content/PathHeader">
                    <PathHeader
                        title="Romerriket"
                        description="Tolv steg fra landsby til verdensrike."
                        image={BILDE}
                        facts={['12 steg', '4 deler']}
                        slides="/laeringsstier"
                        actions={<Button variant="gul">Start reisen</Button>}
                    />
                </Prove>
            </Section>
        </div>
    );
}
