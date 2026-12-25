import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Eye, Bell, Users, Info, Skull } from 'lucide-react';

// Deterministisk pseudo-tilfeldig (samme verdi hver render) basert på indeks
const hash = (n: number) => {
    const s = Math.sin(n * 127.1) * 43758.5453;
    return s - Math.floor(s);
};

export const TotalitarianSandbox: React.FC = () => {
    const [surveillance, setSurveillance] = useState(30);
    const [propaganda, setPropaganda] = useState(30);
    const [fear, setFear] = useState(20);

    const totalControl = (surveillance + propaganda + fear) / 3;

    // Faste spredningsverdier per person-ikon, beregnet én gang
    const scatter = useMemo(
        () =>
            [...Array(12)].map((_, i) => ({
                dx: (hash(i + 1) - 0.5) * 200,
                dy: (hash(i + 101) - 0.5) * 200,
                fade: 1 + hash(i + 201),
            })),
        []
    );

    return (
        <div className="oppgave p-8 md:p-12 my-10 relative">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-[0.04] pointer-events-none">
                <div className="w-full h-full bg-[radial-gradient(circle_at_center,_#0f172a_1px,transparent_1px)] bg-[size:30px_30px]" />
            </div>

            <div className="relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                    <div>
                        <h3 className="text-4xl font-bold mb-2 flex items-center gap-3 text-slate-900">
                            <Eye className="text-red-600" /> TOTALITÆR-SANDKASSEN
                        </h3>
                        <p className="text-slate-500 font-medium">Hvordan krymper det offentlige rommet?</p>
                    </div>
                    <div className="bg-slate-50 px-6 py-3 rounded-2xl border border-slate-200">
                        <span className="text-xs font-bold text-slate-500 block mb-1">Kontrollnivå</span>
                        <div className="flex items-center gap-3">
                            <div className="w-32 h-3 bg-slate-200 rounded-full overflow-hidden">
                                <motion.div
                                    animate={{ width: `${totalControl}%` }}
                                    className={`h-full ${totalControl > 70 ? 'bg-red-600' : 'bg-blue-500'}`}
                                />
                            </div>
                            <span className="font-mono font-bold text-xl text-slate-900">{Math.round(totalControl)}%</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    {/* Visualizer: The Public Square */}
                    <div className="relative aspect-square max-w-md mx-auto w-full bg-slate-50 rounded-3xl border border-slate-200 flex items-center justify-center overflow-hidden">
                        {/* The shrinking "Public Space" */}
                        <motion.div
                            animate={{
                                scale: Math.max(0.1, 1 - totalControl / 100),
                                opacity: 1 - totalControl / 150
                            }}
                            className="w-64 h-64 bg-blue-100 rounded-full border-4 border-dashed border-blue-400 flex items-center justify-center p-8 text-center"
                        >
                            <span className="text-blue-700 font-bold text-sm">Offentlig Rom</span>
                        </motion.div>

                        {/* Fear/Surveillance elements */}
                        <AnimatePresence>
                            {surveillance > 50 && (
                                <motion.div
                                    initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} exit={{ opacity: 0 }}
                                    className="absolute top-4 right-4 text-red-600"
                                >
                                    <Eye size={40} />
                                </motion.div>
                            )}
                            {fear > 60 && (
                                <motion.div
                                    initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} exit={{ opacity: 0 }}
                                    className="absolute bottom-4 left-4 text-red-700"
                                >
                                    <Skull size={40} />
                                </motion.div>
                            )}
                            {propaganda > 50 && (
                                <motion.div
                                    initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} exit={{ opacity: 0 }}
                                    className="absolute top-4 left-4 text-amber-600"
                                >
                                    <Bell size={40} />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* People icons scattering/vanishing */}
                        <div className="absolute inset-0 flex items-center justify-center">
                            {scatter.map((p, i) => (
                                <motion.div
                                    key={i}
                                    animate={{
                                        x: p.dx,
                                        y: p.dy,
                                        opacity: Math.max(0, 1 - (totalControl / 100) * p.fade),
                                        scale: Math.max(0.5, 1 - (totalControl / 100))
                                    }}
                                    className="absolute text-slate-500"
                                >
                                    <Users size={20} />
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="space-y-10">
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="flex items-center gap-2 font-bold text-blue-700">
                                    <Eye size={18} /> Overvåking
                                </span>
                                <span className="font-mono text-slate-500">{surveillance}%</span>
                            </div>
                            <input
                                type="range" min="0" max="100" value={surveillance}
                                onChange={(e) => setSurveillance(Number(e.target.value))}
                                className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                            />
                            <p className="text-xs text-slate-500 italic">Øker statens innsyn i privatlivet. Tilliten mellom borgere svekkes.</p>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="flex items-center gap-2 font-bold text-amber-600">
                                    <Bell size={18} /> Propaganda
                                </span>
                                <span className="font-mono text-slate-500">{propaganda}%</span>
                            </div>
                            <input
                                type="range" min="0" max="100" value={propaganda}
                                onChange={(e) => setPropaganda(Number(e.target.value))}
                                className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-500"
                            />
                            <p className="text-xs text-slate-500 italic">Kontroll over informasjon. Språket mister sin evne til sannhet.</p>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="flex items-center gap-2 font-bold text-red-600">
                                    <Shield size={18} /> Frykt & Terror
                                </span>
                                <span className="font-mono text-slate-500">{fear}%</span>
                            </div>
                            <input
                                type="range" min="0" max="100" value={fear}
                                onChange={(e) => setFear(Number(e.target.value))}
                                className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-red-500"
                            />
                            <p className="text-xs text-slate-500 italic">Vilkårlige arrestasjoner. Resultatet er fullstendig atomisering.</p>
                        </div>
                    </div>
                </div>

                <div className="mt-12 p-6 bg-blue-50 rounded-2xl border border-blue-100 flex gap-4 items-start">
                    <Info className="text-blue-600 shrink-0 mt-1" />
                    <p className="text-sm text-slate-600 leading-relaxed">
                        Hannah Arendt beskriver hvordan et totalitært system ikke bare undertrykker motstand,
                        men ødelegger selve rommet der mennesker kan handle sammen. Ved 100% kontroll
                        opphører mennesket å være et politisk vesen; man blir isolert, redd og ute av stand
                        til å skille mellom fakta og fiksjon.
                    </p>
                </div>
            </div>
        </div>
    );
};
