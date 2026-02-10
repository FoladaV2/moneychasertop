'use client';

import { useState, useRef } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { Ghost, Check, AlertCircle, TrendingUp, ShieldCheck, GripVertical } from 'lucide-react';

export function ComparisonSlider() {
    const [isDragging, setIsDragging] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Use MotionValue for high-performance dragging without re-renders
    const x = useMotionValue(50);
    const position = useSpring(x, { stiffness: 300, damping: 30 });

    // Transform position to percentages or pixels as needed
    const clipPathInset = useTransform(position, (v) => `inset(0 ${100 - v}% 0 0)`);
    const leftStyle = useTransform(position, (v) => `${v}%`);

    const updatePosition = (clientX: number) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const rawX = Math.max(0, Math.min(clientX - rect.left, rect.width));
        const percentage = (rawX / rect.width) * 100;
        x.set(percentage);
    }

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isDragging) return;
        updatePosition(e.clientX);
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        setIsDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        updatePosition(e.clientX);
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
        setIsDragging(false);
        e.currentTarget.releasePointerCapture(e.pointerId);
    };

    return (
        <div className="w-full max-w-2xl mx-auto flex flex-col gap-8">
            {/* Labels */}
            <div className="flex justify-between items-center text-sm font-bold uppercase tracking-widest px-1">
                <span className="text-red-500 animate-pulse flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> The Silent Drain
                </span>
                <span className="text-primary flex items-center gap-2">
                    The Wealth Shield <ShieldCheck className="w-4 h-4" />
                </span>
            </div>

            {/* Slider Container */}
            <div
                ref={containerRef}
                className="relative w-full aspect-[4/3] md:aspect-[16/10] rounded-2xl overflow-hidden border border-white/10 shadow-2xl cursor-col-resize select-none touch-none"
                style={{ touchAction: 'none' }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
            >
                {/* ----------------- BEFORE STATE (Background Layer) ----------------- */}
                <div className="absolute inset-0 bg-neutral-900 flex flex-col pointer-events-none text-left">
                    {/* Header */}
                    <div className="h-16 border-b border-red-500/20 bg-red-950/20 flex items-center justify-between px-6">
                        <div className="w-24 h-4 bg-red-500/20 rounded animate-pulse" />
                        <div className="w-8 h-8 rounded-full bg-red-500/10 border border-red-500/20" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-6 space-y-6 relative overflow-hidden">
                        {/* Balance Card - Stressful Red */}
                        <div className="p-6 rounded-xl border border-red-500/30 bg-red-500/5 backdrop-blur-sm relative overflow-hidden">
                            <div className="absolute inset-0 bg-red-500/5 animate-pulse" />
                            <p className="text-red-400 text-xs uppercase tracking-wider mb-1 font-medium">Available Balance</p>
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-bold text-red-100">$142.50</span>
                                <span className="text-red-500 text-xs font-bold bg-red-500/10 px-2 py-0.5 rounded">-12%</span>
                            </div>
                            <div className="h-1 w-full bg-red-900/50 mt-4 rounded-full overflow-hidden">
                                <div className="h-full w-[20%] bg-red-500" />
                            </div>
                        </div>

                        {/* Ghost Transactions */}
                        <div className="space-y-3">
                            <p className="text-xs uppercase text-red-500/50 font-bold tracking-widest">Recent Activity</p>
                            {[
                                { name: 'ADOBE*SUBSCRPT', date: 'Today', amount: '-$54.99' },
                                { name: 'AWS_BILL_99', date: 'Yesterday', amount: '-$12.45' },
                                { name: 'TRIAL_EXPIRED', date: '2 days ago', amount: '-$89.00' },
                                { name: 'MYSTERY_BOX_LLC', date: '3 days ago', amount: '-$29.99' },
                            ].map((tx, i) => (
                                <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-red-500/10 bg-red-500/5">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                                            <Ghost className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-red-200">{tx.name}</p>
                                            <p className="text-[10px] text-red-400">{tx.date}</p>
                                        </div>
                                    </div>
                                    <p className="text-sm font-bold text-red-400">{tx.amount}</p>
                                </div>
                            ))}
                        </div>

                        {/* Anxiety Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-red-950/80 to-transparent pointer-events-none" />
                    </div>
                </div>


                {/* ----------------- AFTER STATE (Clipped Top Layer) ----------------- */}
                <motion.div
                    className="absolute inset-0 bg-neutral-950 flex flex-col pointer-events-none border-r border-primary/50 text-left"
                    style={{ clipPath: clipPathInset }}
                >
                    {/* Header */}
                    <div className="h-16 border-b border-primary/10 bg-primary/5 flex items-center justify-between px-6">
                        <div className="w-24 h-4 bg-primary/20 rounded" />
                        <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-6 space-y-6 relative overflow-hidden bg-background">
                        {/* Balance Card - Obsidian & Neo-Mint */}
                        <div className="p-6 rounded-xl border border-primary/20 bg-primary/5 backdrop-blur-md">
                            <p className="text-primary/70 text-xs uppercase tracking-wider mb-1 font-medium">Total Saved</p>
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-bold text-white">$2,450.00</span>
                                <span className="text-primary text-xs font-bold bg-primary/10 px-2 py-0.5 rounded flex items-center gap-1">
                                    <TrendingUp className="w-3 h-3" /> +184/mo
                                </span>
                            </div>
                            <div className="h-1 w-full bg-neutral-800 mt-4 rounded-full overflow-hidden">
                                <div className="h-full w-[85%] bg-primary" />
                            </div>
                        </div>

                        {/* Success Transactions */}
                        <div className="space-y-3">
                            <p className="text-xs uppercase text-primary/50 font-bold tracking-widest">Forensic Results</p>
                            {[
                                { name: 'Adobe Creative Cloud', status: 'KILLED', amount: '+$54.99/mo' },
                                { name: 'Unused AWS Node', status: 'KILLED', amount: '+$12.45/mo' },
                                { name: 'Forgotten Trial', status: 'KILLED', amount: '+$89.00/yr' },
                                { name: 'Mystery Box Sub', status: 'KILLED', amount: '+$29.99/mo' },
                            ].map((tx, i) => (
                                <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-primary/10 bg-white/5 hover:bg-white/10 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                                            <Check className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-white">{tx.name}</p>
                                            <p className="text-[10px] text-primary font-bold tracking-wide">{tx.status}</p>
                                        </div>
                                    </div>
                                    <p className="text-sm font-bold text-white">{tx.amount}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* ----------------- SLIDER HANDLE ----------------- */}
                <motion.div
                    className="absolute top-0 bottom-0 w-1 bg-primary cursor-col-resize z-20 -translate-x-1/2"
                    style={{ left: leftStyle }}
                >
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-black border border-primary rounded-full flex items-center justify-center shadow-lg text-primary">
                        <GripVertical className="w-4 h-4" />
                    </div>
                </motion.div>
            </div>

            {/* Trust Badge */}
            <div className="flex items-center justify-center gap-2 text-neutral-500 text-xs font-medium bg-white/5 border border-white/5 rounded-full px-4 py-2 mx-auto">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                Instantly finds hidden subscriptions in your inbox
            </div>
        </div>
    );
}
