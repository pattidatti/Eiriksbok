import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, ChevronRight, X } from 'lucide-react';
import { Button } from '../../../ui/Button';
import {
    PHILOSOPHY_NETWORK,
    formatBirthShort,
    formatLifespan,
} from '../../../../data/philosophy/network';
import type { NetworkNode } from '../../../../data/philosophy/network';
import type { Era } from '../../../../data/philosophy/types';
import { ERA_LABELS } from '../../../../data/philosophy/types';
import { getQuestsForPhilosopher } from '../../../../data/philosophy/questRegistry';
import { usePhilosophyProfile } from '../../../../hooks/usePhilosophyProfile';

interface PhilosophyTimelineProps {
    onStartQuest?: (questId: string) => void;
}

const ERA_ORDER: Era[] = ['antikken', 'middelalder', 'opplysning', 'moderne'];

function groupByEra(nodes: NetworkNode[]): Record<Era, NetworkNode[]> {
    const groups = {} as Record<Era, NetworkNode[]>;
    for (const era of ERA_ORDER) groups[era] = [];
    for (const node of nodes) groups[node.era].push(node);
    return groups;
}

export const PhilosophyTimeline: React.FC<PhilosophyTimelineProps> = ({ onStartQuest }) => {
    const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);
    const { profile } = usePhilosophyProfile();
    const scrollRef = useRef<HTMLDivElement>(null);

    const nodes = PHILOSOPHY_NETWORK.nodes;
    const links = PHILOSOPHY_NETWORK.links;
    const grouped = groupByEra(nodes);

    const findNode = (id: string) => nodes.find((n) => n.id === id);
    const getIncoming = (id: string) =>
        links
            .filter((l) => l.target === id)
            .map((l) => findNode(l.source))
            .filter(Boolean) as NetworkNode[];
    const getOutgoing = (id: string) =>
        links
            .filter((l) => l.source === id)
            .map((l) => findNode(l.target))
            .filter(Boolean) as NetworkNode[];

    const hasCompletedQuest = (philosopherId: string) => {
        const quests = getQuestsForPhilosopher(philosopherId);
        return quests.some((q) => profile.completedQuests.includes(q.id));
    };

    return (
        <div className="space-y-0">
            {/* Timeline scroll container */}
            <div
                ref={scrollRef}
                className="overflow-x-auto pb-2 -mx-2 px-2 scrollbar-thin"
                style={{ scrollbarWidth: 'thin' }}
            >
                <div className="flex min-w-max gap-3">
                    {ERA_ORDER.map((era) => {
                        const eraNodes = grouped[era];
                        if (eraNodes.length === 0) return null;

                        return (
                            <div key={era} className="rounded-flate bg-band px-4 py-3">
                                <h3 className="mb-1 px-2 text-under font-bold text-blekk">
                                    {ERA_LABELS[era]}
                                </h3>
                                <div className="flex items-start gap-0.5">
                                    {eraNodes.map((node, i) => {
                                        const isSelected = selectedNode?.id === node.id;
                                        const completed = hasCompletedQuest(node.id);
                                        const isConnected =
                                            selectedNode &&
                                            links.some(
                                                (l) =>
                                                    (l.source === selectedNode.id &&
                                                        l.target === node.id) ||
                                                    (l.target === selectedNode.id &&
                                                        l.source === node.id)
                                            );

                                        return (
                                            <React.Fragment key={node.id}>
                                                {/* Connection arrow between same-era nodes */}
                                                {i > 0 &&
                                                    links.some(
                                                        (l) =>
                                                            (l.source === eraNodes[i - 1].id &&
                                                                l.target === node.id) ||
                                                            (l.source === node.id &&
                                                                l.target === eraNodes[i - 1].id)
                                                    ) && (
                                                        <ChevronRight
                                                            size={12}
                                                            className={`shrink-0 self-center text-dempet ${
                                                                isConnected ||
                                                                selectedNode?.id ===
                                                                    eraNodes[i - 1].id
                                                                    ? 'text-blekk'
                                                                    : 'opacity-50'
                                                            }`}
                                                        />
                                                    )}

                                                <button
                                                    onClick={() =>
                                                        setSelectedNode(isSelected ? null : node)
                                                    }
                                                    className={`focus-ring flex shrink-0 flex-col items-center gap-1.5 rounded-rad px-2 py-2 transition-colors ${
                                                        isSelected
                                                            ? 'bg-blekk text-white'
                                                            : isConnected
                                                              ? 'bg-valgt'
                                                              : 'hover:bg-pille'
                                                    }`}
                                                >
                                                    <div className="relative">
                                                        <div
                                                            className={`h-14 w-14 overflow-hidden rounded-full border-2 ${
                                                                isSelected
                                                                    ? 'border-gul'
                                                                    : isConnected
                                                                      ? 'border-blekk'
                                                                      : 'border-side'
                                                            }`}
                                                        >
                                                            <img
                                                                src={`/images/filosofi/${node.id}_hero.webp`}
                                                                alt={node.name}
                                                                className="w-full h-full object-cover"
                                                                loading="lazy"
                                                            />
                                                        </div>
                                                        {completed && (
                                                            <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-green-500 text-white flex items-center justify-center">
                                                                <CheckCircle size={10} />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-col items-center leading-tight max-w-24">
                                                        <span
                                                            className={`text-center text-under leading-tight font-bold ${
                                                                isSelected
                                                                    ? 'text-white'
                                                                    : 'text-blekk'
                                                            }`}
                                                        >
                                                            {node.name}
                                                        </span>
                                                        <span
                                                            className={`mt-0.5 text-sm ${isSelected ? 'text-white' : 'text-dempet'}`}
                                                        >
                                                            {formatBirthShort(node)}
                                                        </span>
                                                    </div>
                                                </button>
                                            </React.Fragment>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Detail Panel - expands below timeline */}
            <AnimatePresence>
                {selectedNode && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                    >
                        <div className="mt-4 rounded-flate border-2 border-linje p-5 sm:p-6">
                            <div className="flex items-start justify-between gap-4 mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-mini">
                                        <img
                                            src={`/images/filosofi/${selectedNode.id}_hero.webp`}
                                            alt={selectedNode.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h4 className="text-xl font-bold text-blekk">
                                                {selectedNode.name}
                                            </h4>
                                            <span className="text-under text-dempet">
                                                {selectedNode.period},{' '}
                                                {formatLifespan(selectedNode)}
                                            </span>
                                        </div>
                                        <p className="text-dempet">{selectedNode.description}</p>
                                    </div>
                                </div>
                                <button
                                    aria-label="Lukk"
                                    onClick={() => setSelectedNode(null)}
                                    className="focus-ring flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-pille"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <p className="mb-4 text-lg">{selectedNode.keyIdea}</p>

                            {/* Influences */}
                            <div className="flex flex-wrap gap-4 mb-4">
                                <InfluenceChips
                                    label="Inspirert av"
                                    nodes={getIncoming(selectedNode.id)}
                                    onSelect={setSelectedNode}
                                    emptyText="Ingen, var tidlig ute"
                                />
                                <InfluenceChips
                                    label="Påvirket"
                                    nodes={getOutgoing(selectedNode.id)}
                                    onSelect={setSelectedNode}
                                    emptyText="Ingen her"
                                />
                            </div>

                            {/* Quests + Library link */}
                            <div className="flex flex-wrap items-center gap-2 border-t border-linje pt-4">
                                <QuestButtons
                                    philosopherId={selectedNode.id}
                                    profile={profile}
                                    onStartQuest={onStartQuest}
                                />
                                <Button
                                    size="liten"
                                    variant="rolig"
                                    to={`/krle/filosofi/${selectedNode.id}`}
                                >
                                    Les mer
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

function InfluenceChips({
    label,
    nodes,
    onSelect,
    emptyText,
}: {
    label: string;
    nodes: NetworkNode[];
    onSelect: (node: NetworkNode) => void;
    emptyText: string;
}) {
    return (
        <div className="flex items-center gap-2">
            <span className="shrink-0 text-under text-dempet">{label}:</span>
            {nodes.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                    {nodes.map((node) => (
                        <button
                            key={node.id}
                            onClick={() => onSelect(node)}
                            className="focus-ring inline-flex min-h-9 items-center gap-2 rounded-full bg-pille pr-3.5 pl-1.5 text-under font-bold text-blekk hover:bg-valgt"
                        >
                            <div className="h-6 w-6 rounded-full overflow-hidden">
                                <img
                                    src={`/images/filosofi/${node.id}_hero.webp`}
                                    alt=""
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            {node.name}
                        </button>
                    ))}
                </div>
            ) : (
                <span className="text-under text-dempet">{emptyText}</span>
            )}
        </div>
    );
}

function QuestButtons({
    philosopherId,
    profile,
    onStartQuest,
}: {
    philosopherId: string;
    profile: { completedQuests: string[] };
    onStartQuest?: (id: string) => void;
}) {
    const quests = getQuestsForPhilosopher(philosopherId);
    if (quests.length === 0) return null;

    return (
        <>
            {quests.map((q) => {
                const done = profile.completedQuests.includes(q.id);
                const locked = q.prerequisites.some((p) => !profile.completedQuests.includes(p));
                return (
                    <Button
                        key={q.id}
                        size="liten"
                        variant={done ? 'rolig' : 'mork'}
                        disabled={locked}
                        onClick={() => onStartQuest?.(q.id)}
                    >
                        {done ? `${q.title} (fullført)` : `Snakk: ${q.title}`}
                    </Button>
                );
            })}
        </>
    );
}
